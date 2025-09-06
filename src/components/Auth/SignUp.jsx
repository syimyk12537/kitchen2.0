import React, { useState, useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { registerWithEmail } from '../../features/auth/authService';
import { setError } from '../../features/auth/authSlice';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';


const SignUp = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [name, setName] = useState('');
  const [mounted, setMounted] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [authError, setAuthError] = useState('');
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { t } = useTranslation();

  useEffect(() => {
    setMounted(true);
  }, []);

  const validateForm = () => {
    const errors = {};
    
    if (!name) errors.name = t('name_required') || 'Имя обязательно';
    if (!email) errors.email = t('email_required') || 'Email обязателен';
    else if (!/\S+@\S+\.\S+/.test(email)) errors.email = t('email_invalid') || 'Неверный формат email';
    if (!password) errors.password = t('password_required') || 'Пароль обязателен';
    else if (password.length < 6) errors.password = t('password_min_length') || 'Пароль должен быть не менее 6 символов';
    if (password !== confirmPassword) errors.confirmPassword = t('passwords_not_match') || 'Пароли не совпадают';
    
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setAuthError('');
    
    if (!validateForm()) return;
    
    setIsLoading(true);
    try {
      const { user, error } = await registerWithEmail(email, password, name);
      
      if (error) {
        if (error.includes('email-already-in-use')) {
          setAuthError(t('email_already_in_use') || 'Этот email уже используется');
        } else {
          setAuthError(error);
        }
        dispatch(setError(error));
      } else {
        navigate('/');
      }
    } catch (err) {
      setAuthError(err.message);
      dispatch(setError(err.message));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center bg-center bg-cover py-8 px-4"
      style={{
        backgroundImage: "url('https://krots.top/uploads/posts/2024-01/1705942253_krots-top-p-fon-kukhni-dlya-fotoshopa-instagram-foni-12.jpg')"
      }}
    >
      <div className={`flex flex-col md:flex-row bg-white/90 dark:bg-gray-800/90 rounded-lg shadow-lg overflow-hidden w-full max-w-4xl backdrop-blur-sm transform transition-all duration-500 ${mounted ? 'opacity-100 scale-100' : 'opacity-0 scale-95'}`}>
        
        <div className="md:w-2/5 relative h-48 md:h-auto">
          <img 
            src="https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=780&q=80" 
            alt="Delicious food" 
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent flex items-end justify-center p-4 md:p-6">
            <h2 className="text-xl md:text-2xl font-bold text-white text-center">
              {t('Добро пожаловать') || 'Добро пожаловать!'}
            </h2>
          </div>
        </div>
        
        <div className="md:w-3/5 p-6 md:p-8">
          <h2 className="text-2xl md:text-3xl font-bold mb-6 text-center dark:text-white">
            {t('signup') || 'Регистрация'}
          </h2>
          
          {authError && (
            <div className="mb-4 p-3 bg-red-100 text-red-700 rounded-md dark:bg-red-900 dark:text-red-100">
              {authError}
            </div>
          )}
          
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="name" className="block text-gray-700 dark:text-gray-300 mb-2">
                {t('Имя') || 'Имя'}
              </label>
              <input
                type="text"
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className={`w-full px-3 py-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white transition-all focus:ring-2 focus:ring-red-500 focus:border-transparent ${
                  fieldErrors.name ? 'border-red-500 ring-2 ring-red-200 dark:ring-red-900' : 'border-gray-300'
                }`}
                disabled={isLoading}
              />
              {fieldErrors.name && (
                <p className="text-red-500 text-sm mt-1">{fieldErrors.name}</p>
              )}
            </div>
            
            <div>
              <label htmlFor="email" className="block text-gray-700 dark:text-gray-300 mb-2">
                {t('email') || 'Email'}
              </label>
              <input
                type="email"
                id="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={`w-full px-3 py-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white transition-all focus:ring-2 focus:ring-red-500 focus:border-transparent ${
                  fieldErrors.email ? 'border-red-500 ring-2 ring-red-200 dark:ring-red-900' : 'border-gray-300'
                }`}
                disabled={isLoading}
              />
              {fieldErrors.email && (
                <p className="text-red-500 text-sm mt-1">{fieldErrors.email}</p>
              )}
            </div>
            
            <div>
              <label htmlFor="password" className="block text-gray-700 dark:text-gray-300 mb-2">
                {t('password') || 'Пароль'}
              </label>
              <input
                type="password"
                id="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={`w-full px-3 py-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white transition-all focus:ring-2 focus:ring-red-500 focus:border-transparent ${
                  fieldErrors.password ? 'border-red-500 ring-2 ring-red-200 dark:ring-red-900' : 'border-gray-300'
                }`}
                disabled={isLoading}
              />
              {fieldErrors.password && (
                <p className="text-red-500 text-sm mt-1">{fieldErrors.password}</p>
              )}
            </div>
            
            <div>
              <label htmlFor="confirmPassword" className="block text-gray-700 dark:text-gray-300 mb-2">
                {t('Подтвердите пароль') || 'Подтвердите пароль'}
              </label>
              <input
                type="password"
                id="confirmPassword"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className={`w-full px-3 py-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white transition-all focus:ring-2 focus:ring-red-500 focus:border-transparent ${
                  fieldErrors.confirmPassword ? 'border-red-500 ring-2 ring-red-200 dark:ring-red-900' : 'border-gray-300'
                }`}
                disabled={isLoading}
              />
              {fieldErrors.confirmPassword && (
                <p className="text-red-500 text-sm mt-1">{fieldErrors.confirmPassword}</p>
              )}
            </div>
            
            <button
              type="submit"
              className="w-full bg-red-600 hover:bg-red-700 text-white py-2 rounded-lg transition transform hover:-translate-y-0.5 focus:-translate-y-0.5 shadow-md hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
              disabled={isLoading}
            >
              {isLoading ? (
                <div className="flex items-center justify-center">
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                  {t('processing') || 'Обработка...'}
                </div>
              ) : (
                t('signup') || 'Зарегистрироваться'
              )}
            </button>
          </form>

          <p className="mt-4 text-center dark:text-gray-300">
            {t('Войти в аккаунт') || 'Уже есть аккаунт?'}{' '}
            <Link 
              to="/login" 
              className="text-red-600 hover:underline dark:text-red-400 transition-all font-medium"
            >
              {t('login') || 'Войти'}
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default SignUp;