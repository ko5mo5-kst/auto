const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const fs = require('fs').promises;
const path = require('path');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, '../client/build')));

// Путь к файлу данных
const DATA_FILE = path.join(__dirname, 'data.json');

// Инициализация данных, если файл не существует
async function initData() {
  try {
    await fs.access(DATA_FILE);
  } catch {
    const initialData = {
      apartments: [
        {
          id: 1,
          name: 'Квартира 1',
          description: 'Уютная однокомнатная квартира в центре города',
          price: 2500,
          status: 'available',
          images: []
        },
        {
          id: 2,
          name: 'Квартира 2',
          description: 'Просторная двухкомнатная квартира с видом на город',
          price: 3500,
          status: 'available',
          images: []
        },
        {
          id: 3,
          name: 'Квартира 3',
          description: 'Комфортабельная однокомнатная квартира',
          price: 2800,
          status: 'available',
          images: []
        },
        {
          id: 4,
          name: 'Квартира 4',
          description: 'Современная двухкомнатная квартира',
          price: 4000,
          status: 'available',
          images: []
        },
        {
          id: 5,
          name: 'Квартира 5',
          description: 'Уютная студия в тихом районе',
          price: 2000,
          status: 'available',
          images: []
        },
        {
          id: 6,
          name: 'Квартира 6',
          description: 'Просторная трехкомнатная квартира',
          price: 5000,
          status: 'available',
          images: []
        }
      ],
      bookings: []
    };
    await fs.writeFile(DATA_FILE, JSON.stringify(initialData, null, 2));
  }
}

// Загрузка данных
async function loadData() {
  const data = await fs.readFile(DATA_FILE, 'utf-8');
  return JSON.parse(data);
}

// Сохранение данных
async function saveData(data) {
  await fs.writeFile(DATA_FILE, JSON.stringify(data, null, 2));
}

// API Routes

// Получить все квартиры
app.get('/api/apartments', async (req, res) => {
  try {
    const data = await loadData();
    res.json(data.apartments);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Получить конкретную квартиру
app.get('/api/apartments/:id', async (req, res) => {
  try {
    const data = await loadData();
    const apartment = data.apartments.find(a => a.id === parseInt(req.params.id));
    if (!apartment) {
      return res.status(404).json({ error: 'Квартира не найдена' });
    }
    res.json(apartment);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Обновить квартиру (цена, статус)
app.put('/api/apartments/:id', async (req, res) => {
  try {
    const data = await loadData();
    const index = data.apartments.findIndex(a => a.id === parseInt(req.params.id));
    if (index === -1) {
      return res.status(404).json({ error: 'Квартира не найдена' });
    }
    
    if (req.body.price !== undefined) data.apartments[index].price = req.body.price;
    if (req.body.status !== undefined) data.apartments[index].status = req.body.status;
    if (req.body.name !== undefined) data.apartments[index].name = req.body.name;
    if (req.body.description !== undefined) data.apartments[index].description = req.body.description;
    
    await saveData(data);
    res.json(data.apartments[index]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Получить бронирования для квартиры
app.get('/api/apartments/:id/bookings', async (req, res) => {
  try {
    const data = await loadData();
    const bookings = data.bookings.filter(
      b => b.apartmentId === parseInt(req.params.id)
    );
    res.json(bookings);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Получить все бронирования
app.get('/api/bookings', async (req, res) => {
  try {
    const data = await loadData();
    res.json(data.bookings);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Создать бронирование
app.post('/api/bookings', async (req, res) => {
  try {
    const { apartmentId, checkIn, checkOut, guestName, guestPhone, guestTelegramId } = req.body;
    
    if (!apartmentId || !checkIn || !checkOut) {
      return res.status(400).json({ error: 'Необходимо указать ID квартиры, даты заезда и выезда' });
    }
    
    const data = await loadData();
    const apartment = data.apartments.find(a => a.id === parseInt(apartmentId));
    if (!apartment) {
      return res.status(404).json({ error: 'Квартира не найдена' });
    }
    
    // Проверка на пересечение дат
    const checkInDate = new Date(checkIn);
    const checkOutDate = new Date(checkOut);
    
    if (checkInDate >= checkOutDate) {
      return res.status(400).json({ error: 'Дата выезда должна быть позже даты заезда' });
    }
    
    const conflictingBookings = data.bookings.filter(b => {
      if (b.apartmentId !== parseInt(apartmentId)) return false;
      const bCheckIn = new Date(b.checkIn);
      const bCheckOut = new Date(b.checkOut);
      return (checkInDate < bCheckOut && checkOutDate > bCheckIn);
    });
    
    if (conflictingBookings.length > 0) {
      return res.status(400).json({ error: 'Выбранные даты уже заняты' });
    }
    
    const booking = {
      id: Date.now(),
      apartmentId: parseInt(apartmentId),
      apartmentName: apartment.name,
      checkIn,
      checkOut,
      guestName: guestName || '',
      guestPhone: guestPhone || '',
      guestTelegramId: guestTelegramId || '',
      status: 'pending',
      createdAt: new Date().toISOString()
    };
    
    data.bookings.push(booking);
    await saveData(data);
    
    res.status(201).json(booking);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Webhook для Salebot
app.post('/api/webhook/salebot', async (req, res) => {
  try {
    const { type, data } = req.body;
    
    // Обработка различных типов запросов от Salebot
    if (type === 'booking_created') {
      // Создание бронирования из Salebot
      const { apartmentId, checkIn, checkOut, guestInfo } = data;
      // Логика аналогична POST /api/bookings
    } else if (type === 'update_apartment') {
      // Обновление квартиры из Salebot
      const { apartmentId, price, status } = data;
      const dbData = await loadData();
      const index = dbData.apartments.findIndex(a => a.id === parseInt(apartmentId));
      if (index !== -1) {
        if (price !== undefined) dbData.apartments[index].price = price;
        if (status !== undefined) dbData.apartments[index].status = status;
        await saveData(dbData);
      }
    }
    
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Панель управления - получить все данные
app.get('/api/admin/all', async (req, res) => {
  try {
    const data = await loadData();
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Удалить бронирование
app.delete('/api/bookings/:id', async (req, res) => {
  try {
    const data = await loadData();
    const index = data.bookings.findIndex(b => b.id === parseInt(req.params.id));
    if (index === -1) {
      return res.status(404).json({ error: 'Бронирование не найдено' });
    }
    data.bookings.splice(index, 1);
    await saveData(data);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Обновить статус бронирования
app.put('/api/bookings/:id/status', async (req, res) => {
  try {
    const { status } = req.body;
    const data = await loadData();
    const index = data.bookings.findIndex(b => b.id === parseInt(req.params.id));
    if (index === -1) {
      return res.status(404).json({ error: 'Бронирование не найдено' });
    }
    data.bookings[index].status = status;
    await saveData(data);
    res.json(data.bookings[index]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Запуск сервера
initData().then(() => {
  app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
  });
}).catch(console.error);

