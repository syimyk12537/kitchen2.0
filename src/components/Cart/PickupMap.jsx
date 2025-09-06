import React, { useState, useEffect } from 'react';
import { FiPlus, FiCheck, FiSearch } from 'react-icons/fi';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

const pickupPoints = [
  { id: 1, name: 'ЦУМ Бишкек', address: 'Бишкек, пр. Чуй, 155', lat: 42.8746, lng: 74.5998, hours: '10:00-22:00' },
  
];

const PickupMap = ({
  showAddPickup,
  setShowAddPickup,
  selectedPoint,
  setSelectedPoint,
  searchQuery,
  setSearchQuery,
  deliveryMethod,
  deliveryAddress,
  onAddPickupPoint
}) => {
  const [mapCenter, setMapCenter] = useState([42.8746, 74.5998]);
  const [filteredPoints, setFilteredPoints] = useState(pickupPoints);

  useEffect(() => {
    if (searchQuery) {
      const filtered = pickupPoints.filter(point => 
        point.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        point.address.toLowerCase().includes(searchQuery.toLowerCase())
      );
      setFilteredPoints(filtered);
      
      if (filtered.length > 0) {
        setMapCenter([filtered[0].lat, filtered[0].lng]);
      }
    } else {
      setFilteredPoints(pickupPoints);
    }
  }, [searchQuery]);

  const handleMapClick = (point) => {
    setSelectedPoint(point);
  };

  const LocationMarker = ({ point }) => {
    return (
      <Marker position={[point.lat, point.lng]}>
        <Popup>
          <div className="max-w-xs">
            <h3 className="font-medium text-base">{point.name}</h3>
            <p className="text-sm mt-1">{point.address}</p>
            <p className="text-xs text-gray-500 mt-1">Часы работы: {point.hours}</p>
            <button 
              className="mt-2 px-3 py-1 bg-red-600 text-white text-sm rounded hover:bg-red-700 transition-colors"
              onClick={() => handleMapClick(point)}
            >
              Выбрать этот пункт
            </button>
          </div>
        </Popup>
      </Marker>
    );
  };

  return (
    <div className="mb-6">
      <h3 className="font-medium mb-3">Пункт выдачи</h3>
      
      {!showAddPickup ? (
        <>
          <div 
            className={`p-3 border rounded-lg mb-3 cursor-pointer transition-colors ${
              deliveryMethod === 'pickup' ? 'border-red-500 bg-red-50' : 'border-gray-200 hover:border-gray-300'
            }`}
            onClick={() => setDeliveryMethod('pickup')}
          >
            <div className="flex justify-between items-start">
              <div>
                <p className="font-medium">{deliveryAddress}</p>
                <p className="text-sm text-gray-500">Ежедневно: 10:00–22:00</p>
              </div>
              {deliveryMethod === 'pickup' && (
                <FiCheck className="text-red-600" />
              )}
            </div>
          </div>
          
          <button 
            className="flex items-center text-red-600 text-sm hover:text-red-800 transition-colors"
            onClick={() => setShowAddPickup(true)}
          >
            <FiPlus className="mr-1" /> Выбрать пункт выдачи на карте
          </button>
        </>
      ) : (
        <div className="mt-3">
          <div className="mb-4">
            <div className="flex items-center border rounded-lg p-3 mb-2 transition-colors focus-within:border-red-500">
              <FiSearch className="mr-2 text-gray-500" />
              <input
                type="text"
                placeholder="Поиск пунктов выдачи..."
                className="flex-1 outline-none"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            
            {selectedPoint && (
              <div className="bg-gray-50 p-3 rounded-lg mt-2 border border-green-500">
                <p className="font-medium text-green-700">Выбранный пункт:</p>
                <p className="font-medium">{selectedPoint.name}</p>
                <p>{selectedPoint.address}</p>
                <p className="text-sm text-gray-500">Часы работы: {selectedPoint.hours}</p>
              </div>
            )}
          </div>
          
          <div className="h-96 mb-4 rounded-lg overflow-hidden border">
            <MapContainer
              center={mapCenter}
              zoom={12}
              style={{ height: '100%', width: '100%' }}
            >
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
              {filteredPoints.map(point => (
                <LocationMarker key={point.id} point={point} />
              ))}
            </MapContainer>
          </div>
          
          <div className="flex justify-end space-x-2">
            <button 
              className="px-4 py-2 text-sm border rounded-lg hover:bg-gray-50 transition-colors"
              onClick={() => {
                setShowAddPickup(false);
                setSelectedPoint(null);
                setSearchQuery('');
              }}
            >
              Отмена
            </button>
            <button 
              className="px-4 py-2 text-sm bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50"
              onClick={onAddPickupPoint}
              disabled={!selectedPoint}
            >
              Выбрать
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default PickupMap;