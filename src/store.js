import { configureStore } from '@reduxjs/toolkit';

import authReducer from './features/auth/authSlice';
import userReducer from './features/user/userSlice';
import recipeReducer from './features/recipes/recipeSlice';
import cartReducer from './features/cart/cartSlice'

const rootReducer = {
  auth: authReducer,
  user: userReducer,
  recipes: recipeReducer,
  cart: cartReducer
};

const store = configureStore({
  reducer: rootReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: false,
    }),
});

export default store;