import { useState } from 'react';

export const useAuthState = () => {
  const [authState, setAuthState] = useState({
    loading: false,
    error: null,
    success: false
  });

  const startLoading = () => {
    setAuthState({
      loading: true,
      error: null,
      success: false
    });
  };

  const setError = (error) => {
    setAuthState({
      loading: false,
      error: error,
      success: false
    });
  };

  const setSuccess = () => {
    setAuthState({
      loading: false,
      error: null,
      success: true
    });
  };

  const reset = () => {
    setAuthState({
      loading: false,
      error: null,
      success: false
    });
  };

  return {
    ...authState,
    startLoading,
    setError,
    setSuccess,
    reset
  };
};