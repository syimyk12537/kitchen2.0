import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { doc, getDoc, updateDoc, arrayUnion, arrayRemove } from 'firebase/firestore';
import { db } from '../../firebase/config';

// Загрузка избранных рецептов из Firestore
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

// Переключение избранного статуса
export const toggleFavorite = createAsyncThunk(
  'recipes/toggleFavorite',
  async ({ userId, recipeId }, { rejectWithValue, getState }) => {
    try {
      const userRef = doc(db, 'users', userId);
      const { favorites } = getState().recipes;
      const isFavorite = favorites.includes(recipeId);

      await updateDoc(userRef, {
        favorites: isFavorite ? arrayRemove(recipeId) : arrayUnion(recipeId)
      });

      return { recipeId, isFavorite: !isFavorite };
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

const recipesSlice = createSlice({
  name: 'recipes',
  initialState: {
    favorites: [],
    status: 'idle',
    error: null
  },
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
      });
  }
});

export default recipesSlice.reducer;