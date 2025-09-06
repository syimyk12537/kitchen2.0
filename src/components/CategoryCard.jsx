import React from 'react';

const CategoryCard = ({ icon, name, active = false }) => {
  return (
    <div className={`bg-white dark:bg-gray-800 rounded-lg shadow-md p-4 text-center transition-all ${
      active ? 'bg-red-50 dark:bg-gray-700' : ''
    }`}>
      <div className="text-3xl mb-2">{icon}</div>
      <h3 className="font-medium">{name}</h3>
    </div>
  );
};

export default CategoryCard;





