import React from 'react';
import './ApartmentList.css';

const ApartmentList = ({ apartments, onSelect, onAdminClick }) => {
  const availableCount = apartments.filter(a => a.status === 'available').length;

  return (
    <div className="apartment-list">
      <div className="apartment-list-header">
        <h1>Выберите квартиру</h1>
        <p className="subtitle">Доступно: {availableCount} из {apartments.length}</p>
      </div>

      <div className="apartments-grid">
        {apartments.map(apartment => (
          <div
            key={apartment.id}
            className={`apartment-card ${apartment.status === 'occupied' ? 'occupied' : ''}`}
            onClick={() => apartment.status === 'available' && onSelect(apartment)}
          >
            <div className="apartment-status">
              <span className={`status-badge ${apartment.status}`}>
                {apartment.status === 'available' ? 'Доступно' : 'Занято'}
              </span>
            </div>
            
            <h2>{apartment.name}</h2>
            <p className="apartment-description">{apartment.description}</p>
            
            <div className="apartment-price">
              <span className="price-label">от</span>
              <span className="price-value">{apartment.price.toLocaleString('ru-RU')}</span>
              <span className="price-currency">₽/сутки</span>
            </div>

            {apartment.status === 'available' && (
              <button className="btn-select">Выбрать</button>
            )}
          </div>
        ))}
      </div>

      <div className="admin-button-container">
        <button className="btn-admin" onClick={onAdminClick}>
          Панель управления
        </button>
      </div>
    </div>
  );
};

export default ApartmentList;

