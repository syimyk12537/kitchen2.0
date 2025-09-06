import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { 
  collection, 
  getDocs, 
  query, 
  where,
  doc,
  getDoc,
  setDoc,
  arrayUnion,
  arrayRemove
} from 'firebase/firestore';
import { db } from '../../firebase/config';

const initialState = {
  drinks: [],
  mainDishes: [],
  healthyFood: [],
  salads: [],
  soups: [],
  breakfast: [],
  lunch: [],
  dinner: [],
  snacks: [],
  dessert: [],
  featuredRecipes: [],
  searchResults: [],
  allRecipes: [],
  favorites: [],
  status: 'idle',
  error: null
};

const fetchRecipesByCategory = async (category) => {
  const q = query(collection(db, 'recipes'), where('category', '==', category));
  const querySnapshot = await getDocs(q);
  return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
};

export const fetchAllRecipes = createAsyncThunk(
  'recipes/fetchAll',
  async (_, { rejectWithValue }) => {
    try {
      const querySnapshot = await getDocs(collection(db, 'recipes'));
      return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const fetchFavorites = createAsyncThunk(
  'recipes/fetchFavorites',
  async (userId, { rejectWithValue }) => {
    try {
      const userRef = doc(db, 'users', userId);
      const userSnap = await getDoc(userRef);
      return userSnap.exists() ? userSnap.data().favorites || [] : [];
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const toggleFavorite = createAsyncThunk(
  'recipes/toggleFavorite',
  async ({ userId, recipeId }, { rejectWithValue, getState }) => {
    try {
      const userRef = doc(db, 'users', userId);
      const { favorites } = getState().recipes;
      const isFavorite = favorites.includes(recipeId);

      // setDoc с merge: true создаст документ, если его нет
      await setDoc(
        userRef,
        {
          favorites: isFavorite
            ? arrayRemove(recipeId)
            : arrayUnion(recipeId),
        },
        { merge: true }
      );

      return { recipeId, isFavorite: !isFavorite };
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const getDrinks = createAsyncThunk(
  'recipes/getDrinks',
  async (_, { rejectWithValue }) => {
    try {
      return await fetchRecipesByCategory('drinks');
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const getMainDishes = createAsyncThunk(
  'recipes/getMainDishes',
  async (_, { rejectWithValue }) => {
    try {
      return await fetchRecipesByCategory('main-dishes');
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const getHealthyFood = createAsyncThunk(
  'recipes/getHealthyFood',
  async (_, { rejectWithValue }) => {
    try {
      return await fetchRecipesByCategory('healthy');
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const getSalads = createAsyncThunk(
  'recipes/getSalads',
  async (_, { rejectWithValue }) => {
    try {
      return await fetchRecipesByCategory('salads');
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const getSoups = createAsyncThunk(
  'recipes/getSoups',
  async (_, { rejectWithValue }) => {
    try {
      return await fetchRecipesByCategory('soups');
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const getBreakfast = createAsyncThunk(
  'recipes/getBreakfast',
  async (_, { rejectWithValue }) => {
    try {
      return await fetchRecipesByCategory('breakfast');
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const getLunch = createAsyncThunk(
  'recipes/getLunch',
  async (_, { rejectWithValue }) => {
    try {
      return await fetchRecipesByCategory('lunch');
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const getDinner = createAsyncThunk(
  'recipes/getDinner',
  async (_, { rejectWithValue }) => {
    try {
      return await fetchRecipesByCategory('dinner');
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const getSnacks = createAsyncThunk(
  'recipes/getSnacks',
  async (_, { rejectWithValue }) => {
    try {
      return await fetchRecipesByCategory('snacks');
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const getDessert = createAsyncThunk(
  'recipes/getDessert',
  async (_, { rejectWithValue }) => {
    try {
      return await fetchRecipesByCategory('dessert');
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const getFeaturedRecipes = createAsyncThunk(
  'recipes/getFeatured',
  async (_, { rejectWithValue }) => {
    try {
      const q = query(collection(db, 'recipes'), where('featured', '==', true));
      const querySnapshot = await getDocs(q);
      return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const searchRecipes = createAsyncThunk(
  'recipes/search',
  async (searchTerm, { rejectWithValue }) => {
    try {
      const q = query(
        collection(db, 'recipes'),
        where('keywords', 'array-contains', searchTerm.toLowerCase())
      );
      const querySnapshot = await getDocs(q);
      return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

const recipesSlice = createSlice({
  name: 'recipes',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder

      .addCase(fetchFavorites.pending, (state) => {
        state.status = 'loading';
      })
      .addCase(fetchFavorites.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.favorites = action.payload;
      })
      .addCase(fetchFavorites.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload;
      })
      .addCase(toggleFavorite.fulfilled, (state, action) => {
        const { recipeId, isFavorite } = action.payload;
        state.favorites = isFavorite
          ? [...state.favorites, recipeId]
          : state.favorites.filter(id => id !== recipeId);
      })
      .addCase(fetchAllRecipes.fulfilled, (state, action) => {
  state.allRecipes = action.payload;
})
      .addCase(getDrinks.fulfilled, (state, action) => {
        state.drinks = action.payload;
      })
      .addCase(getMainDishes.fulfilled, (state, action) => {
        state.mainDishes = action.payload;
      })
      .addCase(getHealthyFood.fulfilled, (state, action) => {
        state.healthyFood = action.payload;
      })
      .addCase(getSalads.fulfilled, (state, action) => {
        state.salads = action.payload;
      })
      .addCase(getSoups.fulfilled, (state, action) => {
        state.soups = action.payload;
      })
      .addCase(getBreakfast.fulfilled, (state, action) => {
        state.breakfast = action.payload;
      })
      .addCase(getLunch.fulfilled, (state, action) => {
        state.lunch = action.payload;
      })
      .addCase(getDinner.fulfilled, (state, action) => {
        state.dinner = action.payload;
      })
      .addCase(getSnacks.fulfilled, (state, action) => {
        state.snacks = action.payload;
      })
      .addCase(getDessert.fulfilled, (state, action) => {
        state.dessert = action.payload;
      })
      .addCase(getFeaturedRecipes.fulfilled, (state, action) => {
        state.featuredRecipes = action.payload;
      })
      .addCase(searchRecipes.fulfilled, (state, action) => {
        state.searchResults = action.payload;
      });
      
  }
});

export default recipesSlice.reducer;
