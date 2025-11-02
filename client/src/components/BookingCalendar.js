import React, { useState, useEffect } from 'react';
import Calendar from 'react-calendar';
import { format, addDays, isAfter, isBefore, isSameDay, eachDayOfInterval } from 'date-fns';
import 'react-calendar/dist/Calendar.css';
import './BookingCalendar.css';

const BookingCalendar = ({ apartment, telegramUser, onBookingComplete, onBack, apiUrl }) => {
  const [checkIn, setCheckIn] = useState(null);
  const [checkOut, setCheckOut] = useState(null);
  const [blockedDates, setBlockedDates] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [guestName, setGuestName] = useState('');
  const [guestPhone, setGuestPhone] = useState('');
  const [showConfirmation, setShowConfirmation] = useState(false);

  useEffect(() => {
    loadBlockedDates();
    if (telegramUser) {
      setGuestName(telegramUser.first_name + (telegramUser.last_name ? ' ' + telegramUser.last_name : ''));
    }
  }, [apartment.id]);

  const loadBlockedDates = async () => {
    try {
      const response = await fetch(`${apiUrl}/apartments/${apartment.id}/bookings`);
      const bookings = await response.json();
      
      const blocked = [];
      bookings.forEach(booking => {
        if (booking.status !== 'cancelled') {
          const start = new Date(booking.checkIn);
          const end = new Date(booking.checkOut);
          const dates = eachDayOfInterval({ start, end });
          dates.forEach(date => blocked.push(date));
        }
      });
      
      setBlockedDates(blocked);
    } catch (error) {
      console.error('Ошибка загрузки заблокированных дат:', error);
    }
  };

  const tileDisabled = ({ date, view }) => {
    if (view === 'month') {
      // Блокируем прошедшие даты
      if (isBefore(date, new Date()) && !isSameDay(date, new Date())) {
        return true;
      }
      
      // Блокируем занятые даты
      return blockedDates.some(blockedDate => isSameDay(date, blockedDate));
    }
    return false;
  };

  const handleDateChange = (date) => {
    setError('');
    
    if (!checkIn || (checkIn && checkOut)) {
      // Начинаем новое бронирование
      setCheckIn(date);
      setCheckOut(null);
    } else if (checkIn && !checkOut) {
      // Выбираем дату выезда
      if (isAfter(date, checkIn) || isSameDay(date, checkIn)) {
        // Проверяем, нет ли заблокированных дат в диапазоне
        const dates = eachDayOfInterval({ start: checkIn, end: date });
        const hasBlocked = dates.some(d => blockedDates.some(bd => isSameDay(d, bd)));
        
        if (hasBlocked && !isSameDay(date, checkIn)) {
          setError('В выбранном периоде есть занятые даты');
          setCheckOut(null);
          return;
        }
        
        setCheckOut(date);
      } else {
        setError('Дата выезда должна быть позже даты заезда');
      }
    }
  };

  const calculateNights = () => {
    if (checkIn && checkOut) {
      const diffTime = Math.abs(checkOut - checkIn);
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      return diffDays || 1;
    }
    return 0;
  };

  const calculateTotal = () => {
    const nights = calculateNights();
    return apartment.price * nights;
  };

  const handleConfirm = async () => {
    if (!checkIn || !checkOut) {
      setError('Пожалуйста, выберите даты заезда и выезда');
      return;
    }

    if (!guestName.trim()) {
      setError('Пожалуйста, укажите ваше имя');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const bookingData = {
        apartmentId: apartment.id,
        checkIn: format(checkIn, 'yyyy-MM-dd'),
        checkOut: format(checkOut, 'yyyy-MM-dd'),
        guestName: guestName.trim(),
        guestPhone: guestPhone.trim(),
        guestTelegramId: telegramUser?.id || ''
      };

      const response = await fetch(`${apiUrl}/bookings`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(bookingData),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Ошибка создания бронирования');
      }

      const booking = await response.json();
      
      // Показываем подтверждение
      setShowConfirmation(true);
      
      // Отправляем данные обратно в бота через 1 секунду
      setTimeout(() => {
        onBookingComplete({
          ...booking,
          apartment: apartment.name,
          totalPrice: calculateTotal(),
          nights: calculateNights()
        });
      }, 1000);
      
    } catch (error) {
      setError(error.message);
      setLoading(false);
    }
  };

  const resetDates = () => {
    setCheckIn(null);
    setCheckOut(null);
    setError('');
  };

  return (
    <div className="booking-calendar">
      <div className="booking-header">
        <button className="btn-back" onClick={onBack}>← Назад</button>
        <h1>{apartment.name}</h1>
      </div>

      {showConfirmation ? (
        <div className="confirmation-screen">
          <div className="confirmation-icon">✓</div>
          <h2>Бронирование создано!</h2>
          <p>Ваша заявка отправлена и будет обработана в ближайшее время.</p>
        </div>
      ) : (
        <>
          <div className="booking-info-card">
            <div className="price-info">
              <span className="price-label">Цена за сутки:</span>
              <span className="price-value">{apartment.price.toLocaleString('ru-RU')} ₽</span>
            </div>
          </div>

          <div className="calendar-container">
            <h2>Выберите даты проживания</h2>
            <Calendar
              onChange={handleDateChange}
              value={checkIn && checkOut ? [checkIn, checkOut] : checkIn}
              selectRange={!checkOut}
              tileDisabled={tileDisabled}
              minDate={new Date()}
              showNeighboringMonth={false}
              className="booking-calendar-component"
            />
          </div>

          {error && <div className="error-message">{error}</div>}

          {(checkIn || checkOut) && (
            <div className="selected-dates">
              <div className="date-selection">
                <div className="date-item">
                  <span className="date-label">Заезд:</span>
                  <span className="date-value">
                    {checkIn ? format(checkIn, 'd MMMM yyyy') : 'Не выбрано'}
                  </span>
                </div>
                <div className="date-item">
                  <span className="date-label">Выезд:</span>
                  <span className="date-value">
                    {checkOut ? format(checkOut, 'd MMMM yyyy') : 'Не выбрано'}
                  </span>
                </div>
              </div>
              {checkIn && checkOut && (
                <>
                  <div className="nights-info">
                    Ночей: <strong>{calculateNights()}</strong>
                  </div>
                  <button className="btn-reset" onClick={resetDates}>Изменить даты</button>
                </>
              )}
            </div>
          )}

          {checkIn && checkOut && (
            <div className="guest-info">
              <h3>Контактная информация</h3>
              <input
                type="text"
                className="input"
                placeholder="Ваше имя"
                value={guestName}
                onChange={(e) => setGuestName(e.target.value)}
              />
              <input
                type="tel"
                className="input"
                placeholder="Телефон (необязательно)"
                value={guestPhone}
                onChange={(e) => setGuestPhone(e.target.value)}
              />
            </div>
          )}

          {checkIn && checkOut && (
            <div className="booking-summary">
              <div className="summary-row">
                <span>{apartment.price.toLocaleString('ru-RU')} ₽ × {calculateNights()} {calculateNights() === 1 ? 'ночь' : 'ночей'}</span>
              </div>
              <div className="summary-total">
                <span>Итого:</span>
                <span className="total-price">{calculateTotal().toLocaleString('ru-RU')} ₽</span>
              </div>
            </div>
          )}

          <div className="booking-actions">
            {checkIn && checkOut && (
              <button 
                className="btn-primary btn-booking" 
                onClick={handleConfirm}
                disabled={loading}
              >
                {loading ? 'Отправка...' : 'Подтвердить бронирование'}
              </button>
            )}
          </div>
        </>
      )}
    </div>
  );
};

export default BookingCalendar;

