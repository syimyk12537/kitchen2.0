import React, { useEffect } from 'react';
import { auth } from '../../firebase/config';
import { onAuthStateChanged } from 'firebase/auth';
import { useDispatch } from 'react-redux';
import { setUser, setLoading } from '../../features/auth/authSlice';

const AuthProvider = ({ children }) => {
  const dispatch = useDispatch();

  useEffect(() => {
    dispatch(setLoading('loading'));
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        dispatch(setUser({
          uid: user.uid,
          email: user.email,
          displayName: user.displayName,
          photoURL: user.photoURL,
          phoneNumber: user.phoneNumber
        }));
      } else {
        dispatch(setUser(null));
      }
      dispatch(setLoading('idle'));
    });
    return () => unsubscribe();
  }, [dispatch]);

  return children;
};

export default AuthProvider;