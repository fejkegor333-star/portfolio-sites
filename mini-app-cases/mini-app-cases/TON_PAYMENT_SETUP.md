# TON Connect Payment Setup Guide

## ✅ Что сделано:

### 1. Frontend изменения:
- Установлены пакеты: `@tonconnect/ui-react`, `@ton/ton`
- Создан TON Connect манифест: `FRONTEND/public/tonconnect-manifest.json`
- Настроен TonConnectUIProvider в `FRONTEND/src/app/providers.tsx`
- Обновлен DepositModal с полной TON Connect интеграцией

### 2. Флоу пополнения:
1. Пользователь выбирает TON Wallet и вводит сумму ($10)
2. Нажимает "Подключить TON кошелёк" → открывается TON Connect modal
3. Выбирает кошелек (Tonkeeper, MyTonWallet, Ton Space)
4. Подтверждает подключение
5. Кнопка меняется на "Отправить 1.82 TON"
6. Нажимает → backend создает payment record → получает paymentId
7. Отправляет транзакцию с paymentId в комментарии
8. Backend автоматически ловит транзакцию каждые 30 секунд
9. Баланс зачисляется + реферальные комиссии

## 🚀 Деплой инструкции:

### Шаг 1: Настройте переменные окружения

**На сервере создайте/обновите файлы:**

```bash
# FRONTEND/.env.local
NEXT_PUBLIC_API_URL=https://testappdgsg.sbs/api
NEXT_PUBLIC_TON_WALLET_ADDRESS=YOUR_TON_WALLET_ADDRESS_HERE
```

**Важно:** Замените `YOUR_TON_WALLET_ADDRESS_HERE` на реальный TON адрес кошелька для приема платежей.

Этот адрес должен совпадать с `TON_WALLET_ADDRESS` в backend `.env` файле!

### Шаг 2: Загрузите файлы на сервер

```bash
# Загрузите обновленные файлы:
# - FRONTEND/package.json (новые зависимости)
# - FRONTEND/src/app/providers.tsx (TonConnectUIProvider)
# - FRONTEND/src/components/shop/DepositModal.tsx (новая логика)
# - FRONTEND/public/tonconnect-manifest.json (манифест)
```

### Шаг 3: Пересоберите и запустите

```bash
cd ~/mini-app-cases

# Пересоберите frontend с новыми зависимостями
docker compose up --build -d frontend

# Проверьте логи
docker compose logs -f frontend
```

### Шаг 4: Проверьте манифест доступен

```bash
curl https://testappdgsg.sbs/tonconnect-manifest.json
```

Должен вернуть JSON с информацией о приложении.

## 🧪 Тестирование:

1. Откройте мини-апп в Telegram
2. Перейдите в раздел пополнения
3. Выберите "TON Wallet"
4. Введите сумму (например, 10)
5. Нажмите "Подключить TON кошелёк"
6. Подключите кошелек (Tonkeeper/MyTonWallet)
7. Нажмите "Отправить X TON"
8. Подтвердите транзакцию в кошельке
9. Подождите 1-2 минуты
10. Проверьте баланс - должен пополниться!

## 📊 Как работает backend:

1. **Создание payment record:**
   - Frontend вызывает `/api/payment/ton/initiate`
   - Backend создает запись в БД со статусом PENDING
   - Возвращает paymentId и walletAddress

2. **Отправка транзакции:**
   - Frontend отправляет TON с paymentId в комментарии
   - Транзакция попадает в блокчейн

3. **Мониторинг транзакций:**
   - Backend каждые 30 секунд проверяет новые транзакции
   - Находит транзакцию по paymentId в комментарии
   - Проверяет сумму (допуск ±2%)
   - Зачисляет баланс пользователю
   - Начисляет реферальные комиссии
   - Обновляет статус payment на COMPLETED

## ⚠️ Важные моменты:

- TON Connect работает только через HTTPS ✅ (у вас настроено)
- Манифест должен быть доступен публично ✅
- TON_WALLET_ADDRESS должен совпадать в frontend и backend ⚠️
- Backend уже мониторит транзакции ✅
- Реферальная система работает автоматически ✅

## 🔧 Troubleshooting:

**Проблема:** Кнопка "Подключить TON кошелёк" не работает
- Проверьте, что манифест доступен по URL
- Проверьте консоль браузера на ошибки

**Проблема:** Транзакция отправлена, но баланс не зачислился
- Проверьте логи backend: `docker compose logs backend | grep "TON transaction"`
- Убедитесь что paymentId в комментарии совпадает с ID в БД
- Проверьте что сумма в TON соответствует ожидаемой (±2%)

**Проблема:** 404 ошибка при вызове API
- Убедитесь что backend запущен с префиксом `/api`
- Проверьте NEXT_PUBLIC_API_URL в .env.local

## 📝 Следующие шаги (опционально):

1. **Сохранение адреса кошелька пользователя:**
   - Обновить схему User в Prisma
   - Добавить поле tonWalletAddress
   - Сохранять при первом подключении

2. **История TON транзакций:**
   - Показывать пользователю список его TON пополнений
   - Отображать статус транзакций

3. **Уведомления:**
   - Отправлять Telegram уведомление при успешном пополнении
   - Показывать toast вместо alert()
