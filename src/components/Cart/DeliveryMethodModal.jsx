import React, { useState } from 'react';
import Modal from '../common/Modal';
import PickupMap from './PickupMap';
import CourierAddressForm from './CourierAddressForm';

const DeliveryMethodModal = ({ isOpen, onClose, deliveryMethod, setDeliveryMethod, deliveryAddress, setDeliveryAddress }) => {
  const [showAddPickup, setShowAddPickup] = useState(false);
  const [selectedPoint, setSelectedPoint] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [courierAddress, setCourierAddress] = useState('');
  const [apartment, setApartment] = useState('');
  const [entrance, setEntrance] = useState('');
  const [floor, setFloor] = useState('');
  const [intercom, setIntercom] = useState('');
  const [hasElevator, setHasElevator] = useState(false);

  const handleAddPickupPoint = () => {
    if (selectedPoint) {
      setDeliveryAddress(`${selectedPoint.name}, ${selectedPoint.address}`);
      setDeliveryMethod('pickup');
      setShowAddPickup(false);
      setSelectedPoint(null);
      setSearchQuery('');
    }
  };

  const handleCourierAddressSelect = () => {
    if (courierAddress.trim()) {
      let fullAddress = courierAddress;
      if (apartment) fullAddress += `, кв. ${apartment}`;
      if (entrance) fullAddress += `, подъезд ${entrance}`;
      if (floor) fullAddress += `, этаж ${floor}`;
      if (intercom) fullAddress += `, домофон ${intercom}`;
      
      setDeliveryAddress(fullAddress);
      setDeliveryMethod('courier');
    }
  };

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
      title="Способ доставки"
      size="xl"
      footer={footer}
    >
      <div className="p-4">
        <PickupMap
          showAddPickup={showAddPickup}
          setShowAddPickup={setShowAddPickup}
          selectedPoint={selectedPoint}
          setSelectedPoint={setSelectedPoint}
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          deliveryMethod={deliveryMethod}
          deliveryAddress={deliveryAddress}
          onAddPickupPoint={handleAddPickupPoint}
        />

        <div className="border-t pt-4">
          <h3 className="font-medium mb-3">Курьером</h3>
          <div 
            className={`p-3 border rounded-lg transition-colors ${
              deliveryMethod === 'courier' ? 'border-red-500 bg-red-50' : 'border-gray-200'
            }`}
            onClick={() => setDeliveryMethod('courier')}
          >
            <CourierAddressForm
              courierAddress={courierAddress}
              setCourierAddress={setCourierAddress}
              apartment={apartment}
              setApartment={setApartment}
              entrance={entrance}
              setEntrance={setEntrance}
              floor={floor}
              setFloor={setFloor}
              intercom={intercom}
              setIntercom={setIntercom}
              hasElevator={hasElevator}
              setHasElevator={setHasElevator}
              deliveryMethod={deliveryMethod}
              onSaveAddress={handleCourierAddressSelect}
            />
          </div>
        </div>
      </div>
    </Modal>
  );
};

export default DeliveryMethodModal;