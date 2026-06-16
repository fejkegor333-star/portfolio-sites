# Frontend Build Fix Instructions

## Проблема:
Yarn lockfile устарел после добавления новых зависимостей (@ton/ton, @tonconnect/ui-react).

## Решение:

### На сервере выполните:

```bash
cd ~/mini-app-cases/FRONTEND

# 1. Удалите старые lock файлы
rm -f package-lock.json yarn.lock

# 2. Сгенерируйте новый yarn.lock
yarn install

# 3. Вернитесь в корень проекта
cd ..

# 4. Пересоберите только frontend
docker compose build frontend

# 5. Запустите
docker compose up -d frontend

# 6. Проверьте логи
docker compose logs -f frontend
```

## Альтернативный способ (если yarn install не работает):

```bash
cd ~/mini-app-cases/FRONTEND

# Используйте npm вместо yarn
rm -f yarn.lock
npm install

# Это создаст package-lock.json
# Затем обновите Dockerfile чтобы использовать npm:
```

### Обновите Dockerfile для npm:

Замените в `FRONTEND/Dockerfile`:

```dockerfile
# Было:
COPY yarn.lock ./
RUN yarn config set network-timeout 300000 && \
    yarn install --frozen-lockfile --network-timeout 300000

# Станет:
COPY package-lock.json ./
RUN npm ci --legacy-peer-deps
```

## Быстрое решение (рекомендуется):

```bash
cd ~/mini-app-cases/FRONTEND

# Удалите оба lock файла
rm -f package-lock.json yarn.lock

# Установите зависимости с yarn
yarn install

# Вернитесь и пересоберите
cd ~/mini-app-cases
docker compose build --no-cache frontend
docker compose up -d frontend
```

## Проверка:

```bash
# Убедитесь что новые пакеты установлены:
docker compose exec frontend sh -c "ls node_modules/@ton"
docker compose exec frontend sh -c "ls node_modules/@tonconnect"

# Должны увидеть:
# node_modules/@ton/ton
# node_modules/@tonconnect/ui-react
```
