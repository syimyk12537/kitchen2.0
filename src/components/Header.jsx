import React, { useState, useEffect, memo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { logoutUser } from '../features/auth/authService';
import { logout } from '../features/auth/authSlice';
import { useTranslation } from 'react-i18next';
import {
  FiShoppingCart,
  FiHeart,
  FiUser,
  FiSearch,
  FiLogOut,
} from 'react-icons/fi';
import img1 from '../assets/3.png';
import img from '../assets/7.png';
import SidebarCategories from './Sidebar/SidebarCategories';
import img2 from '../assets/4.png'

const Header = () => {
  const { user } = useSelector((state) => state.auth);
  const { t, i18n } = useTranslation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isScrolled, setIsScrolled] = useState(false);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  useEffect(() => {
    const handleScroll = () => {
      const scrollPosition = window.scrollY;
      setIsScrolled(scrollPosition > 10);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleLogout = async () => {
    try {
      await logoutUser();
      dispatch(logout());
      setMobileMenuOpen(false); // Закрываем меню при выходе
      navigate('/login');
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  const changeLanguage = (lng) => {
    i18n.changeLanguage(lng);
    localStorage.setItem('language', lng);
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery)}`);
      setSearchQuery('');
      setMobileMenuOpen(false); // Закрываем меню при поиске
    }
  };

  return (
    <>
      <header
        className={`fixed w-full z-50 transition-all duration-300 
          ${isScrolled 
            ? 'bg-fuchsia-600/90  backdrop-blur-none' 
            : 'bg-gradient-to-r from-[#e52de3] to-[#952af9] dark:from-[#e52de3] dark:to-[#952af9]'}`
        }
      >
        <div className="container mx-auto px-4 py-4.5 flex justify-between items-center">
          <div className="flex items-center space-x-6">
            <Link to="/" className="text-2xl font-bold">
              <img src={img1} alt="Logo" className="h-13 w-13 md:ml-10 rounded-2xl" />
            </Link>
          </div>

          <div className="hidden md:flex flex-1 mx-4 justify-center">
            <form onSubmit={handleSearch} className="w-full max-w-md">
              <div className="relative">
                <input
                  type="text"
                  placeholder={t('Поиск рецептов')}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-amber-50 px-2 py-2 rounded-lg text-gray-800 focus:outline-none"
                />
                <button type="submit" className="absolute right-2 top-2 text-gray-500">
                  <FiSearch size={20} />
                </button>
              </div>
            </form>
          </div>

          <div className="flex gap-5 items-center space-x-4 ">
            {user ? (
              <>
                <button
                  onClick={() => changeLanguage(i18n.language === 'ru' ? 'kg' : 'ru')}
                  className="px-3 py-2  rounded-full bg-amber-50 hover:bg-blue-500 "
                >
                  {i18n.language === 'ru' ? 'Кр' : 'Рс'}
                </button>
                <Link to="/cart" className="p-2 rounded-full bg-amber-50 hover:bg-blue-500 ">
                  <img src={img2}  alt="" className='w-6 h-6'/>
                </Link>
                
                <div className="hidden md:flex gap-7 items-center space-x-2">
                  <Link to="/favorites" className="p-2.5 rounded-full bg-amber-50 hover:bg-blue-500 ">
                    <FiHeart size={20} />
                  </Link>
                  
                  <Link to="/profile" className="flex items-center space-x-1 ">
                    {user.photoURL ? (
                      <img src={user.photoURL} alt="Profile" className="w-9 h-9 rounded-full " />
                    ) : (
                      <div className="w-10 h-10 rounded-full bg-amber-50 hover:bg-blue-500 flex items-center justify-center">
                        <FiUser size={16} />
                      </div>
                    )}
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="bg-amber-50 hover:bg-blue-500 flex items-center gap-1 px-4 py-2 rounded-md transition"
                  >
                    выход <img src={img} alt="" className='w-5 h-5 '/>
                  </button>
                </div>
              </>
            ) : (
              <>
                <button
                  onClick={() => changeLanguage(i18n.language === 'ru' ? 'kg' : 'ru')}
                  className="px-3 py-2  rounded-full bg-amber-50 hover:bg-blue-500 "
                >
                  {i18n.language === 'ru' ? 'КР' : 'РС'}
                </button>
                <Link to="/cart" className="p-2 rounded-full bg-amber-50 hover:bg-blue-500 dark:hover:bg-gray-700">
                  <img src={img2}  alt="" className='w-6 h-6'/>
                </Link>
                
                <div className="hidden md:flex gap-7 items-center space-x-2">
                  <Link to="/favorites" className="p-2 rounded-full bg-amber-50 hover:bg-blue-500 dark:hover:bg-gray-700">
                    <FiHeart size={20} />
                  </Link>
                </div>
                <Link
                  to="/login"
                  className="bg-amber-50 hover:bg-blue-500 flex items-center gap-1 px-4 py-2 rounded-md transition"
                >
                  войти <img src={img} alt="" className='w-5 h-5 '/>
                </Link>
              </>
            )}

            <button
              className="md:hidden text-xl p-2"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              ☰
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="md:hidden bg-gray-600/90 dark:bg-gray-700/90 backdrop-blur-sm px-4 py-2">
            {user && (
              <div className="flex items-center justify-between mb-4 p-2 bg-amber-50/20 rounded-lg">
                <Link 
                  to="/profile" 
                  className="flex items-center space-x-2"
                  onClick={() => setMobileMenuOpen(false)} // Закрываем меню при клике на профиль
                >
                  {user.photoURL ? (
                    <img src={user.photoURL} alt="Profile" className="w-8 h-8 rounded-full" />
                  ) : (
                    <div className="w-8 h-8 rounded-full bg-amber-50 flex items-center justify-center">
                      <FiUser size={16} />
                    </div>
                  )}
                  <span className="font-medium">{user.displayName || t('Профиль')}</span>
                </Link>
                <button
                  onClick={handleLogout}
                  className="flex items-center space-x-1 text-red-600 p-2"
                >
                  <FiLogOut size={18} />
                  <span className="text-sm">{t('Выход')}</span>
                </button>
              </div>
            )}

            <form onSubmit={handleSearch} className="mb-3">
              <div className="relative">
                <input
                  type="text"
                  placeholder={t('Поиск рецептов')}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full px-4 py-2 bg-amber-50 rounded-lg text-black focus:outline-none"
                />
                <button type="submit" className="absolute right-2 top-2 text-gray-500">
                  <FiSearch size={20} />
                </button>
              </div>
            </form>

            <div className="mt-4 border-t border-amber-300 pt-4 text-black">
              <SidebarCategories 
                onCategoryClick={() => setMobileMenuOpen(false)} // Закрываем меню при выборе категории
              />
            </div>

            {!user && (
              <div className="flex space-x-2 mt-4">
                <Link
                  to="/login"
                  className="flex-1 text-center bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded-md transition"
                  onClick={() => setMobileMenuOpen(false)} // Закрываем меню при клике на вход
                >
                  {t('Вход')}
                </Link>
                <Link
                  to="/signup"
                  className="flex-1 text-center bg-fuchsia-600 hover:bg-fuchsia-700 px-4 py-2 rounded-md transition"
                  onClick={() => setMobileMenuOpen(false)} // Закрываем меню при клике на регистрацию
                >
                  {t('Регистрация')}
                </Link>
              </div>
            )}
          </div>
        )}
      </header>
      
      <div className="pt-22"></div>
    </>
  );
};

export default memo(Header);