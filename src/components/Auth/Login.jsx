import React, { useState, useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { loginWithEmail, loginWithGoogle } from '../../features/auth/authService';
import { setError } from '../../features/auth/authSlice';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [mounted, setMounted] = useState(false);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { t } = useTranslation();

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setAuthError('');
    
    try {
      const { user, error } = await loginWithEmail(email, password);
      
      if (error) {
        setAuthError(error);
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

  const handleGoogleLogin = async () => {
    setIsLoading(true);
    setAuthError('');
    
    try {
      const { user, error } = await loginWithGoogle();
      
      if (error) {
        setAuthError(error);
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
            src="https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=781&q=80" 
            alt="Appetizing food" 
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent flex items-end justify-center p-4 md:p-6">
            <h2 className="text-xl md:text-2xl font-bold text-white text-center">
              {t('Добро пожаловать в Victor') || 'Добро пожаловать в Victor'}
            </h2>
          </div>
        </div>
        
        <div className="md:w-3/5 p-6 md:p-8">
          <h2 className="text-2xl md:text-3xl font-bold mb-6 text-center dark:text-white">
            {t('login') || 'Вход'}
          </h2>

          {authError && (
            <div className="mb-4 p-3 bg-red-100 text-red-700 rounded-md dark:bg-red-900 dark:text-red-100">
              {authError}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="email" className="block text-gray-700 dark:text-gray-300 mb-2">
                {t('email') || 'Email'}
              </label>
              <input
                type="email"
                id="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3 py-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white transition-all focus:ring-2 focus:ring-red-500 focus:border-transparent"
                required
                disabled={isLoading}
              />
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
                className="w-full px-3 py-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white transition-all focus:ring-2 focus:ring-red-500 focus:border-transparent"
                required
                disabled={isLoading}
              />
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
                t('login') || 'Войти'
              )}
            </button>
          </form>

          <div className="mt-6 space-y-3">
            <button
              onClick={handleGoogleLogin}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2 rounded-lg transition transform hover:-translate-y-0.5 focus:-translate-y-0.5 shadow-md hover:shadow-lg flex items-center justify-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
              disabled={isLoading}
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24">
                <path fill="currentColor" d="M12.545,10.239v3.821h5.445c-0.712,2.315-2.647,3.972-5.445,3.972c-3.332,0-6.033-2.701-6.033-6.032s2.701-6.032,6.033-6.032c1.498,0,2.866,0.549,3.921,1.453l2.814-2.814C17.503,2.988,15.139,2,12.545,2C7.021,2,2.543,6.477,2.543,12s4.478,10,10.002,10c8.396,0,10.249-7.85,9.426-11.748L12.545,10.239z"/>
              </svg>
              <span>{t('Войти через google') || 'Войти через Google'}</span>
            </button>

            <Link
              to="/phone-auth"
              className="w-full bg-green-600 hover:bg-green-700 text-white py-2 rounded-lg transition text-center transform hover:-translate-y-0.5 focus:-translate-y-0.5 shadow-md hover:shadow-lg flex items-center justify-center space-x-2"
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24">
                <path fill="currentColor" d="M6.62,10.79C8.06,13.62 10.38,15.94 13.21,17.38L15.41,15.18C15.69,14.9 16.08,14.82 16.43,14.93C17.55,15.3 18.75,15.5 20,15.5A1,1 0 0,1 21,16.5V20A1,1 0 0,1 20,21A17,17 0 0,1 3,4A1,1 0 0,1 4,3H7.5A1,1 0 0,1 8.5,4C8.5,5.25 8.7,6.45 9.07,7.57C9.18,7.92 9.1,8.31 8.82,8.59L6.62,10.79Z"/>
              </svg>
              <span>{t('Войти через phone') || 'Войти по телефону'}</span>
            </Link>
          </div>

          <p className="mt-4 text-center dark:text-gray-300">
            {t('нет аккаунт') || 'Нет аккаунта?'}{' '}
            <Link to="/signup" className="text-red-600 hover:underline dark:text-red-400 transition-all font-medium">
              {t('signup') || 'Зарегистрироваться'}
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;