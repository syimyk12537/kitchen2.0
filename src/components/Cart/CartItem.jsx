import React from 'react';
import { useDispatch } from 'react-redux';
import { useTranslation } from 'react-i18next';
import { FiHeart, FiTrash2, FiMinus, FiPlus, FiCheckSquare, FiSquare } from 'react-icons/fi';

const CartItem = ({ item, selected, onToggleSelection, favorites, setFavorites }) => {
  const dispatch = useDispatch();
  const { t } = useTranslation();

  const handleRemove = (productId) => {
    dispatch({ type: 'cart/removeItem', payload: { id: productId } });
  };

  const handleQuantityChange = (productId, newQuantity) => {
    if (newQuantity < 1) {
      handleRemove(productId);
      return;
    }
    
    dispatch({ 
      type: 'cart/updateCartItem', 
      payload: { id: productId, quantity: newQuantity }
    });
  };

  const toggleFavorite = (product) => {
    const isFavorite = favorites.some(fav => fav.id === product.id);
    let updatedFavorites;
    
    if (isFavorite) {
      updatedFavorites = favorites.filter(fav => fav.id !== product.id);
    } else {
      updatedFavorites = [...favorites, product];
    }
    
    setFavorites(updatedFavorites);
    localStorage.setItem('favorites', JSON.stringify(updatedFavorites));
  };

  const isFavorite = favorites.some(fav => fav.id === item.id);

  return (
    <div className="bg-white rounded-lg shadow-sm p-4 transition-all duration-300 hover:shadow-md mb-4">
      <div className="flex items-start">
        <button 
          onClick={onToggleSelection}
          className="flex items-center mr-3 mt-1"
        >
          {selected ? (
            <FiCheckSquare className="text-purple-600 h-5 w-5" />
          ) : (
            <FiSquare className="text-gray-400 h-5 w-5" />
          )}
        </button>
        
        <div className="flex-1">
          <div className="flex">
            <img 
              src={item.image} 
              alt={item.name}
              className="w-16 h-16 object-contain rounded-md mr-4"
            />
            
            <div className="flex-1">
              <h3 className="font-medium text-sm mb-1">{item.name}</h3>
              <p className="text-gray-500 text-xs mb-2">{item.color} • {item.size}</p>
              <p className="text-green-600 text-xs">{t('delivery')}: {item.deliveryDate}</p>
            </div>
            
            <div className="flex space-x-2">
              <button 
                className={`p-1 rounded-full transition-colors ${
                  isFavorite
                    ? 'text-purple-600 bg-purple-50' 
                    : 'text-gray-400 hover:text-purple-500 hover:bg-gray-100'
                }`}
                onClick={() => toggleFavorite(item)}
              >
                <FiHeart className={isFavorite ? 'fill-current' : ''} />
              </button>
              <button 
                onClick={() => handleRemove(item.id)}
                className="p-1 rounded-full text-gray-400 hover:text-red-500 hover:bg-gray-100 transition-colors"
              >
                <FiTrash2 />
              </button>
            </div>
          </div>
          
          <div className="flex justify-between items-center mt-4">
            <div className="flex items-center border rounded-md">
              <button 
                onClick={() => handleQuantityChange(item.id, item.quantity - 1)}
                className="px-2 py-1 text-gray-600 hover:bg-gray-100 transition-colors disabled:opacity-30"
                disabled={item.quantity <= 1}
              >
                <FiMinus size={14} />
              </button>
              <span className="px-3 py-1 bg-white min-w-[2rem] text-center text-sm">{item.quantity}</span>
              <button 
                onClick={() => handleQuantityChange(item.id, item.quantity + 1)}
                className="px-2 py-1 text-gray-600 hover:bg-gray-100 transition-colors"
              >
                <FiPlus size={14} />
              </button>
            </div>
            
            <div className="text-right">
              <p className="font-medium text-purple-600">{item.price} {t('currency_rub')}</p>
              {item.originalPrice && item.originalPrice > item.price && (
                <p className="text-xs text-gray-500 line-through">{item.originalPrice} {t('currency_som')}</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CartItem;