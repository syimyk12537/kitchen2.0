import React from 'react';
import { useTranslation } from 'react-i18next';
import { FiEdit, FiMapPin } from 'react-icons/fi';

const CombinedOrderSummary = ({ items, deliveryMethod, deliveryAddress, onEditDelivery }) => {
  const { t } = useTranslation();
  
  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
  const totalPrice = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const originalTotalPrice = items.reduce((sum, item) => sum + ((item.originalPrice || item.price) * item.quantity), 0);
  const discount = originalTotalPrice - totalPrice;
  const deliveryCost = 35;
  const walletDiscount = 9;
  const finalPrice = totalPrice + deliveryCost - walletDiscount;

  return (
    <div className="bg-white rounded-lg shadow-sm p-4 sticky top-4 transition-all duration-300 hover:shadow-md">
      <div className="flex justify-between items-center mb-4">
        <h2 className="font-bold text-lg">{t('select_delivery_address')}</h2>
        <button 
          className="flex items-center text-gray-500 hover:text-purple-600 transition-colors"
          onClick={onEditDelivery}
        >
          <FiEdit className="mr-1" />
          <span className="text-sm">{t('change')}</span>
        </button>
      </div>

      <div className="mb-6">
        <div className="text-sm">
          <p className="mb-2 font-medium">{deliveryAddress}</p>
          <p className="text-gray-500">
            {t('delivery')} {deliveryMethod === 'pickup' ? t('pickup_point') : t('courier')}
          </p>
        </div>
      </div>

      <div className="border-t pt-4">
        <h2 className="font-bold text-lg mb-4">{t('your_order')}</h2>
        
        <div className="space-y-2 mb-4">
          <div className="flex justify-between">
            <span className="text-gray-600">{t('items_count', { count: totalItems })}</span>
            <span>{originalTotalPrice.toLocaleString('ru-RU')} {t('currency_som')}</span>
          </div>
          
          {discount > 0 && (
            <div className="flex justify-between">
              <span className="text-gray-600">{t('my_discount')}</span>
              <span className="text-purple-600">−{discount.toLocaleString('ru-RU')} {t('currency_som')}</span>
            </div>
          )}
          
          <div className="flex justify-between">
            <span className="text-gray-600">{t('wallet_discount')}</span>
            <span className="text-purple-600">−{walletDiscount.toLocaleString('ru-RU')} {t('currency_som')}</span>
          </div>
          
          <div className="flex justify-between">
            <span className="text-gray-600">{t('delivery_cost')}</span>
            <span>{deliveryCost.toLocaleString('ru-RU')} {t('currency_som')}</span>
          </div>
        </div>

        <div className="border-t pt-4 mb-4">
          <div className="flex justify-between font-bold text-lg">
            <span>{t('total')}</span>
            <span>{finalPrice.toLocaleString('ru-RU')} {t('currency_som')}</span>
          </div>
        </div>

        <button className="w-full bg-purple-600 text-white py-3 rounded-lg font-medium hover:bg-purple-700 transition-colors mb-4">
          {t('place_order')}
        </button>

        <div className="flex items-start">
          <input 
            type="checkbox" 
            id="agree" 
            className="mt-1 mr-2 h-4 w-4 text-purple-600 focus:ring-purple-500" 
            defaultChecked
          />
          <label htmlFor="agree" className="text-xs text-gray-600">
            {t('agree_terms')}
          </label>
        </div>
      </div>
    </div>
  );
};

export default CombinedOrderSummary;