# Интеграция с Salebot

## Настройка Mini App в Telegram

1. Откройте [@BotFather](https://t.me/BotFather)
2. Используйте команду `/newapp` для создания Mini App
3. Укажите URL вашего развернутого приложения (обязательно HTTPS)
4. Сохраните полученный токен

## Настройка в Salebot

### 1. Добавление кнопки для открытия Mini App

В конструкторе Salebot добавьте кнопку с типом "Открыть веб-страницу" или используйте команду:

```
URL: https://yourdomain.com
```

### 2. Открытие календаря для конкретной квартиры

Если у вас есть ID квартиры в Salebot, передайте его через URL:

```
URL: https://yourdomain.com?apartment=1
```

Пример кода в Salebot:
```javascript
// Получение ID квартиры из переменной
const apartmentId = {{apartment_id}};
const miniAppUrl = `https://yourdomain.com?apartment=${apartmentId}`;

// Отправка кнопки с Mini App
sendButton('Забронировать', miniAppUrl);
```

### 3. Открытие панели управления

Для администраторов можно открыть панель управления:

```
URL: https://yourdomain.com?admin=true
```

## Получение данных бронирования в Salebot

После создания бронирования Mini App отправляет данные обратно в бота через `Telegram.WebApp.sendData()`.

### Обработка данных в Salebot

В Salebot настройте обработчик для получения данных:

```javascript
// Обработка данных от Mini App
onReceiveData((data) => {
  try {
    const booking = JSON.parse(data);
    
    // Данные бронирования:
    // booking.id - ID бронирования
    // booking.apartmentId - ID квартиры
    // booking.apartmentName - Название квартиры
    // booking.checkIn - Дата заезда (YYYY-MM-DD)
    // booking.checkOut - Дата выезда (YYYY-MM-DD)
    // booking.guestName - Имя гостя
    // booking.guestPhone - Телефон гостя
    // booking.guestTelegramId - ID пользователя Telegram
    // booking.totalPrice - Общая стоимость
    // booking.nights - Количество ночей
    
    // Создание заявки
    createOrder({
      apartment: booking.apartmentName,
      checkIn: booking.checkIn,
      checkOut: booking.checkOut,
      guest: booking.guestName,
      phone: booking.guestPhone,
      price: booking.totalPrice,
      nights: booking.nights
    });
    
    sendMessage(`✅ Ваше бронирование создано!\n\nКвартира: ${booking.apartmentName}\nДаты: ${booking.checkIn} - ${booking.checkOut}\nСтоимость: ${booking.totalPrice} ₽`);
    
  } catch (error) {
    sendMessage('Ошибка обработки данных бронирования');
  }
});
```

## Использование Webhook для синхронизации

### Настройка Webhook в Salebot

1. В настройках вашего бота в Salebot найдите раздел "Webhooks"
2. Укажите URL: `https://yourdomain.com/api/webhook/salebot`
3. Укажите метод: POST
4. Укажите токен (из `.env` файла) для безопасности

### Примеры использования Webhook

#### Обновление цены квартиры из Salebot

```javascript
// В Salebot при обновлении цены
const apartmentId = 1;
const newPrice = 3500;

fetch('https://yourdomain.com/api/webhook/salebot', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': 'Bearer YOUR_WEBHOOK_TOKEN'
  },
  body: JSON.stringify({
    type: 'update_apartment',
    data: {
      apartmentId: apartmentId,
      price: newPrice,
      status: 'available'
    }
  })
});
```

#### Создание бронирования из Salebot

```javascript
// При создании бронирования в Salebot
fetch('https://yourdomain.com/api/webhook/salebot', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': 'Bearer YOUR_WEBHOOK_TOKEN'
  },
  body: JSON.stringify({
    type: 'booking_created',
    data: {
      apartmentId: 1,
      checkIn: '2024-01-15',
      checkOut: '2024-01-20',
      guestInfo: {
        name: 'Иван Иванов',
        phone: '+79991234567'
      }
    }
  })
});
```

## Прямое использование API

Вы также можете напрямую обращаться к API для управления данными:

### Получение списка квартир

```javascript
const apartments = await fetch('https://yourdomain.com/api/apartments')
  .then(res => res.json());
```

### Получение бронирований квартиры

```javascript
const bookings = await fetch('https://yourdomain.com/api/apartments/1/bookings')
  .then(res => res.json());
```

### Обновление статуса квартиры

```javascript
await fetch('https://yourdomain.com/api/apartments/1', {
  method: 'PUT',
  headers: {
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    price: 3500,
    status: 'occupied'
  })
});
```

## Безопасность

1. **Токен Webhook**: Обязательно используйте токен для защиты webhook endpoints
2. **HTTPS**: Mini App работает только по HTTPS
3. **Валидация данных**: Всегда проверяйте входящие данные перед обработкой

## Пример полного сценария

### В Salebot:

1. Пользователь выбирает квартиру в боте
2. Бот отправляет кнопку с Mini App: `https://yourdomain.com?apartment=1`
3. Пользователь открывает Mini App и выбирает даты
4. После подтверждения Mini App отправляет данные обратно
5. Salebot получает данные и создает заявку
6. Администратор подтверждает бронирование через панель управления или Salebot
7. При необходимости статус обновляется через API или webhook

