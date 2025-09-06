import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { 
  getAuth, 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, 
  signOut,
  updateProfile,
  GoogleAuthProvider,
  signInWithPopup
} from 'firebase/auth';
import { doc, setDoc, getDoc, updateDoc, runTransaction, Timestamp } from 'firebase/firestore';
import { db } from '../../firebase/config';

// ================== HELPERS ==================
const safeString = (value) => (typeof value === 'string' ? value : '');
const safeArray = (value) => (Array.isArray(value) ? value : []);
const safeCartArray = (cart) => (Array.isArray(cart) ? cart.map(item => ({
  id: safeString(item.id),
  quantity: typeof item.quantity === 'number' ? item.quantity : 0
})) : []);

// ================== REGISTER ==================
export const registerUser = createAsyncThunk(
  'user/register',
  async ({ email, password, displayName }, { rejectWithValue }) => {
    try {
      const auth = getAuth();
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);

      await updateProfile(userCredential.user, { displayName });

      const userDocRef = doc(db, 'users', userCredential.user.uid);
      const dataToSave = {
        uid: safeString(userCredential.user.uid),
        email: safeString(email),
        displayName: safeString(displayName),
        photoURL: '',
        phoneNumber: '',
        favorites: [],
        cart: [],
        createdAt: Timestamp.now()
      };

      await setDoc(userDocRef, dataToSave);

      return dataToSave;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

// ================== LOGIN ==================
export const loginUser = createAsyncThunk(
  'user/login',
  async ({ email, password }, { rejectWithValue }) => {
    try {
      const auth = getAuth();
      const userCredential = await signInWithEmailAndPassword(auth, email, password);

      const userDocRef = doc(db, 'users', userCredential.user.uid);
      const userDoc = await getDoc(userDocRef);
      if (!userDoc.exists()) throw new Error('User document not found');

      const data = userDoc.data();
      return {
        uid: safeString(userCredential.user.uid),
        email: safeString(userCredential.user.email),
        displayName: safeString(userCredential.user.displayName),
        photoURL: safeString(userCredential.user.photoURL),
        favorites: safeArray(data.favorites),
        cart: safeCartArray(data.cart)
      };
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

// ================== GOOGLE LOGIN ==================
export const loginWithGoogle = createAsyncThunk(
  'user/loginWithGoogle',
  async (_, { rejectWithValue }) => {
    try {
      const auth = getAuth();
      const provider = new GoogleAuthProvider();
      const userCredential = await signInWithPopup(auth, provider);

      const userDocRef = doc(db, 'users', userCredential.user.uid);
      const userDoc = await getDoc(userDocRef);

      if (!userDoc.exists()) {
        await setDoc(userDocRef, {
          uid: safeString(userCredential.user.uid),
          email: safeString(userCredential.user.email),
          displayName: safeString(userCredential.user.displayName),
          photoURL: safeString(userCredential.user.photoURL),
          favorites: [],
          cart: [],
          createdAt: Timestamp.now()
        });
      }

      const data = userDoc.exists() ? userDoc.data() : { favorites: [], cart: [] };
      return {
        uid: safeString(userCredential.user.uid),
        email: safeString(userCredential.user.email),
        displayName: safeString(userCredential.user.displayName),
        photoURL: safeString(userCredential.user.photoURL),
        favorites: safeArray(data.favorites),
        cart: safeCartArray(data.cart)
      };
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

// ================== LOGOUT ==================
export const logoutUser = createAsyncThunk(
  'user/logout',
  async (_, { rejectWithValue }) => {
    try {
      const auth = getAuth();
      await signOut(auth);
      return null;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

// ================== FETCH USER DATA ==================
export const fetchUserData = createAsyncThunk(
  'user/fetchData',
  async (userId, { rejectWithValue }) => {
    try {
      const userDocRef = doc(db, 'users', userId);
      const userDoc = await getDoc(userDocRef);
      if (!userDoc.exists()) return rejectWithValue('User not found');

      const data = userDoc.data();
      return {
        favorites: safeArray(data.favorites),
        cart: safeCartArray(data.cart)
      };
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

// ================== TOGGLE FAVORITE ==================
export const toggleFavorite = createAsyncThunk(
  'user/toggleFavorite',
  async ({ userId, recipeId }, { rejectWithValue }) => {
    try {
      const userDocRef = doc(db, 'users', userId);

      const newFavorites = await runTransaction(db, async (transaction) => {
        const docSnap = await transaction.get(userDocRef);
        if (!docSnap.exists()) throw new Error('User not found');

        const currentFavorites = safeArray(docSnap.data().favorites);
        const updatedFavorites = currentFavorites.includes(recipeId)
          ? currentFavorites.filter(id => id !== recipeId)
          : [...currentFavorites, recipeId];

        transaction.update(userDocRef, { favorites: updatedFavorites });
        return updatedFavorites;
      });

      return newFavorites;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

// ================== UPDATE CART ==================
export const updateCart = createAsyncThunk(
  'user/updateCart',
  async ({ userId, cart }, { rejectWithValue }) => {
    try {
      const userDocRef = doc(db, 'users', userId);
      const safeCart = safeCartArray(cart);

      const updatedCart = await runTransaction(db, async (transaction) => {
        const docSnap = await transaction.get(userDocRef);
        if (!docSnap.exists()) throw new Error('User not found');

        transaction.update(userDocRef, { cart: safeCart });
        return safeCart;
      });

      return updatedCart;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

// ================== SLICE ==================
const userSlice = createSlice({
  name: 'user',
  initialState: {
    user: null,
    favorites: [],
    cart: [],
    status: 'idle',
    error: null
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(registerUser.pending, state => { state.status = 'loading'; })
      .addCase(registerUser.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.user = {
          uid: action.payload.uid,
          email: action.payload.email,
          displayName: action.payload.displayName,
          photoURL: action.payload.photoURL
        };
        state.favorites = action.payload.favorites;
        state.cart = action.payload.cart;
      })
      .addCase(registerUser.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload;
      })
      .addCase(loginUser.pending, state => { state.status = 'loading'; })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.user = {
          uid: action.payload.uid,
          email: action.payload.email,
          displayName: action.payload.displayName,
          photoURL: action.payload.photoURL
        };
        state.favorites = action.payload.favorites;
        state.cart = action.payload.cart;
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload;
      })
      .addCase(loginWithGoogle.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.user = {
          uid: action.payload.uid,
          email: action.payload.email,
          displayName: action.payload.displayName,
          photoURL: action.payload.photoURL
        };
        state.favorites = action.payload.favorites;
        state.cart = action.payload.cart;
      })
      .addCase(logoutUser.fulfilled, state => {
        state.user = null;
        state.favorites = [];
        state.cart = [];
        state.status = 'idle';
      })
      .addCase(fetchUserData.fulfilled, (state, action) => {
        state.favorites = action.payload.favorites;
        state.cart = action.payload.cart;
      })
      .addCase(toggleFavorite.fulfilled, (state, action) => {
        state.favorites = action.payload;
      })
      .addCase(updateCart.fulfilled, (state, action) => {
        state.cart = action.payload;
      });
  }
});

export const selectUser = state => state.user.user;
export const selectFavorites = state => state.user.favorites;
export const selectCart = state => state.user.cart;
export const selectUserStatus = state => state.user.status;
export const selectUserError = state => state.user.error;

export default userSlice.reducer;
