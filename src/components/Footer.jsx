import React from 'react';
import { Link } from 'react-router-dom';
import { FiHome, FiBookmark, FiHeart, FiUser } from 'react-icons/fi';

const Footer = () => {
  return (
    <>
      
      <footer className="md:hidden fixed bottom-0 w-full bg-gradient-to-r from-[#e52de3] to-[#952af9] text-white py-2 shadow-lg z-40">

        <div className="container mx-auto px-4">
          <div className="flex justify-around">
            <Link to="/" className="flex flex-col items-center p-2">
              <FiHome size={18} />
              <span className="text-xs mt-1">Главная</span>
            </Link>
            <Link to="/recipes" className="flex flex-col items-center p-2">
              <FiBookmark size={18} />
              <span className="text-xs mt-1">Рецепты</span>
            </Link>
            <Link to="/favorites" className="flex flex-col items-center p-2">
              <FiHeart size={18} />
              <span className="text-xs mt-1">Избранное</span>
            </Link>
            <Link to="/profile" className="flex flex-col items-center p-2">
              <FiUser size={18} />
              <span className="text-xs mt-1">Профиль</span>
            </Link>
          </div>
        </div>
      </footer>

      <footer className="hidden md:block bg-gradient-to-r from-[#e52de3] to-[#952af9] text-white py-8">

        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div>
              <h3 className="text-xl font-bold mb-4 text-red-600">CookMaster</h3>
              <p className="text-gray-400">Ваш персональный кулинарный помощник с 2025 года</p>
            </div>
            
            <div>
              <h4 className="font-bold mb-4">Навигация</h4>
              <ul className="space-y-2">
                <li><Link to="/" className="text-gray-400 hover:text-white transition">Главная</Link></li>
                <li><Link to="/recipes" className="text-gray-400 hover:text-white transition">Рецепты</Link></li>
                <li><Link to="/favorites" className="text-gray-400 hover:text-white transition">Избранное</Link></li>
              </ul>
            </div>
            
            <div>
              <h4 className="font-bold mb-4">Помощь</h4>
              <ul className="space-y-2">
                <li><Link to="/faq" className="text-gray-400 hover:text-white transition">FAQ</Link></li>
                <li><Link to="/contacts" className="text-gray-400 hover:text-white transition">Контакты</Link></li>
              </ul>
            </div>
            
            <div>
              <h4 className="font-bold mb-4">Подписаться</h4>
              <div className="flex">
                <input 
                  type="email" 
                  placeholder="Ваш email" 
                  className="px-4 py-2 rounded-l-md w-full text-gray-800"
                />
                <button className="bg-blue-600 hover:bg-orange-400 px-4 py-2 rounded-r-md transition">
                  OK
                </button>
              </div>
            </div>
          </div>
          
          <div className="border-t border-gray-700 mt-8 pt-6 text-center text-gray-400">
            <p>© 2025 CookMaster. Все права защищены.</p>
          </div>
        </div>
      </footer>
    </>
  );
};

export default Footer;