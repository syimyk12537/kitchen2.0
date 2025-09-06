 import { createSlice } from '@reduxjs/toolkit';
import { auth } from '../../firebase/config';

const initialState = {
  user: JSON.parse(localStorage.getItem('user')) || null,
  status: 'idle',
  error: null
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setUser: (state, action) => {
      state.user = action.payload;
      localStorage.setItem('user', JSON.stringify(action.payload));
    },
    setLoading: (state, action) => {
      state.status = action.payload;
    },
    setError: (state, action) => {
      state.error = action.payload;
    },
    logout: (state) => {
      state.user = null;
      state.status = 'idle';
      localStorage.removeItem('user');
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase('user/login/pending', (state) => {
        state.status = 'loading';
      })
      .addCase('user/login/fulfilled', (state, action) => {
        state.status = 'succeeded';
        state.user = action.payload;
        localStorage.setItem('user', JSON.stringify(action.payload));
      })
      .addCase('user/login/rejected', (state, action) => {
        state.status = 'failed';
        state.error = action.payload;
      })
      .addCase('user/logout/fulfilled', (state) => {
        state.user = null;
        state.status = 'idle';
        localStorage.removeItem('user');
      });
  }
});

export const { setUser, setLoading, setError, logout } = authSlice.actions;

export const selectCurrentUser = (state) => state.auth.user;
export const selectAuthStatus = (state) => state.auth.status;
export const selectAuthError = (state) => state.auth.error;

export default authSlice.reducer;