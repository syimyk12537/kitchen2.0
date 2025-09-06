import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';

const Breadcrumbs = () => {
  const location = useLocation();
  const [activeTab, setActiveTab] = useState(location.pathname);

  const handleSetActive = (path) => {
    setActiveTab(path);
  };

  return (
    <div className="bg-pink-400  py-1 px-1 shadow-sm">
      <div className="container mx-auto">
        <nav className="flex items-center justify-center space-x-6 text-lg font-medium">
          <Link 
            to="/" 
            className={`relative pb-2 ${activeTab === '/' ? 'text-amber-50 dark:text-amber-50' : 'text-amber-50  hover:text-blue-500 dark:hover:text-blue-500'}`}
            onClick={() => handleSetActive('/')}
          >
            Главная
            <span className={`absolute bottom-0 left-0 h-0.5 bg-blue-500 transition-all duration-300 ${activeTab === '/' ? 'w-full' : 'w-0'}`}></span>
          </Link>
          
          <Link 
            to="/recipes" 
            className={`relative pb-2 ${activeTab === '/recipes' ? 'text-amber-50 dark:text-amber-50' : 'text-amber-50  hover:text-blue-500 dark:hover:text-blue-500'}`}
            onClick={() => handleSetActive('/recipes')}
          >
            Рецепты
            <span className={`absolute bottom-0 left-0 h-0.5 bg-blue-500 transition-all duration-300 ${activeTab === '/recipes' ? 'w-full' : 'w-0'}`}></span>
          </Link>
        </nav>
      </div>
    </div>
  );
};

export default Breadcrumbs;