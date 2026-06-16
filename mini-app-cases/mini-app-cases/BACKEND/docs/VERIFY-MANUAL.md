# Ручная проверка после миграций (короткий чеклист)

1. **`npx prisma migrate deploy`** (или `migrate dev`) на локальной БД из корня `BACKEND/`.
2. **`GET /collection/season`** (JWT): есть `seasonId`, `unlockedCount`, `totalCells` (200), `fullCollectionRewardUsd` (450), `nextCraftTableResetAt`.
3. **Клейм линии дважды в одном месяце** — второй запрос 400 (запись в `CollectionPrizeClaim`).
4. **Розыгрыш**: при 59 L10 — `CANCELLED`, карты возвращаются; при 60 — 2 приза, **разные пользователи** могут оба выиграть, один пользователь — не более одного приза.
5. **Компенсация**: после `finish` у проигравших билетов есть записи `Compensation`; после `claim` карты **NT** и с `collectionGridEligibleFrom` в будущем не увеличивают `unlockedCount` до наступления даты.
6. **1-е число UTC**: `POST` внесения L10 в активный розыгрыш — 400 (пауза).
7. **Платежи** (если менялись): депозит &lt; $10 / вывод &lt; $20 / остаток &lt; $10 / 15 дней / 6% — по ответам API и `paymentRules` в профиле.
