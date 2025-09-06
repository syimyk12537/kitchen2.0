import React from 'react';
import { FiCheckSquare, FiSquare, FiPlus } from 'react-icons/fi';
import Modal from '../common/Modal';

const PaymentMethodModal = ({ isOpen, onClose, paymentMethod, setPaymentMethod }) => {
  const paymentOptions = [
    
    {
      id: 'credit',
      title: 'Кредит',
      description: '0 ₽ сейчас, первый платёж через месяц'
    },
    {
      id: 'card',
      title: 'VISA',
      description: 'Visa **9537'
    },
    {
      id: 'sberpay',
      title: 'SberPay'
    }
  ];

  const footer = (
    <button 
      className="w-full bg-red-600 text-white py-3 rounded-lg font-medium hover:bg-red-700 transition"
      onClick={onClose}
    >
      Выбрать
    </button>
  );

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Способ оплаты"
      size="md"
      footer={footer}
    >
      <div className="p-4 space-y-3">
        {paymentOptions.map(option => (
          <PaymentOption
            key={option.id}
            option={option}
            isSelected={paymentMethod === option.id}
            onSelect={() => setPaymentMethod(option.id)}
          />
        ))}
        
        <AdditionalOption
          icon={<FiPlus className="mr-2" />}
          text="Привязать счёт СБП"
        />
        
        <AdditionalOption
          icon={<FiPlus className="mr-2" />}
          text="Привязать карту"
        />
      </div>
    </Modal>
  );
};

const PaymentOption = ({ option, isSelected, onSelect }) => (
  <div 
    className={`flex items-start p-3 border rounded-lg cursor-pointer transition-all ${
      isSelected ? 'border-red-500 bg-red-50' : 'border-gray-200 hover:border-red-300'
    }`}
    onClick={onSelect}
  >
    <div className="flex items-center h-5 mt-0.5">
      {isSelected ? (
        <FiCheckSquare className="text-red-600" />
      ) : (
        <FiSquare className="text-gray-400" />
      )}
    </div>
    <div className="ml-3">
      <p className="font-medium">{option.title}</p>
      {option.description && (
        <p className="text-sm text-gray-500">{option.description}</p>
      )}
      {option.details && (
        <p className="text-sm mt-1">{option.details}</p>
      )}
    </div>
  </div>
);

const AdditionalOption = ({ icon, text }) => (
  <div className="p-3 border border-dashed border-gray-300 rounded-lg flex items-center text-red-600 cursor-pointer hover:bg-gray-50 transition-colors">
    {icon}
    <span>{text}</span>
  </div>
);

export default PaymentMethodModal;