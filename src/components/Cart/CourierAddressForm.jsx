import React from 'react';
import { FiMapPin } from 'react-icons/fi';

const CourierAddressForm = ({
  courierAddress,
  setCourierAddress,
  apartment,
  setApartment,
  entrance,
  setEntrance,
  floor,
  setFloor,
  intercom,
  setIntercom,
  hasElevator,
  setHasElevator,
  deliveryMethod,
  onSaveAddress
}) => {
  return (
    <>
      <div className="flex items-center mb-2">
        <FiMapPin className="mr-2 text-gray-500" />
        <input
          type="text"
          placeholder="Введите адрес доставки"
          className="flex-1 outline-none bg-transparent p-1"
          value={courierAddress}
          onChange={(e) => setCourierAddress(e.target.value)}
        />
      </div>
      
      {deliveryMethod === 'courier' && (
        <div className="mt-3 space-y-3">
          <p className="text-sm text-gray-500">Стоимость доставки будет рассчитана после указания адреса</p>
          
          <div className="grid grid-cols-2 gap-3">
            <AddressField
              label="Номер квартиры/офиса"
              placeholder="Номер"
              value={apartment}
              onChange={setApartment}
            />
            <AddressField
              label="Подъезд"
              placeholder="Подъезд"
              value={entrance}
              onChange={setEntrance}
            />
          </div>
          
          <div className="grid grid-cols-2 gap-3">
            <AddressField
              label="Этаж"
              placeholder="Этаж"
              value={floor}
              onChange={setFloor}
            />
            <AddressField
              label="Домофон"
              placeholder="Домофон"
              value={intercom}
              onChange={setIntercom}
            />
          </div>
          
          <div className="flex items-center">
            <input 
              type="checkbox" 
              id="elevator" 
              className="mr-2 h-4 w-4 text-red-600 focus:ring-red-500"
              checked={hasElevator}
              onChange={(e) => setHasElevator(e.target.checked)}
            />
            <label htmlFor="elevator" className="text-sm">Есть лифт</label>
          </div>
          
          <button 
            className="mt-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50"
            onClick={onSaveAddress}
            disabled={!courierAddress.trim()}
          >
            Сохранить адрес
          </button>
        </div>
      )}
    </>
  );
};

const AddressField = ({ label, placeholder, value, onChange }) => (
  <div>
    <label className="block text-sm text-gray-600 mb-1">{label}</label>
    <input
      type="text"
      placeholder={placeholder}
      className="w-full p-2 border rounded-md"
      value={value}
      onChange={(e) => onChange(e.target.value)}
    />
  </div>
);

export default CourierAddressForm;