import { createAsyncThunk } from '@reduxjs/toolkit';

// Получение корзины из localStorage
export const getCart = createAsyncThunk(
  'cart/getCart',
  async (userId, { rejectWithValue }) => {
    try {
      const cart = JSON.parse(localStorage.getItem(`cart_${userId}`)) || [];
      return cart;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

// Добавление товара в корзину
export const addToCart = createAsyncThunk(
  'cart/addToCart',
  async ({ userId, product }, { rejectWithValue }) => {
    try {
      const cart = JSON.parse(localStorage.getItem(`cart_${userId}`)) || [];
      const existingItem = cart.find(item => item.id === product.id);
      
      if (existingItem) {
        existingItem.quantity += 1;
      } else {
        cart.push({ ...product, quantity: 1 });
      }
      
      localStorage.setItem(`cart_${userId}`, JSON.stringify(cart));
      return cart;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

// Удаление товара из корзины
export const removeFromCart = createAsyncThunk(
  'cart/removeFromCart',
  async ({ userId, productId }, { rejectWithValue }) => {
    try {
      const cart = JSON.parse(localStorage.getItem(`cart_${userId}`)) || [];
      const updatedCart = cart.filter(item => item.id !== productId);
      localStorage.setItem(`cart_${userId}`, JSON.stringify(updatedCart));
      return updatedCart;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

// Обновление количества товара
export const updateCartItem = createAsyncThunk(
  'cart/updateCartItem',
  async ({ userId, productId, quantity }, { rejectWithValue }) => {
    try {
      const cart = JSON.parse(localStorage.getItem(`cart_${userId}`)) || [];
      const item = cart.find(item => item.id === productId);
      
      if (item) {
        if (quantity > 0) {
          item.quantity = quantity;
        } else {
          // Удаляем товар, если количество = 0
          const updatedCart = cart.filter(item => item.id !== productId);
          localStorage.setItem(`cart_${userId}`, JSON.stringify(updatedCart));
          return updatedCart;
        }
        
        localStorage.setItem(`cart_${userId}`, JSON.stringify(cart));
      }
      
      return cart;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);