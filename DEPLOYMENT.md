# Инструкции по развертыванию

## Требования

- Node.js 16+ и npm
- Хостинг с поддержкой HTTPS (обязательно для Telegram Mini Apps)
- Домен или поддомен

## Варианты развертывания

### Вариант 1: Vercel (Frontend) + Railway/Render (Backend)

#### Frontend на Vercel:

1. Зарегистрируйтесь на [Vercel](https://vercel.com)
2. Подключите репозиторий GitHub
3. В настройках проекта добавьте переменную окружения:
   ```
   REACT_APP_API_URL=https://your-backend-url.com/api
   ```
4. Соберите и задеплойте

#### Backend на Railway или Render:

1. Зарегистрируйтесь на [Railway](https://railway.app) или [Render](https://render.com)
2. Подключите репозиторий
3. Выберите папку `server` как корень проекта
4. Добавьте переменные окружения:
   ```
   PORT=3001
   SALEBOT_WEBHOOK_TOKEN=your_secret_token
   ```
5. Укажите команду запуска: `npm start`
6. Получите URL вашего бэкенда

### Вариант 2: VPS (полное развертывание)

#### На VPS (Ubuntu/Debian):

1. Установите Node.js:
```bash
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs
```

2. Установите PM2 для управления процессом:
```bash
sudo npm install -g pm2
```

3. Клонируйте репозиторий:
```bash
git clone your-repo-url
cd MiniAPP
```

4. Установите зависимости:
```bash
npm run install-all
```

5. Настройте переменные окружения:
```bash
cd server
cp .env.example .env
nano .env  # Отредактируйте файл
```

6. Соберите frontend:
```bash
cd ../client
npm run build
```

7. Настройте Nginx (reverse proxy):

Создайте файл `/etc/nginx/sites-available/miniapp`:
```nginx
server {
    listen 80;
    server_name yourdomain.com;

    location / {
        proxy_pass http://localhost:3001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

8. Включите конфигурацию:
```bash
sudo ln -s /etc/nginx/sites-available/miniapp /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

9. Установите SSL сертификат (Let's Encrypt):
```bash
sudo apt-get install certbot python3-certbot-nginx
sudo certbot --nginx -d yourdomain.com
```

10. Запустите приложение с PM2:
```bash
cd /path/to/MiniAPP/server
pm2 start index.js --name rental-api
pm2 save
pm2 startup
```

### Вариант 3: Docker

Создайте `Dockerfile` в корне проекта:

```dockerfile
# Build frontend
FROM node:18-alpine AS frontend-builder
WORKDIR /app/client
COPY client/package.json .
RUN npm install
COPY client/ .
RUN npm run build

# Production
FROM node:18-alpine
WORKDIR /app
COPY server/package.json .
RUN npm install --production
COPY server/ .
COPY --from=frontend-builder /app/client/build ./build

EXPOSE 3001
CMD ["node", "index.js"]
```

Создайте `docker-compose.yml`:

```yaml
version: '3.8'
services:
  app:
    build: .
    ports:
      - "3001:3001"
    environment:
      - PORT=3001
      - SALEBOT_WEBHOOK_TOKEN=${SALEBOT_WEBHOOK_TOKEN}
    volumes:
      - ./server/data.json:/app/data.json
```

Запуск:
```bash
docker-compose up -d
```

## Настройка CORS

Если frontend и backend на разных доменах, убедитесь, что CORS настроен правильно.

В `server/index.js` уже настроен CORS:
```javascript
app.use(cors());
```

Для продакшена можете ограничить домены:
```javascript
app.use(cors({
  origin: ['https://yourdomain.com', 'https://www.yourdomain.com']
}));
```

## Переменные окружения

### Frontend (.env или настройки хостинга):
```
REACT_APP_API_URL=https://your-backend-url.com/api
```

### Backend (.env):
```
PORT=3001
SALEBOT_WEBHOOK_TOKEN=your_secret_token_here
```

## Проверка после развертывания

1. Проверьте доступность API:
   ```bash
   curl https://yourdomain.com/api/apartments
   ```

2. Проверьте frontend:
   Откройте `https://yourdomain.com` в браузере

3. Проверьте Mini App в Telegram:
   - Создайте кнопку с URL вашего приложения
   - Откройте через Telegram
   - Убедитесь, что календарь загружается

## Обновление приложения

### Vercel/Railway/Render:
Автоматическое обновление при push в репозиторий (если настроено)

### VPS:
```bash
cd /path/to/MiniAPP
git pull
cd client
npm run build
cd ../server
pm2 restart rental-api
```

### Docker:
```bash
docker-compose pull
docker-compose up -d
```

## Бэкапы

Регулярно делайте бэкап файла `server/data.json`:

```bash
# На VPS с cron
0 2 * * * cp /path/to/MiniAPP/server/data.json /backups/data-$(date +\%Y\%m\%d).json
```

## Мониторинг

### PM2:
```bash
pm2 status
pm2 logs rental-api
pm2 monit
```

### Логи:
```bash
# PM2
pm2 logs rental-api

# Docker
docker-compose logs -f app
```

## Безопасность

1. **Не коммитьте `.env` файлы** (уже в `.gitignore`)
2. **Используйте HTTPS** (обязательно для Telegram Mini Apps)
3. **Настройте firewall** на VPS:
   ```bash
   sudo ufw allow 22/tcp
   sudo ufw allow 80/tcp
   sudo ufw allow 443/tcp
   sudo ufw enable
   ```
4. **Используйте сильный токен** для webhook
5. **Ограничьте CORS** для продакшена

