import React, { useState, useEffect } from 'react';
import './App.css';
import ApartmentList from './components/ApartmentList';
import BookingCalendar from './components/BookingCalendar';
import AdminPanel from './components/AdminPanel';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:3001/api';

function App() {
  const [apartments, setApartments] = useState([]);
  const [selectedApartment, setSelectedApartment] = useState(null);
  const [view, setView] = useState('list'); // 'list', 'booking', 'admin'
  const [telegramUser, setTelegramUser] = useState(null);

  useEffect(() => {
    // Инициализация Telegram Web App
    if (window.Telegram?.WebApp) {
      const tg = window.Telegram.WebApp;
      tg.ready();
      tg.expand();
      
      // Получаем данные пользователя
      if (tg.initDataUnsafe?.user) {
        setTelegramUser(tg.initDataUnsafe.user);
      }
      
      // Применяем тему Telegram
      document.documentElement.style.setProperty('--tg-theme-bg-color', tg.themeParams.bg_color || '#ffffff');
      document.documentElement.style.setProperty('--tg-theme-text-color', tg.themeParams.text_color || '#000000');
      document.documentElement.style.setProperty('--tg-theme-hint-color', tg.themeParams.hint_color || '#999999');
      document.documentElement.style.setProperty('--tg-theme-link-color', tg.themeParams.link_color || '#3390ec');
      document.documentElement.style.setProperty('--tg-theme-button-color', tg.themeParams.button_color || '#3390ec');
      document.documentElement.style.setProperty('--tg-theme-button-text-color', tg.themeParams.button_text_color || '#ffffff');
    }

    loadApartments();
  }, []);

  const loadApartments = async () => {
    try {
      const response = await fetch(`${API_URL}/apartments`);
      const data = await response.json();
      setApartments(data);
      
      // Если была выбрана квартира, обновляем её данные
      if (selectedApartment) {
        const apt = data.find(a => a.id === selectedApartment.id);
        if (apt) setSelectedApartment(apt);
      }
    } catch (error) {
      console.error('Ошибка загрузки квартир:', error);
    }
  };

  const handleApartmentSelect = (apartment) => {
    setSelectedApartment(apartment);
    setView('booking');
  };

  const handleBookingComplete = (bookingData) => {
    // Отправляем данные обратно в бота
    if (window.Telegram?.WebApp) {
      window.Telegram.WebApp.sendData(JSON.stringify(bookingData));
      window.Telegram.WebApp.close();
    }
  };

  const handleBackToList = () => {
    setView('list');
    setSelectedApartment(null);
  };

  return (
    <div className="App">
      {view === 'admin' && (
        <AdminPanel 
          apartments={apartments}
          onUpdate={loadApartments}
          onBack={() => {
            setView('list');
          }}
        />
      )}
      
      {view === 'list' && (
        <ApartmentList
          apartments={apartments}
          onSelect={handleApartmentSelect}
          onAdminClick={() => {
            setView('admin');
          }}
        />
      )}
      
      {view === 'booking' && selectedApartment && (
        <BookingCalendar
          apartment={selectedApartment}
          telegramUser={telegramUser}
          onBookingComplete={handleBookingComplete}
          onBack={handleBackToList}
          apiUrl={API_URL}
        />
      )}
    </div>
  );
}

export default App;

