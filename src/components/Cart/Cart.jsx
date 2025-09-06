import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { FiShare2, FiEdit, FiCheckSquare, FiSquare, FiCreditCard, FiDollarSign } from 'react-icons/fi';
import { useTranslation } from 'react-i18next';
import CartItem from './CartItem';
import PaymentMethodModal from './PaymentMethodModal';
import DeliveryMethodModal from './DeliveryMethodModal';
import CombinedOrderSummary from './CombinedOrderSummary';

const Cart = () => {
  const dispatch = useDispatch();
  const { items } = useSelector(state => state.cart);
  const { t } = useTranslation();
  const [selectAll, setSelectAll] = useState(false);
  const [selectedItems, setSelectedItems] = useState([]);
  const [paymentMethod, setPaymentMethod] = useState('card');
  const [deliveryMethod, setDeliveryMethod] = useState('pickup');
  const [deliveryAddress, setDeliveryAddress] = useState(t('default_address'));
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [showDeliveryModal, setShowDeliveryModal] = useState(false);
  const [favorites, setFavorites] = useState([]);

  useEffect(() => {
    try {
      const savedFavorites = localStorage.getItem('favorites');
      if (savedFavorites) {
        setFavorites(JSON.parse(savedFavorites));
      }
    } catch (error) {
      console.error('Failed to load favorites:', error);
    }
  }, []);

  useEffect(() => {
    setSelectedItems(selectAll ? items.map(item => item.id) : []);
  }, [selectAll, items]);

  const toggleItemSelection = (productId) => {
    setSelectedItems(prev => 
      prev.includes(productId) 
        ? prev.filter(id => id !== productId) 
        : [...prev, productId]
    );
  };

  if (items.length === 0) {
    return (
      <div className="container mx-auto px-4 py-6 max-w-6xl">
        <h1 className="text-2xl font-bold mb-6">{t('cart')} (0)</h1>
        <div className="text-center py-12">
          <p className="text-lg mb-4">{t('cart_empty')}</p>
          <button 
            className="text-purple-600 hover:text-purple-800 font-medium transition-colors"
            onClick={() => window.location.href = '/'}
          >
            {t('back_to_shopping')}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-6 max-w-6xl bg-gray-50 min-h-screen">
      <h1 className="text-2xl font-bold mb-6">{t('cart')} ({items.length})</h1>
      
      <div className="flex flex-col lg:flex-row gap-6">
        
        <div className="lg:w-2/3">
          <div className="bg-white rounded-lg shadow-sm p-4 mb-4">
            <div className="flex justify-between items-center">
              <div className="flex items-center">
                <button 
                  onClick={() => setSelectAll(!selectAll)}
                  className="flex items-center mr-2"
                >
                  {selectAll ? (
                    <FiCheckSquare className="text-purple-600 h-5 w-5" />
                  ) : (
                    <FiSquare className="text-gray-400 h-5 w-5" />
                  )}
                </button>
                <span className="text-sm">{t('select_all')}</span>
              </div>
              <button className="flex items-center text-sm text-gray-600 hover:text-purple-600 transition-colors">
                <FiShare2 className="mr-1" /> {t('share')}
              </button>
            </div>
          </div>

          <div className="space-y-4 mb-6">
            {items.map(item => (
              <CartItem
                key={item.id}
                item={item}
                selected={selectedItems.includes(item.id)}
                onToggleSelection={() => toggleItemSelection(item.id)}
                favorites={favorites}
                setFavorites={setFavorites}
              />
            ))}
          </div>

          <div className="bg-white rounded-lg shadow-sm p-4 mb-6 transition-all hover:shadow-md">
            <div className="flex justify-between items-center mb-4">
              <h2 className="font-bold text-lg">{t('payment_method')}</h2>
              <button 
                className="flex items-center text-gray-500 hover:text-purple-600 transition-colors"
                onClick={() => setShowPaymentModal(true)}
              >
                <FiEdit className="mr-1" />
                <span className="text-sm">{t('change')}</span>
              </button>
            </div>
            
            <div className="space-y-3">
              <div 
                className={`flex items-center p-3 border rounded-lg cursor-pointer transition-all ${
                  paymentMethod === 'card' ? 'border-purple-500 bg-purple-50' : 'border-gray-200 hover:border-purple-300'
                }`}
                onClick={() => setPaymentMethod('card')}
              >
                <FiCreditCard className="mr-3 text-lg text-purple-600" />
                <div>
                  <p className="font-medium">{t('card_online')}</p>
                  <p className="text-sm text-gray-500">{t('card_types')}</p>
                </div>
                <div className="ml-auto h-4 w-4 flex items-center justify-center rounded-full border border-gray-300">
                  {paymentMethod === 'card' && (
                    <div className="h-2 w-2 rounded-full bg-purple-600"></div>
                  )}
                </div>
              </div>
              
              <div 
                className={`flex items-center p-3 border rounded-lg cursor-pointer transition-all ${
                  paymentMethod === 'cash' ? 'border-purple-500 bg-purple-50' : 'border-gray-200 hover:border-purple-300'
                }`}
                onClick={() => setPaymentMethod('cash')}
              >
                <FiDollarSign className="mr-3 text-lg text-purple-600" />
                <div>
                  <p className="font-medium">{t('cash')}</p>
                  <p className="text-sm text-gray-500">{t('upon_receipt')}</p>
                </div>
                <div className="ml-auto h-4 w-4 flex items-center justify-center rounded-full border border-gray-300">
                  {paymentMethod === 'cash' && (
                    <div className="h-2 w-2 rounded-full bg-purple-600"></div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:w-1/3">
          <div className="bg-white rounded-lg shadow-sm p-4 mb-6 transition-all hover:shadow-md">
            <div className="flex justify-between items-center mb-4">
              <h2 className="font-bold text-lg">{t('select_delivery_address')}</h2>
              <button 
                className="flex items-center text-gray-500 hover:text-purple-600 transition-colors"
                onClick={() => setShowDeliveryModal(true)}
              >
                <FiEdit className="mr-1" />
                <span className="text-sm">{t('change')}</span>
              </button>
            </div>
            
            <div className="text-sm">
              <p className="mb-2 font-medium">{deliveryAddress}</p>
              <p className="text-gray-500">
                {t('delivery')} {deliveryMethod === 'pickup' ? t('pickup_point') : t('courier')}
              </p>
            </div>
          </div>

          <CombinedOrderSummary 
            items={items} 
            deliveryMethod={deliveryMethod}
            deliveryAddress={deliveryAddress}
            onEditDelivery={() => setShowDeliveryModal(true)}
          />
        </div>
      </div>
      
      <PaymentMethodModal 
        isOpen={showPaymentModal} 
        onClose={() => setShowPaymentModal(false)}
        paymentMethod={paymentMethod}
        setPaymentMethod={setPaymentMethod}
      />
      
      <DeliveryMethodModal 
        isOpen={showDeliveryModal} 
        onClose={() => setShowDeliveryModal(false)}
        deliveryMethod={deliveryMethod}
        setDeliveryMethod={setDeliveryMethod}
        deliveryAddress={deliveryAddress}
        setDeliveryAddress={setDeliveryAddress}
      />
    </div>
  );
};

export default Cart;