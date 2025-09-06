import { createSlice } from '@reduxjs/toolkit';

// Функция для загрузки корзины из localStorage
const loadCartFromLocalStorage = () => {
  try {
    const cart = localStorage.getItem('cart');
    return cart ? JSON.parse(cart) : [];
  } catch (error) {
    console.error('Ошибка загрузки корзины:', error);
    return [];
  }
};

// Функция для сохранения корзины в localStorage
const saveCartToLocalStorage = (items) => {
  try {
    localStorage.setItem('cart', JSON.stringify(items));
  } catch (error) {
    console.error('Ошибка сохранения корзины:', error);
  }
};

const cartSlice = createSlice({
  name: 'cart',
  initialState: {
    items: loadCartFromLocalStorage(),
  },
  reducers: {
    addItem: (state, action) => {
      const existingItem = state.items.find(
        (item) => item.id === action.payload.id && item.size === action.payload.size
      );
      if (existingItem) {
        existingItem.quantity += 1;
      } else {
        state.items.push({ ...action.payload, quantity: 1 });
      }
      saveCartToLocalStorage(state.items);
    },
    incrementQuantity: (state, action) => {
      const item = state.items.find(
        (item) => item.id === action.payload.id && item.size === action.payload.size
      );
      if (item) {
        item.quantity += 1;
        saveCartToLocalStorage(state.items);
      }
    },
    decrementQuantity: (state, action) => {
      const item = state.items.find(
        (item) => item.id === action.payload.id && item.size === action.payload.size
      );
      if (item) {
        if (item.quantity > 1) {
          item.quantity -= 1;
        } else {
          // Удаляем товар, если количество становится 0
          state.items = state.items.filter(
            (i) => !(i.id === action.payload.id && i.size === action.payload.size)
          );
        }
        saveCartToLocalStorage(state.items);
      }
    },
    removeItem: (state, action) => {
      state.items = state.items.filter(
        (item) => !(item.id === action.payload.id && item.size === action.payload.size)
      );
      saveCartToLocalStorage(state.items);
    },
    clearCart: (state) => {
      state.items = [];
      saveCartToLocalStorage(state.items);
    },
    // Новый редьюсер для загрузки сохраненной корзины
    loadCart: (state) => {
      state.items = loadCartFromLocalStorage();
    },
  },
});

export const {
  addItem,
  incrementQuantity,
  decrementQuantity,
  removeItem,
  clearCart,
  loadCart,
} = cartSlice.actions;

export default cartSlice.reducer;