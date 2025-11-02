import React, { useState } from 'react';
import './AdminPanel.css';

const AdminPanel = ({ apartments, onUpdate, onBack, apiUrl = process.env.REACT_APP_API_URL || 'http://localhost:3001/api' }) => {
  const [editingApartment, setEditingApartment] = useState(null);
  const [formData, setFormData] = useState({});
  const [bookings, setBookings] = useState([]);
  const [showBookings, setShowBookings] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleEdit = (apartment) => {
    setEditingApartment(apartment.id);
    setFormData({
      price: apartment.price,
      status: apartment.status,
      name: apartment.name,
      description: apartment.description
    });
  };

  const handleSave = async (apartmentId) => {
    setLoading(true);
    try {
      const response = await fetch(`${apiUrl}/apartments/${apartmentId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        throw new Error('Ошибка обновления квартиры');
      }

      setEditingApartment(null);
      onUpdate();
    } catch (error) {
      alert(error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    setEditingApartment(null);
    setFormData({});
  };

  const loadBookings = async () => {
    try {
      const response = await fetch(`${apiUrl}/bookings`);
      const data = await response.json();
      setBookings(data);
      setShowBookings(true);
    } catch (error) {
      console.error('Ошибка загрузки бронирований:', error);
    }
  };

  const handleBookingStatusChange = async (bookingId, newStatus) => {
    try {
      const response = await fetch(`${apiUrl}/bookings/${bookingId}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ status: newStatus }),
      });

      if (!response.ok) {
        throw new Error('Ошибка обновления статуса');
      }

      loadBookings();
      onUpdate();
    } catch (error) {
      alert(error.message);
    }
  };

  const handleDeleteBooking = async (bookingId) => {
    if (!window.confirm('Вы уверены, что хотите удалить это бронирование?')) {
      return;
    }

    try {
      const response = await fetch(`${apiUrl}/bookings/${bookingId}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        throw new Error('Ошибка удаления бронирования');
      }

      loadBookings();
      onUpdate();
    } catch (error) {
      alert(error.message);
    }
  };

  return (
    <div className="admin-panel">
      <div className="admin-header">
        <button className="btn-back" onClick={onBack}>← Назад</button>
        <h1>Панель управления</h1>
      </div>

      <div className="admin-tabs">
        <button 
          className={!showBookings ? 'tab-active' : ''} 
          onClick={() => setShowBookings(false)}
        >
          Квартиры
        </button>
        <button 
          className={showBookings ? 'tab-active' : ''} 
          onClick={loadBookings}
        >
          Бронирования
        </button>
      </div>

      {!showBookings ? (
        <div className="admin-apartments">
          {apartments.map(apartment => (
            <div key={apartment.id} className="admin-apartment-card">
              {editingApartment === apartment.id ? (
                <div className="edit-form">
                  <input
                    type="text"
                    className="input"
                    placeholder="Название"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  />
                  <textarea
                    className="input textarea"
                    placeholder="Описание"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  />
                  <input
                    type="number"
                    className="input"
                    placeholder="Цена за сутки"
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: parseInt(e.target.value) || 0 })}
                  />
                  <select
                    className="input"
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                  >
                    <option value="available">Доступно</option>
                    <option value="occupied">Занято</option>
                  </select>
                  <div className="edit-actions">
                    <button 
                      className="btn-primary btn-save" 
                      onClick={() => handleSave(apartment.id)}
                      disabled={loading}
                    >
                      Сохранить
                    </button>
                    <button className="btn-secondary" onClick={handleCancel}>
                      Отмена
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <div className="apartment-header">
                    <h2>{apartment.name}</h2>
                    <span className={`status-badge ${apartment.status}`}>
                      {apartment.status === 'available' ? 'Доступно' : 'Занято'}
                    </span>
                  </div>
                  <p className="apartment-description">{apartment.description}</p>
                  <div className="apartment-price">
                    {apartment.price.toLocaleString('ru-RU')} ₽/сутки
                  </div>
                  <button className="btn-edit" onClick={() => handleEdit(apartment)}>
                    Редактировать
                  </button>
                </>
              )}
            </div>
          ))}
        </div>
      ) : (
        <div className="admin-bookings">
          {bookings.length === 0 ? (
            <p className="no-bookings">Нет бронирований</p>
          ) : (
            bookings.map(booking => {
              const apartment = apartments.find(a => a.id === booking.apartmentId);
              return (
                <div key={booking.id} className="booking-card">
                  <div className="booking-info">
                    <h3>{booking.apartmentName || apartment?.name || 'Квартира #' + booking.apartmentId}</h3>
                    <p><strong>Гость:</strong> {booking.guestName || 'Не указано'}</p>
                    <p><strong>Телефон:</strong> {booking.guestPhone || 'Не указано'}</p>
                    <p><strong>Заезд:</strong> {new Date(booking.checkIn).toLocaleDateString('ru-RU')}</p>
                    <p><strong>Выезд:</strong> {new Date(booking.checkOut).toLocaleDateString('ru-RU')}</p>
                    <p><strong>Статус:</strong> 
                      <select
                        className="status-select"
                        value={booking.status}
                        onChange={(e) => handleBookingStatusChange(booking.id, e.target.value)}
                      >
                        <option value="pending">Ожидает подтверждения</option>
                        <option value="confirmed">Подтверждено</option>
                        <option value="cancelled">Отменено</option>
                      </select>
                    </p>
                  </div>
                  <button 
                    className="btn-delete"
                    onClick={() => handleDeleteBooking(booking.id)}
                  >
                    Удалить
                  </button>
                </div>
              );
            })
          )}
        </div>
      )}
    </div>
  );
};

export default AdminPanel;

