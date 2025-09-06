import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

const SidebarCategories = ({ onCategoryClick }) => {
  const { t } = useTranslation();
  const location = useLocation();

  const sideCategories = [
    { 
      id: 'healthy', 
      name: t('Доступный ЗОЖ'), 
      path: '/healthy',
    },
    { 
      id: 'salads', 
      name: t('Салаты'), 
      path: '/salads',
    },
    { 
      id: 'soups', 
      name: t('Первое блюдо'), 
      path: '/soups',
    },
    { 
      id: 'main-dishes', 
      name: t('Второе блюдо'), 
      path: '/main-dishes',
    },
    { 
      id: 'drinks', 
      name: t('Напитки'), 
      path: '/drinks',
    },
  ];

  return (
    <aside className="w-full bg-white  rounded-lg shadow-xl p-10 sticky top-21">
      <h2 className="text-xl font-bold mb-4 border-b pb-2 dark:border-gray-700 flex items-center gap-2">
        {t('recipes')}
        <span className="text-red-500">🍳</span>
      </h2>
      <ul className="space-y-2">
        {sideCategories.map((category) => (
          <li key={category.id}>
            <Link 
              to={category.path} 
              onClick={onCategoryClick}
              className={`
                flex items-center gap-3 p-2 rounded-lg transition-colors
                ${location.pathname === category.path 
                  ? 'bg-red-100 text-red-600  dark:text-red-500' 
                  : 'hover:bg-gray-50  hover:text-red-500 dark:hover:text-red-500'
                }
              `}
            >
              <span className="text-lg">{category.icon}</span>
              <span>{category.name}</span>
            </Link>
          </li>
        ))}
      </ul>
    </aside>
  );
};

export default SidebarCategories;