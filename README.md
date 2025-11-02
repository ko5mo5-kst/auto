# Mini App для Telegram-бота (посуточная аренда)

Полностью рабочий Mini App с календарем бронирования для Telegram-бота на платформе Salebot.

## Функционал

✅ **Календарь бронирования**
- Выбор дат заезда и выезда
- Визуальная индикация занятых и свободных дат
- Автоматическая проверка конфликтов бронирований

✅ **Интеграция с Telegram**
- Использование Telegram Web App SDK
- Автоматическая подстройка под тему Telegram
- Передача данных обратно в бота после бронирования

✅ **Панель управления**
- Редактирование стоимости квартир
- Изменение статуса (доступно/занято)
- Управление бронированиями

✅ **Интеграция с Salebot**
- Webhook для приема данных от Salebot
- API для обновления информации о квартирах

## Установка

### 1. Установка зависимостей

```bash
npm run install-all
```

### 2. Настройка окружения

Скопируйте файл `server/.env.example` в `server/.env` и укажите необходимые параметры:

```env
PORT=3001
SALEBOT_WEBHOOK_TOKEN=your_webhook_token_here
```

### 3. Запуск в режиме разработки

```bash
npm run dev
```

Это запустит:
- Backend на `http://localhost:3001`
- Frontend на `http://localhost:3000`

### 4. Сборка для продакшена

```bash
npm run build
```

Собранные файлы будут в папке `client/build`.

## Структура проекта

```
.
├── client/                 # React приложение (Frontend)
│   ├── src/
│   │   ├── components/    # Компоненты приложения
│   │   │   ├── ApartmentList.js      # Список квартир
│   │   │   ├── BookingCalendar.js    # Календарь бронирования
│   │   │   └── AdminPanel.js          # Панель управления
│   │   ├── App.js         # Главный компонент
│   │   └── index.js       # Точка входа
│   └── public/
├── server/                 # Node.js/Express API (Backend)
│   ├── index.js           # Основной файл сервера
│   ├── data.json          # База данных (создается автоматически)
│   └── package.json
└── package.json
```

## API Endpoints

### Квартиры
- `GET /api/apartments` - Получить все квартиры
- `GET /api/apartments/:id` - Получить конкретную квартиру
- `PUT /api/apartments/:id` - Обновить квартиру (цена, статус)

### Бронирования
- `GET /api/bookings` - Получить все бронирования
- `GET /api/apartments/:id/bookings` - Получить бронирования квартиры
- `POST /api/bookings` - Создать бронирование
- `PUT /api/bookings/:id/status` - Обновить статус бронирования
- `DELETE /api/bookings/:id` - Удалить бронирование

### Salebot Webhook
- `POST /api/webhook/salebot` - Webhook для приема данных от Salebot

### Админка
- `GET /api/admin/all` - Получить все данные (квартиры + бронирования)

## Интеграция с Telegram ботом

### Настройка Mini App в Telegram

1. Создайте бота через [@BotFather](https://t.me/BotFather)
2. Установите команду `/newapp` для создания Mini App
3. Укажите URL вашего приложения (например, `https://yourdomain.com`)

### Использование в Salebot

В Salebot настройте кнопку или команду, которая открывает Mini App:

```
URL: https://yourdomain.com?apartment=1
```

Параметры:
- `apartment=ID` - открыть календарь для конкретной квартиры
- `admin=true` - открыть панель управления

### Получение данных бронирования в Salebot

После создания бронирования Mini App отправляет данные через `Telegram.WebApp.sendData()`:

```json
{
  "id": 1234567890,
  "apartmentId": 1,
  "apartmentName": "Квартира 1",
  "checkIn": "2024-01-15",
  "checkOut": "2024-01-20",
  "guestName": "Иван Иванов",
  "guestPhone": "+79991234567",
  "guestTelegramId": 123456789,
  "totalPrice": 12500,
  "nights": 5
}
```

В Salebot обработайте эти данные через webhook или встроенные функции.

## Интеграция с Salebot через Webhook

### Настройка webhook в Salebot

1. В настройках Salebot укажите URL вашего webhook: `https://yourdomain.com/api/webhook/salebot`
2. Укажите токен для безопасности в `.env` файле

### Примеры использования webhook

**Обновление цены квартиры:**
```json
POST /api/webhook/salebot
{
  "type": "update_apartment",
  "data": {
    "apartmentId": 1,
    "price": 3000,
    "status": "available"
  }
}
```

**Создание бронирования:**
```json
POST /api/webhook/salebot
{
  "type": "booking_created",
  "data": {
    "apartmentId": 1,
    "checkIn": "2024-01-15",
    "checkOut": "2024-01-20",
    "guestInfo": {
      "name": "Иван Иванов",
      "phone": "+79991234567"
    }
  }
}
```

## Особенности

- 🎨 **Дизайн в стиле Telegram** - автоматическая подстройка под тему пользователя
- 📅 **Умный календарь** - автоматическая блокировка занятых дат
- 🔒 **Проверка конфликтов** - невозможно забронировать уже занятые даты
- 📱 **Адаптивный дизайн** - отлично работает на всех устройствах
- ⚡ **Быстрая работа** - оптимизированный код и эффективное кеширование

## Развертывание

### Рекомендуемые платформы

- **Frontend**: Vercel, Netlify, GitHub Pages
- **Backend**: Heroku, Railway, DigitalOcean, VPS

### Важные моменты

1. Убедитесь, что ваш домен доступен по HTTPS (обязательно для Telegram Mini Apps)
2. Настройте CORS для работы с Telegram
3. Обновите `REACT_APP_API_URL` в переменных окружения фронтенда

## Лицензия

ISC

