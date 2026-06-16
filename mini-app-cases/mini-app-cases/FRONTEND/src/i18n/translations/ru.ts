export const translations = {
  // Common
  common: {
    loading: "Загрузка...",
    close: "Закрыть",
    back: "Назад",
    continue: "Продолжить",
    save: "Сохранить",
    cancel: "Отменить",
    confirm: "Подтвердить",
    ok: "ОК",
    error: "Ошибка",
    success: "Успешно",
    warning: "Предупреждение",
    info: "Информация",
    yes: "Да",
    no: "Нет",
    buy: "Купить",
    delete: "Удалить",
    edit: "Редактировать",
    settings: "Настройки",
    language: "Язык",
    notifications: "Уведомления",
    enabled: "Включены",
    disabled: "Выключены",
    winner: "ПОБЕДИТЕЛЬ",
    level: "Уровень",
    participants: "Участников",
    prizes: "Призов",
    deposits: "Депозитов",
    cards: "Карт",
    player: "Игрок",
    reset: "Сбросить",
    na: "—",
    card: "Карта",
  },

  // Navigation
  navigation: {
    home: "Главная",
    events: "События",
    craft: "Крафт",
    market: "Рынок",
    profile: "Профиль",
    faq: "FAQ",
  },

  // Header
  header: {
    balance: "Баланс",
    deposit: "Депозит",
    withdrawal: "Вывод",
    settings: "Настройки",
  },

  // Home Page
  home: {
    welcomeTitle: "Добро пожаловать в MergeVerse",
    welcomeDescription:
      "MergeVerse - это мир, где каждая карта приближает вас к настоящим призам!",
    newMonth: "Новый месяц — новые розыгрыши!",
    currentMonth: "Октябрь 2025",
    monthlyGiveaways:
      "Участвуйте в еженедельных розыгрышах призов. Крафтите карты до L10 и получайте шансы на выигрыш!",
    goToEvents: "Перейти к ивентам",
    hallOfFame: "Зал Славы",
    bestPlayers: "Лучшие игроки месяца",
    allWinners: "Все победители",
    globalStats: "Общая статистика MergeVerse",
    statsParticipants: "Участников",
    statsL10Cards: "L10 карт создано",
    statsPrizes: "Призов разыграно",
    statsDeposits: "Общая сумма депозитов",
  },

  // Settings
  settings: {
    title: "Настройки",
    switchLanguage: "Переключить язык",
    notifications: "Уведомления",
    telegramChannel: "Telegram-канал",
    newsUpdates: "Новости и обновления",
    emailSupport: "Email поддержки",
    theme: "Тема",
    themeLight: "Светлая",
    themeDark: "Тёмная",
  },

  languages: {
    en: "English",
    ru: "Русский",
    es: "Español",
    fr: "Français",
  },

  craftUi: {
    crafts: "Крафты",
    recipes: "Рецепты",
  },

  recipeUi: {
    valueSumLabel: "Сумма",
    noRecipesForGift: "Нет рецептов на этот подарок",
    dropHint: "Рецепты падают из платных паков (2% шанс).",
    availableRecipes: "Доступно рецептов",
    noEligibleCards: "Нет подходящих карт (нужны торгуемые L5–L9)",
    feeLine: "Комиссия: 20% от стоимости L10 (спишется при использовании)",
    irreversibleLine:
      "После подтверждения отменить нельзя. Результат будет NT (неторгуемая).",
    usingRecipe: "Используем рецепт…",
    useRecipe: "Использовать рецепт",
    useFailed: "Не удалось использовать рецепт",
    confirmTitle: "Подтвердите использование рецепта",
    confirmMessage:
      "Списываемые карты: {cardsCount} шт.\nСумма ценности: {valueNow}/16\n\nКомиссия: 20% от стоимости L10 (спишется сразу)\nРезультат: L10 NT (неторгуемая)\n\nОтменить после подтверждения нельзя.",
    successTitle: "Рецепт использован",
  },

  marketUi: {
    packsLoading: "Загрузка паков...",
    packsLoadErrorFallback: "Ошибка загрузки. Показаны резервные данные.",
    packPurchase: "Покупка пака",
    packTypeMissingTitle: "Ошибка",
    packTypeMissingMessage: "Тип пака не определён. Обновите страницу.",
    buyInProgress: "Покупка...",
    recipeDropTitle: "Рецепт",
    recipeDropMessage:
      "Вам выпало рецептов: {count}. Использовать можно на странице Крафт → Рецепты.",
  },

  exchangeUi: {
    pickTargetLevel: "Выбор уровня желаемой карты",
    loginToSeeTerms: "Войдите в аккаунт, чтобы видеть условия обмена.",
    loadingTerms: "Загрузка условий обмена…",
    failedLoadTerms: "Не удалось загрузить условия. Попробуйте обновить страницу.",
    collected: "Собрано",
    addCardsHere: "Добавить карты для обмена в это поле",
    dragOrAdd: "Перетащите или добавьте карты для обмена",
    noQuote: "Нет котировки для выбранного уровня. Обновите страницу.",
    availableCards: "Доступные к обмену карты",
    noEligible: "Нет подходящих карт.",
    exchanging: "Обмен…",
    exchange: "Обменять",
    confirmTitle: "Подтвердить обмен",
    confirmYes: "Да, обменять",
    dropTitle: "Вам выпала карта",
    claim: "Забрать",
    movedToInventory: "Карта помещена в инвентарь.",
    noCardsTitle: "Нет карт",
    noCardsMessage: "Выберите хотя бы одну карту для обмена.",
    failedTitle: "Не получилось обменять",
    failedMessage: "Попробуйте ещё раз или обновите страницу.",
    insufficientTitle: "Недостаточно суммы",
    insufficientMessage:
      "Нужно набрать не меньше ${required} по базовой стоимости выбранных карт (сейчас ${current}).",
    waitQuote: "Дождитесь загрузки котировки.",
    bulkAria: "В обмен добавлено {target} из {owned} карт",
    closeQtyPicker: "Закрыть выбор количества",
    qtyInExchange: "Количество карт в обмене",
    qtySliderAria: "Сколько карт в обмен: {target} из {owned}",
    inExchange: "в обмен",
    outOf: "из {owned}",
  },

  shopUi: {
    title: "Магазин",
    subtitle: "Покупайте паки с картами, чтобы пополнять коллекцию",
    yourBalance: "Ваш баланс",
    addFunds: "Пополнить",
    dailyFreePack: "Ежедневный бесплатный пак",
    streakDay: "Серия: день {day}/{total}",
    bonusAvailable: "🎉 Доступен бонусный пак!",
    daysUntilBonus: "До бонуса: {days} дн.",
    cardsL0Only: "{count} карт (только L0)",
    free: "БЕСПЛАТНО",
    l0Info: "ℹ️ Карты L0 нельзя продавать • Используйте 2× L0, чтобы скрафтить 1× L1",
    claimToday: "Забрать пак за сегодня",
    comeBackTomorrow: "Возвращайтесь завтра",
    premiumPacks: "Платные паки",
    l1Cards: "{count} карт L1",
    buyPack: "Купить пак",
    insufficientFunds: "Не хватает средств",
    insufficientBalance: "Недостаточно средств",
    infoFreeTitle: "Бесплатные паки",
    infoFreeBody:
      "Забирайте бесплатные карты L0 каждый день. Серия 7 дней даёт бонусный пак!",
    infoCraftTitle: "Крафт",
    infoCraftBody:
      "Объединяйте 2× L0, чтобы получить 1× L1. Карты L1+ можно продавать на рынке.",
    infoPremiumTitle: "Платные паки",
    infoPremiumBody:
      "Получайте карты L1 сразу для крафта или продажи. Это выгоднее, чем крафтить из L0!",
  },

  prizeUi: {
    congratulations: "Поздравляем!",
    youWon: "Вы выиграли!",
    youWonThe: "Вы выиграли категорию",
    categorySuffix: "",
    chooseYourPrize: "Выберите приз",
    chooseOnce: "Выбор доступен только один раз",
    getGift: "Получить подарок",
    physicalShipped: "Физический приз будет отправлен вам",
    getCompensation: "Получить компенсацию",
    instantCash: "Мгновенно зачислим на баланс",
    processing: "Обрабатываем…",
    confirmChoice: "Подтвердить выбор",
    finalChoiceWarning: "⚠️ Выбор окончательный и не может быть изменён",
    chooseWithinDeadline: "Выберите приз до истечения срока",
    hoursRemaining: "Осталось {hours}ч на выбор",
    physicalGift: "Физический подарок",
    receiveGiftToAddress: "Получите «{giftName}» с доставкой по адресу",
    cashCompensation: "Денежная компенсация",
    receiveCashToWallet: "Получите $ {amount} на баланс",
    finalChoiceLong:
      "⚠️ Выбор окончательный и не может быть изменён. Убедитесь, что выбрали желаемый вариант.",
    cashAmountLabel: "$ {amount} компенсация",
    autoDefaultIn3Days:
      "Если вы не сделаете выбор в течение 3 дней, по умолчанию будет выдан физический подарок.",
    category: {
      common: "Обычная",
      rare: "Редкая",
      epic: "Эпическая",
      legendary: "Легендарная",
      mythic: "Мифическая",
    },
    prize: {
      common: "Любой обычный подарок",
      rare: "Любой редкий подарок",
      epic: "Любой эпический подарок",
      legendary: "Любой легендарный подарок",
      mythic: "Плюшевая Пеппа",
    },
  },

  giveawaysUi: {
    backToAll: "Ко всем розыгрышам",
    statusSoon: "Скоро",
    statusActive: "Активен",
    participants: "Участников",
    depositL10Title: "Внести карту уровня 10",
    depositL10Body: "Одна L10 карта этого подарка будет списана для участия",
    participate: "Участвовать",
    pauseL10: "Пауза L10: 1-е 00:01 UTC — 2-е 00:01 UTC (24 ч)",
    pendingStart: "Ожидание старта",
    unavailable: "Недоступно",
    activeEvents: "Активные события",
    loadFailed: "Не удалось загрузить розыгрыши",
    catalogNotLoaded: "Каталог подарков не загружен. Попробуйте обновить страницу.",
    enterSoon: "Скоро",
    enterPause: "Пауза",
    enterDepositL10: "Внести L10",
    eventsYouParticipate: "Ваши события",
    loadingMyEntries: "Загружаем ваши участия…",
    noActiveEvents: "Вы пока не участвуете в активных событиях",
    noActiveEventsHint: "Внесите L10 карту в карточке события выше",
    yourTickets: "Билетов у вас: {count}",
    untilDate: "До {date}",
    open: "Открыть",
    yourL10Cards: "Ваши L10 карты",
    loadingInventory: "Загрузка инвентаря…",
    noL10Title: "Нет карт L10",
    noL10Body: "Объединяйте карты до уровня 10, чтобы участвовать в событиях",
    l10Deposited: "L10 внесено",
    participating: "Участвуете",
  },

  packRewardUi: {
    title: "Вы получили:",
    cardsPlusBonus: "{main} карт + бонус {bonus} карт",
    cardsTotal: "{count} карт",
    takeCards: "Забрать карты",
    placedToInventory: "Карты помещены в инвентарь",
  },

  rulesUi: {
    title: "Правила игры",
    closeLabel: "Понятно",
    goalTitle: "🎯 Цель игры",
    goalBody:
      "Объединяйте одинаковые подарки на игровом поле, чтобы создавать более редкие и ценные подарки. Достигните максимального уровня!",
    craftRulesTitle: "🔧 Правила Крафта (MergeVerse)",
    craftRule1Title: "1. Назначение крафта",
    craftRule1Body:
      "Крафт — это процесс объединения двух одинаковых карт одного уровня для получения карты следующего уровня. Цель крафта — улучшение карт до уровня L10, чтобы участвовать в розыгрышах и собирать коллекции.",
    craftRule2Title: "2. Уровни карт",
    craftRule2Body: "Карты имеют уровни от L0 до L10.",
    craftRule2Li1: "L0 карты выдаются только из бесплатных паков",
    craftRule2Li2: "L1 карты можно получить из платных паков или через крафт",
    craftRule2Li3:
      "Карты L2-L10 создаются через крафт или приобретаются на рынке (только если карта торгуемая)",
    craftRule3Title: "3. Процесс крафта",
    craftRule3Body: "Для крафта необходимо: 2 одинаковые карты одного уровня.",
    craftRule3Example: "Пример: L2 + L2 = L3",
    craftRule4Title: "4. Торгуемые и неторгуемые карты",
    craftRule4Body: "Карта становится неторгуемой в следующих случаях:",
    craftRule4Li1: "если она получена из бесплатного пака",
    craftRule4Li2:
      "если при её крафте использовалась хотя бы одна неторгуемая карта",
    craftRule4Li3:
      "если карта хотя бы один раз была продана или куплена на рынке",
    craftRule4Footer:
      "Таким образом, каждая карта имеет только один шанс быть проданной.",
    craftRule5Title: "5. Ограничения по времени",
    craftRule5Body:
      "Внесение L10 в розыгрыши закрыто с 1-го числа 00:01 UTC до 2-го числа 00:01 UTC (месячная пауза розыгрыша). Крафт на столе коллекции и остальная игра не привязаны к этому окну, кроме отдельных правил сброса коллекции в приложении.",
    howToPlayTitle: "🎮 Как играть",
    howToPlayLi1: "Перетаскивайте подарки на игровом поле",
    howToPlayLi2: "Объединяйте 2 одинаковых подарка одного уровня",
    howToPlayLi3: "Получайте подарок следующего уровня",
    howToPlayLi4: "Чем выше уровень, тем ценнее подарок",
    giftRarityTitle: "🎁 Редкость подарков",
    rarityCommon: "Common (🟢) - $1.70",
    rarityRare: "Rare (🔵) - $3.40",
    rarityEpic: "Epic (🟣) - $9.90",
    rarityLegendary: "Legendary (🟡) - $36.30",
    rarityMythic: "Mythic (🔴) - $160.10",
    tipsTitle: "💡 Советы",
    tipsLi1: "Планируйте ходы заранее",
    tipsLi2: "Старайтесь держать поле организованным",
    tipsLi3: "Собирайте подарки в коллекцию",
    tipsLi4: "Участвуйте в розыгрышах",
  },

  depositUi: {
    title: "Пополнение баланса",
    amountPlaceholderUsd: "Сумма USD",
    minLabel: "Мин {amount}$",
    createPaymentError: "Ошибка создания платежа. Попробуйте снова.",
    depositButton: "Пополнить",
    minDeposit: "Минимальное пополнение $ {amount}",
    anyPayOpenFailed: "Не удалось открыть AnyPay",
    balanceUpdateSoon: "Баланс будет обновлён в течение минуты",
    starsTelegramOnly: "Оплата Stars доступна в Telegram",
    cryptoBotOpens: "Откроется оплата в Crypto Bot",
    cryptoBotUnavailable: "Crypto Bot недоступен (проверьте API)",
    walletCancelled: "Оплата отменена в кошельке",
    walletInsufficientTon:
      "На кошельке не хватает TON: сумма перевода ~{ton} TON и отдельно комиссия сети.",
    walletAnotherRequest:
      "В кошельке уже открыт другой запрос. Завершите или закройте его и попробуйте снова.",
    connectWalletFirst: "Сначала подключите кошелёк.",
    walletNotConfirmed:
      "Кошелёк не подтвердил перевод. Проверьте баланс TON (~{ton} TON плюс комиссия) и попробуйте снова.",
    paymentFailed:
      "Не удалось выполнить оплату. Проверьте баланс TON и попробуйте снова.",
    methods: {
      stars: "Telegram Stars",
      ton: "TON Connect",
      cryptobot: "Crypto Bot",
      anypay: "AnyPay",
      nowpayments: "NOWPayments",
    },
  },

  withdrawUi: {
    title: "Вывод",
    withdrawAvailableFrom: "Вывод с {date}",
    minimum: "Минимум $ {amount}",
    tooLargeWithReserve:
      "С учётом невыводимого остатка $ {reserve} сумма слишком велика",
    connectWalletAndRetry: "Подключите TON кошелёк и снова нажмите «Вывести»",
    openWalletConnectFailed: "Не удалось открыть подключение кошелька",
    walletAddressUnavailable:
      "Адрес кошелька недоступен. Подключите кошелёк заново.",
    requestCreated: "Заявка на вывод создана",
    rulesLine:
      "Мин. $ {min}, невыводимый остаток $ {reserve}, комиссия MergeVerse {fee}% + комиссия сети.",
    afterDepositAvailableFrom: "После депозита вывод с {date}",
    tonConnectAddress: "Адрес из TON Connect",
    walletNotConnectedHint:
      "Кошелёк не подключён — нажмите «Вывести», чтобы подключить.",
    availableToWithdraw: "Доступно для вывода",
    balanceAndReserve:
      "Баланс $ {balance} · невыводимый резерв $ {reserve} (не участвует в выводе)",
    amountLabel: "Сумма к получению (нетто, USD)",
    amountPlaceholder: "Сумма",
    withdrawButton: "Вывести",
  },

  dailyRewardsUi: {
    title: "Ежедневные награды",
    day7: "День 7",
    enhancedFreePack: "Усиленный бесплатный пак",
    dailyFreePack: "Ежедневный бесплатный пак",
    claiming: "Получаем…",
    claimReward: "Забрать награду",
    claimedToday: "✓ Уже забрано сегодня",
    comeBackTomorrow: "Загляните завтра",
    streakResetHint: "Пропуск дня сбрасывает серию.",
    alreadyClaimedToday: "Награда за сегодня уже была получена.",
    claimFailed: "Не удалось получить пак",
  },

  depositCardUi: {
    title: "Участие в событии",
    progressTitle: "Прогресс события",
    progressAria:
      "Шкала до {full} карт L10 по десяти уровням призов, по {step} карт на уровень",
    progressAriaLabel: "Прогресс внесения L10",
    prizesTitle: "Призы",
    prizesCountLabel: "призов:",
    submitting: "Отправка…",
    depositL10: "Внести карту L10",
    depositedOne: "1 карта внесена",
    depositedMany: "{count} карт внесено",
    maxReached: "По внесённым L10 достигнут максимум — 10 призов (от 300 карт).",
    toNextPrize: "До {prize}-го приза: ещё {need} карт L10",
  },

  marketRulesUi: {
    title: "Правила рынка",
    cardsRule:
      "Карты: только L5+; цена листинга 150% от базы; продавец получает 90% базы; после сделки карта неторгуемая (NT); одна активная продажа с одной карты.",
    exchangeRule:
      "Обмен: Common/Rare L1–L4 (торгуемые) → случайная Epic выбранного уровня (NT). Целевая Epic оценивается с наценкой ×1.5 к базовой стоимости. Ваши карты в обмене оцениваются по базе. Нужно набрать сумму не ниже порога; излишек не возвращается.",
    packsRule:
      "Паки: каждые 10 покупок одной категории — бонус-пак этой категории.",
  },

  giveawayRulesUi: {
    title: "Крафт и Розыгрыши",
    sectionTitle: "Розыгрыши: финальные правила и пороги",
    sectionSubtitle: "Ежемесячный цикл · 20 подарков · пороги L10 ниже",
    giveawayRulesTitle: "Правила розыгрышей",
    timingTitle: "Сроки",
    timingActive:
      "Активная фаза: со 2-го числа 00:01 UTC до 1-го числа месяца 00:01 UTC (следующего) — можно вносить L10 в розыгрыши.",
    timingPause:
      "Пауза 24 ч: с 1-го числа 00:01 UTC до 2-го числа 00:01 UTC — внести L10 нельзя, проводится розыгрыш, оглашение результатов и тех. синхронизация.",
    entryTitle: "Участие",
    entryLi1: "Отдельный розыгрыш на каждый из 20 подарков",
    entryLi2: "Участие: L10 того же подарка, что и розыгрыш",
    entryLi3: "Число внесённых L10 не ограничено",
    entryLi4:
      "После розыгрыша внесённые L10 сгорают; если набрано меньше 30 карт по подарку — L10 возвращаются, розыгрыш не проводится",
    compTitle: "Компенсация (паки)",
    compIntro:
      "За каждую участвовавшую L10, не выигравшую приз (категория = редкость подарка):",
    compFooter:
      "Карты из компенсационных паков неторгуемые и не учитываются в сетке коллекции текущего и следующего циклов.",
    compMap: {
      common: "Обычная → 3× обычная",
      rare: "Редкая → 4× редкая",
      epic: "Эпическая → 6× эпическая",
      legendary: "Легендарная → 3× легендарная",
      mythic: "Мифическая → 12× легендарная",
    },
    thresholdsTitle: "Призы по вкладам",
    thresholdsIntro: "Внесено L10 (по подарку) → число призов (макс. 10)",
    thresholdsFooter: "Последняя ступень: 300 и более L10 → 10 призов.",
    winnersTitle: "Победители",
    winnersLi1: "Случайный выбор среди всех внесённых L10 по подарку",
    winnersLi2: "Не более одного приза на пользователя в одном розыгрыше",
    winnersLi3:
      "После розыгрыша администрация MergeVerse связывается с победителями для выдачи призов",
  },

  walletCardUi: {
    title: "Кошелёк",
    deposit: "Пополнить",
    withdraw: "Вывести",
    balance: "Баланс",
  },

  hofRulesUi: {
    title: "Правила Зала славы",
    li1: "Итоги — каждые 6 месяцев (полугодия UTC: H1 / H2).",
    li2: "Учитываются выигрыши в розыгрышах за текущий цикл (после завершения розыгрыша).",
    li3: "Лидер категории — максимум побед в этой редкости; при равенстве — больше побед за цикл во всех категориях.",
    li4: "Приз — эквивалентный подарок (Mythic — Plush Pepe) или компенсация, как в розыгрышах.",
    li5: "Выдача — вручную администрацией после итогов.",
  },

  emailVerifyUi: {
    title: "Подтверждение Email",
    enterEmailHint: "Введите вашу почту для подтверждения",
    enterCodeHint: "Введите код из письма",
    emailLabel: "Email адрес",
    emailPlaceholder: "example@email.com",
    codeLabel: "Код подтверждения",
    codePlaceholder: "Введите 6-значный код",
    verifying: "Проверка...",
    sending: "Отправка...",
    sendCode: "Отправить код",
    resendCode: "Отправить код повторно",
    resendShort: "Отправить повторно",
    resentSuccess: "✓ Код отправлен повторно!",
    changeEmail: "Изменить email",
    invalidEmail: "Пожалуйста, введите корректный email",
    sendFailedTryAgain: "Не удалось отправить код. Попробуйте снова.",
    resendFailed: "Не удалось отправить код повторно",
    codeMustBe6Digits: "Код должен содержать 6 цифр",
    invalidCodeTryAgain: "Неверный код. Попробуйте снова.",
    sendCodeError: "Ошибка отправки кода",
    enterCodeError: "Введите код подтверждения",
    codeSentTo: "Код отправлен на:",
    codeSentInline: "Код отправлен на {email}",
    checkSpamHint: "Проверьте папку «Спам», если письмо не пришло",
  },

  referralUi: {
    loadingStats: "Загрузка статистики…",
    loadFailed: "Не удалось загрузить реферальную статистику. Попробуйте позже.",
    level1: "Уровень 1",
    level2: "Уровень 2",
    depositsL1: "Депозиты L1",
    depositsL2: "Депозиты L2",
    purchasesL1: "Покупки L1",
    purchasesL2: "Покупки L2",
    earnedL1: "Заработано L1",
    earnedL2: "Заработано L2",
    historyTitle: "История начислений",
    noAccruals: "Пока нет начислений",
    kind: {
      fullCollection: "Полная коллекция реферала",
      depositL1: "Депозит · ур. 1 (4%)",
      depositL2: "Депозит · ур. 2 (2%)",
      level1: "Ур. 1",
      level2: "Ур. 2",
      accrual: "Начисление",
    },
  },

  referralLinksUi: {
    title: "Генерация реф ссылок ({count}/{max})",
    labelPlaceholder: "Название (например, YouTube)",
    creating: "Создаём…",
    create: "Создать ссылку",
    copy: "Копировать",
    copied: "Скопировано",
    share: "Поделиться",
    shareText: "Заходи в Mergeverse по моей ссылке",
  },

  compensationUi: {
    title: "Компенсации (паки)",
    body:
      "Начисленные компенсационные паки нужно явно забрать — они откроются как обычные паки (карты без торговли).",
    claiming: "Получаем…",
    claimAll: "Забрать все",
  },

  personalStatsUi: {
    table: { date: "Дата", action: "Действие", amount: "Сумма" },
    emptyTitle: "Пока нет активности",
    emptyBody: "Начните играть, чтобы увидеть свою активность!",
    category: {
      l10Cards: "L10 Карты",
      events: "Ивенты",
      market: "Рынок",
      collections: "Коллекции",
      finance: "Финансы",
    },
    type: {
      l10Created: "Скрафчена карта L10",
      l10Exchange: "Получена L10 через обмен",
      giveawayEntry: "Участие в розыгрыше",
      giveawayWin: "Победа в розыгрыше",
      cardSold: "Продана карта",
      cardBought: "Куплена карта",
      collectionCompleted: "Собрана коллекция",
      deposit: "Депозит",
      withdrawal: "Вывод",
    },
  },

  globalStatsUi: {
    title: "Статистика",
    participantsLabel: "Кол-во участников",
    prizesLabel: "Призов разыграно",
    l10CardsLabel: "L10 карт создано",
    depositsLabel: "Сумма депозитов",
  },

  hofPreviewUi: {
    title: "Зал Славы",
    topsButton: "Топы",
    rulesAria: "Правила Зала славы",
    loadingCycle: "Загрузка цикла…",
    cycleLabel: "Цикл {cycle}",
    currentCycle: "Текущий цикл",
    untilDate: "до {date}",
    daysLeft: " · {days} дн.",
  },

  homePromoUi: {
    title: "НОВЫЙ МЕСЯЦ",
    subtitle: "новый розыгрыш",
    goToEventsAria: "Перейти к ивентам",
  },

  homeActionsUi: {
    giveawaysTitle: "Ивенты",
    giveawaysBody: "Участвуйте в розыгрышах и выигрывайте призы",
    hofTitle: "Зал Славы",
    hofBody: "Посмотрите на лучших игроков",
  },

  marketHeaderUi: {
    title: "Рынок",
    rulesAria: "Правила рынка",
    filters: {
      packs: "Паки",
      cards: "Карты",
      exchange: "Обмен",
    },
  },

  marketListingUi: {
    ownLot: "Ваш лот",
    sell: "Продать",
    buyPrice: "Купить $ {price}",
  },

  marketFiltersUi: {
    packs: "Паки",
    all: "Все карты",
  },

  rarity: {
    common: "Обычная",
    rare: "Редкая",
    epic: "Эпическая",
    legendary: "Легендарная",
    mythic: "Мифическая",
  },

  marketPacksUi: {
    bonus: "Бонус",
    less: "Меньше",
    more: "Больше",
    maxPerPurchase: "макс. {max} за одну покупку",
    totalCardsToReceive: "Всего карт к получению: {count}",
    fallback: {
      common1: "10× L1 обычная",
      common2: "5× L1 редкая",
      rare1: "12× L1 редкая",
      rare2: "3× L1 эпическая",
      epic1: "13× L1 эпическая",
      epic2: "2× L1 легендарная",
      legendary1: "14× L1 легендарная",
      legendary2: "1× L1 мифическая",
    },
  },

  marketCardsUi: {
    mode: { buy: "Купить", sell: "Продать" },
    noSellableL5L10: "Нет доступных торгуемых карт L5–L10.",
    buyTitle: "Покупка",
    buyFailed: "Не удалось купить",
    cancelTitle: "Отмена лота",
    cancelFailed: "Не удалось отменить",
    pickLevel: "Выбор уровня",
    listings: "Лоты",
    noListingsForLevel: "Нет активных лотов на этом уровне.",
    yourListings: "Ваши лоты",
    remove: "Снять",
    confirmTitle: "Подтверждение",
    confirmBuyMessage: "С баланса спишется $ {price}.",
    confirmBuy: "Согласен",
    purchaseSuccessMessage:
      "Карта добавлена в ваш инвентарь.\nОплачено $ {paid}.",
    cancelConfirmTitle: "Снять лот",
    cancelConfirmMessage:
      "Снять этот лот с продажи? Карта вернётся в инвентарь.",
    sellerFallback: "Продавец",
  },

  paymentMethodsUi: {
    type: { crypto: "Крипто-кошелек", email: "Email" },
    emailAlt: "Email",
    input: {
      cryptoPlaceholder: "Введите адрес кошелька",
      emailPlaceholder: "Введите email",
    },
    errors: {
      saveEmail: "Ошибка при сохранении email",
      saveWallet: "Ошибка при сохранении кошелька",
    },
    checkEmail: "Проверьте вашу почту для подтверждения!",
    notAdded: "Не добавлено",
    verified: "Верифицирован",
    notVerified: "Не верифицирован",
    emailChangeByAdmin: "Смена email через администрацию",
  },

  headerAvatarUi: {
    alt: "Аватар",
  },

  // Onboarding
  onboarding: {
    welcomeTitle: "Добро пожаловать в MergeVerse",
    welcomeDescription:
      "MergeVerse - это мир, где каждая карта приближает вас к настоящим призам!",
    startGame: "Начать игру",
    termsOfUse: "Условия использования",
    privacyPolicy: "Политика конфиденциальности",
    agreeToTerms:
      "Я согласен с Условиями использования и Политикой конфиденциальности",
    howToPlay: "Как играть",
    faq: "FAQ",
  },

  welcomeUi: {
    titlePrefix: "Добро пожаловать в",
    body: "это мир, где каждая карта приближает вас к настоящим призам!",
  },

  agreementUi: {
    title: "Согласие перед входом",
    disclaimerTitle: "Отказ от ответственности:",
    disclaimerBody:
      "MergeVerse — развлекательная игровая платформа, а не финансовый/инвестиционный инструмент. Участие в розыгрышах и получение призов не гарантируется; результаты зависят от вашей активности и условий конкретного розыгрыша. Мы не отвечаем за технические сбои, задержки в сетях, ошибки сторонних сервисов и провайдеров платежей. В случае спорных ситуаций окончательное решение принимает администрация платформы.",
    enter: "Войти в MergeVerse",
  },

  bannedUi: {
    title: "ДОСТУП ЗАПРЕЩЁН",
    subtitle: "Ваш аккаунт заблокирован",
    body:
      "Вы нарушили правила использования приложения. Доступ к вашему аккаунту был ограничен администрацией.",
    hint: "Для получения дополнительной информации свяжитесь с поддержкой",
  },

  gameStatsUi: {
    level: "Уровень",
    gifts: "Подарки",
  },

  scoreCardUi: {
    score: "Счёт",
    best: "Лучший",
  },

  gameActionsUi: {
    howToPlay: "Как играть",
  },

  // Game
  game: {
    merge: "Объединить",
    cards: "Карты",
    inventory: "Инвентарь",
    collection: "Коллекция",
    level: "Уровень",
    experience: "Опыт",
  },

  // Prizes
  prizes: {
    iPhone15Pro: "iPhone 15 Pro",
    playStation5: "PlayStation 5",
    appleWatch: "Apple Watch",
    techPrizes: "Технические призы",
    gaming: "Игры",
  },

  // Time
  time: {
    today: "Сегодня",
    yesterday: "Вчера",
    daysAgo: "дней назад",
    hoursAgo: "часов назад",
    minutesAgo: "минут назад",
  },

  // Errors
  errors: {
    somethingWentWrong: "Что-то пошло не так",
    tryAgain: "Попробуйте снова",
    networkError: "Ошибка сети",
    invalidInput: "Неверный ввод",
  },

  giftsCarouselUi: {
    title: "Выбор подарка",
    rulesAria: "Правила",
    loadError: "Ошибка загрузки подарков",
    notFound: "Подарки не найдены",
  },

  marketPageUi: {
    listFailed: "Не удалось выставить",
    listConfirmTitle: "Выставить на продажу",
    listConfirmMessage:
      "Выставить за ${price}. Карта будет недоступна в инвентаре во время продажи.",
    listConfirm: "Выставить",
    listErrorTitle: "Лот",
  },

  gameBoardUi: {
    removeFailed: "Не удалось убрать карту с доски",
    craftFailed: "Не удалось скрафтить карты",
    diffLevelsNotAllowed: "Карты разных уровней скрафтить нельзя.",
  },

  prizeThresholdsUi: {
    title: "Призы",
    prizesCount: "{count} призов",
    depositedL10: "{count} L10 внесено",
    nextThreshold: "след. порог: {count} L10",
    needMoreLine: "Ещё {need} L10 до {target} внесённых → {prizes} призов",
  },

  tonHistoryUi: {
    title: "История TON пополнений",
    empty: "История TON пополнений пуста",
    status: {
      completed: "Завершено",
      pending: "В обработке",
      failed: "Ошибка",
    },
  },

  collectionUi: {
    title: "Механика коллекционирования",
    subtitle: "Правила и награды",
    defaultResetNotice:
      "Коллекция обнуляется 1-го числа каждого месяца в 20:00 UTC. Награды начисляются заново.",
    defaultProgressHint:
      "Вы собрали {unlocked}/{total} карточек. Полная коллекция: ${reward}.",
    cellsCounter: "{unlocked} / {total} ячеек",
    section1Title: "1. Сетка коллекции",
    section1Body:
      "Таблица из 200 ячеек (20 подарков × уровни L1–L10). В интерфейсе: 20 строк — виды подарков (порядок как в таблице наград ниже), 10 столбцов — уровни L1–L10. Активированная ячейка значит, что у вас есть или была соответствующая карта в текущем сезоне учёта.",
    section1ActivationTitle:
      "Ячейка активируется, когда вы получаете карту любым способом:",
    section1Li1: "из пака;",
    section1Li2: "через крафт;",
    section1Li3: "покупка на рынке или обмен.",
    section2Title: "2. Ежемесячный цикл",
    section2Li1:
      "1 числа каждого месяца в 20:00 UTC текущая коллекция сбрасывается.",
    section2Li2:
      "2 числа в 00:01 UTC стартует новый розыгрыш и новый цикл коллекционирования.",
    section2Li3: "Награды за линии снова доступны в каждом месяце.",
    section3Title: "3. Награды за вертикали",
    section3Body:
      "Заполнение одного уровня (L1…L10) по всем 20 подаркам — целый столбец в сетке.",
    level: "Уровень",
    section4Title: "4. Награды за горизонтали",
    section4Body:
      "Полный путь L1–L10 по одному подарку — целая строка в сетке.",
    number: "№",
    gift: "Подарок",
    rarity: "Редкость",
    section5Title: "5. Эксклюзивные награды",
    section5Body:
      "За полное закрытие коллекции: +${full} на баланс и +${ref} пользователю, который вас пригласил.",
  },

  faqUi: {
    title: "Часто задаваемые вопросы",
    subtitle: "Ответы на самые популярные вопросы перед началом игры",
    items: {
      1: {
        q: "Как начать?",
        a1: "Примите условия и войдите в мини‑приложение.",
        a2: "Откройте раздел «Craft», изучите крафт и коллекции.",
        a3: "Получайте бесплатные паки ежедневно и/или покупайте платные.",
        a4:
          "Крафтом поднимайте уровень карт до L10 и вносите их в подходящие розыгрыши.",
      },
      2: {
        q: "Как участвовать в розыгрышах?",
        a1:
          "Зайдите в «Розыгрыши», выберите нужный подарок, внесите карту L10 этого вида.",
        a2:
          "Следите за прогрессом порогов; чем больше L10‑заявок, тем больше призов.",
        a3:
          "После итогов, если вы в числе победителей, выберите «Подарок» или «Компенсация» в течение 3 дней.",
      },
      3: {
        q: "Что с рынком?",
        a1:
          "Раздел «Рынок» — для покупки/продажи карт и аукционов. Минимальная цена — 120% себестоимости. Комиссии: 10% с продавца и 10% с покупателя.",
        a2:
          "1‑го числа рынок закрывается на сутки. Это защищает крафт/итоги от злоупотреблений.",
      },
      4: {
        q: "Чем бесплатные и платные паки отличаются?",
        a1:
          "Бесплатные — только L0 (Common/Rare/Epic) по фиксированной схеме (10 карт в день; на 7‑й день — 15 карт при непрерывной серии).",
        a2: "Платные — дают L1 и выше шансы на быстрый прогресс к L10.",
      },
      5: {
        q: "Что такое «неторгуемая» карта?",
        a1:
          "Это карта, которая помечена как не предназначенная для продажи/покупки на рынке (например, из‑за участия бесплатных карт в крафте или после продажи).",
        a2:
          "Если такая карта участвует в крафте, итоговая карта также получает метку «неторгуемая».",
      },
      6: {
        q: "Где получить помощь?",
        a1:
          "Нажмите «Support» в шапке бота или напишите в наш Telegram‑чат/почту поддержки. Мы ответим как можно скорее.",
      },
    },
  },

  adminUi: {
    title: "Админ-панель",
    subtitle: "JWT + роль ADMIN",
    backToApp: "← В приложение",
    refresh: "Обновить",
    next: "Вперёд",
    toggle: "Переключить",
    csvNoRows: "Нет строк для выгрузки",
    boolean: { yes: "да", no: "нет" },
    menu: {
      dashboard: { label: "Дашборд", description: "Сводка и метрики" },
      users: {
        label: "Пользователи",
        description: "Список, карточка, бан, баланс",
      },
      market: { label: "Рынок", description: "Активные лоты (чтение)" },
      packs: { label: "Паки и цены", description: "Вертикальные цены, акции" },
      giveaways: { label: "Розыгрыши", description: "Список (админ API)" },
      payments: { label: "Финансы", description: "Депозиты, выводы, нагрузка" },
      integrations: {
        label: "Интеграции",
        description: "Рефералки, коллекция, провайдеры",
      },
      audit: { label: "Аудит и экспорт", description: "Планы и CSV" },
    },
    dashboard: {
      title: "Дашборд",
      sourcePrefix: "Данные из",
      error: "Ошибка дашборда. Проверьте токен и права ADMIN.",
      cards: {
        users: "Пользователи",
        banned: "Забанены",
        giftTypes: "Подарков (типы)",
        inventoryRows: "Карт в инвентарях (строк Item)",
        activeGiveaways: "Активных розыгрышей",
        pendingPayouts: "Выводов в очереди",
        depositsCompletedUsd: "Депозитов (completed), сумма USD",
        depositsCompletedUsdValue: "${sum} ({count} шт.)",
      },
      footerNote:
        "Расширенная аналитика по дням, «накрученная» статистика и PDF требуют отдельных моделей в БД и задач — см. раздел «Аудит и экспорт».",
    },
    users: {
      title: "Пользователи",
      loadFailed: "Не удалось загрузить пользователей.",
      totalLine: "Всего в выборке: {total} · лимит {take}, смещение {skip}",
      resetAll: "Обнулить все балансы",
      resetAllConfirm1:
        "ОБНУЛИТЬ баланс ВСЕМ пользователям? Это необратимо для бизнеса.",
      resetAllConfirm2: "Подтвердите ещё раз.",
      searchPlaceholder: "Поиск: telegram, username, UUID",
      search: "Найти",
      table: {
        telegram: "Telegram",
        username: "Username",
        balance: "Баланс",
        inventory: "Инв.",
        createdAt: "Регистрация",
        actions: "Действия",
      },
      actions: {
        card: "Карточка",
        ban: "Бан",
        unban: "Разбан",
        balance: "Баланс",
      },
    },
    prompt: {
      newBalanceUsd: "Новый баланс (USD)",
      invalidNumber: "Некорректное число",
      tonWallet: "TON кошелёк (пусто = не менять)",
      cryptoWallet: "Crypto кошелёк (пусто = не менять)",
      nothingToChange: "Нечего менять",
    },
    userDetail: {
      title: "Карточка пользователя",
      loadError: "Ошибка загрузки",
      deleteConfirm: "Удалить пользователя безвозвратно?",
      fields: {
        id: "ID",
        telegram: "Telegram",
        balance: "Баланс",
        createdAt: "Регистрация",
        referrer: "Реферер (1 ур.)",
        referrals: "Рефералы",
        inventoryCards: "Карт в инвентаре (qty sum)",
      },
      referralsValue: "прямых {direct}, 2 ур. {lvl2}",
      actions: { editWallets: "Изменить кошельки" },
      refLinksTitle: "Именованные ссылки (реф.)",
      depositsTitle: "Депозиты (посл. 100)",
      withdrawalsTitle: "Выводы (посл. 100)",
    },
    market: {
      title: "Рынок (активные лоты)",
      loading: "Загрузка лотов…",
      loadError: "Ошибка загрузки рынка.",
      notePrefix: "Чтение через публичный",
      noteSuffix:
        "Удаление лотов и смена цен из админки — отдельные эндпоинты (в бэклоге).",
      table: {
        card: "Карта",
        level: "Уровень",
        price: "Цена",
        status: "Статус",
        seller: "Продавец",
      },
    },
    packs: {
      title: "Паки и цены коллекции",
      notePrefix: "Базовые цены платных паков заданы в коде бэкенда (",
      noteSuffix:
        "). Скидки — в holiday promotions. Редактирование состава паков и on/off паков — требует миграций / настроек в БД.",
      verticalTitle: "Вертикальные цены (коллекция)",
      holidayTitle: "Праздничные акции на паки",
      table: { level: "Уровень", price: "Цена" },
    },
    giveaways: {
      title: "Розыгрыши",
      notePrefix:
        "Полный CRUD, ручной победитель и шаги — уже частично в",
      noteSuffix: ". Здесь — просмотр JSON.",
    },
    payments: {
      title: "Депозиты и выводы",
      financeLoadTitle: "Финансовая нагрузка (выводы)",
      todayUtc: "Сегодня (UTC)",
      period: "Период",
      requestsCount: "{count} заявок",
      applyPeriod: "Применить период",
      periodHint:
        "Период по умолчанию — последние 30 дней (если даты не заданы).",
      tabs: { payouts: "Выводы", deposits: "Депозиты" },
      exportPayouts: "CSV выводы",
      exportDeposits: "CSV депозиты",
      table: {
        date: "Дата",
        amount: "Сумма",
        status: "Статус",
        userTg: "User TG",
        provider: "Провайдер",
      },
    },
    integrations: {
      title: "Интеграции",
      refSettingsTitle: "Реферальные настройки",
      seedDefaults: "Seed defaults (4% / 2% / $22.50)",
      collectionVisibleTitle: "Коллекция видима",
      collectionVisibleNow: "Сейчас: {value}",
      paymentProvidersTitle: "Платёжные провайдеры (маскировано)",
      paymentProvidersHint:
        "Anypay в схеме сейчас как часть NOWPayments/Telegram и т.д. — уточните в `PaymentProviderKey`. Включение/выключение отдельных шлюзов без миграции пока через env/секреты.",
    },
    audit: {
      title: "Аудит, экспорт, бэкапы",
      li1:
        "— реализовано для пользователей, депозитов и выводов (кнопки в соответствующих разделах).",
      li2Prefix: "— нужны библиотеки (",
      li2Suffix: ") и единый слой отчётов на бэкенде.",
      li3Strong: "Полная история баланса",
      li3:
        "— нет модели ledger; нужна таблица проводок (депозит, покупка, админ-коррекция, вывод).",
      li4Strong: "Бан на срок",
      li4Prefix: "— в БД только ",
      li4Mid: "; для временного бана — поля ",
      li4Suffix: " и проверка в guard.",
      li5Strong: "Ручное создание пользователя",
      li5:
        "— нет потока без Telegram; нужен отдельный endpoint и политика пароля/API-ключа.",
      li6Strong: "Зал славы",
      li6: "— отдельный админ-CRUD поверх текущего сезонного API.",
      li7Strong: "Массовая выдача паков / карт",
      li7Prefix: "— job + очередь + endpoint",
      li8Strong: "Бэкапы в Telegram",
      li8Prefix: "— cron ",
      li8Suffix: " + отправка файла ботом админам (env: chat ids).",
      li9Strong: "Накрученная статистика",
      li9Prefix: "— модель ",
      li9Suffix: " уже есть в Prisma; нужны админ-эндпоинты и UI.",
    },
  },

  craftPageUi: {
    pickGiftFirst: "Сначала выберите подарок в карусели сверху",
    craftTableLoading: "Загружается крафт-стол, подождите секунду…",
    craftTableLoadFailed:
      "Не удалось загрузить стол. Обновите страницу или зайдите в крафт снова.",
    noFreeCells: "На крафт-столе нет свободных ячеек — освободите место",
    placeCardFailed: "Не удалось поставить карту на стол",
    collectionRulesAria: "Правила коллекции",
    collectionTitle: "Коллекция",
    collectionProgress: "Прогресс коллекции",
    collectionProgressRight: "{done} / {total} линий · {pct}%",
    fullCollectionValue: "Полная коллекция = 450$",
    inventoryTitle: "Инвентарь",
    pickGiftHint: "Выберите подарок выше — здесь появятся ваши карты.",
    movedToInventory: "Карты перемещены в инвентарь.",
  },

  toastUi: {
    mustBeUsedWithinProvider: "useToast должен использоваться внутри ToastProvider",
  },

  tonPaymentUi: {
    title: "Пополнение TON",
    tonIconAlt: "TON",
    sendToAddress: "Отправьте {ton} TON на указанный адрес",
    depositAmount: "Сумма пополнения",
    toPay: "К оплате",
    walletAddress: "Адрес кошелька",
    paymentIdLabel: "ID платежа (обязательно в комментарии!)",
    importantWarning:
      "⚠️ Важно: Обязательно укажите ID платежа в комментарии! Без него платеж не зачислится.",
    howItWorksTitle: "ℹ️ Как это работает:",
    howItWorksLi1: "• Отправьте {ton} TON на адрес",
    howItWorksLi2: "• В комментарии укажите ID",
    howItWorksLi3: "• Баланс зачислится за 1-2 минуты",
  },

  shareModalUi: {
    title: "Поделиться пригласительной ссылкой",
    yourLink: "Ваша реферальная ссылка",
    earnTitle: "Зарабатывайте награды!",
    earnLi1: "• 4% с дохода рефералов 1 уровня",
    earnLi2: "• 2% с дохода рефералов 2 уровня",
    earnLi3: "• Неограниченное число рефералов",
    share: "Поделиться ссылкой",
    nativeShare: {
      title: "Присоединяйтесь к MergeVerse",
      text: "Играй в MergeVerse и получай награды!",
      errorLog: "Ошибка шаринга:",
    },
  },

  profileHeaderUi: {
    level: "Уровень {level}",
    cards: "Карты",
    lines: "Линии",
    earned: "Заработано",
  },

  authDebugUi: {
    title: "🔐 Auth Debug",
    statusLabel: "Статус",
    authenticated: "✅ Авторизован",
    notAuthenticated: "❌ Не авторизован",
    loadingLabel: "Загрузка",
    telegramLabel: "Telegram",
    balanceLabel: "Баланс",
    roleLabel: "Роль",
    bannedLabel: "Бан",
    errorLabel: "Ошибка",
    yes: "⏳ Да",
    no: "Нет",
  },

  globalModalsUi: {
    enterFailedFallback: "Не удалось внести карту. Попробуйте позже.",
    giveawayNotActive: "Розыгрыш сейчас не активен. Попробуйте позже.",
    giveawayNotFound: "Розыгрыш не найден.",
    noMatchingL10: "Нет соответствующей карты L10",
    l10MustMatchGift: "Карта L10 должна совпадать с подарком этого розыгрыша.",
    networkError: "Ошибка сети. Проверьте подключение и попробуйте снова.",
    sessionExpired: "Сессия истекла. Войдите в приложение снова.",
  },

  dailyFreePackCardUi: {
    paidPacksTitle: "Платные паки",
    cardsCaps: "{count} КАРТ",
  },

  shopInfoUi: {
    title: "О паках:",
    li1: "• Все карты из бесплатных паков — неторгуемые",
    li2: "• Карты из платных паков можно продать один раз на рынке",
    li3: "• Чем выше пак, тем лучше распределение карт",
  },

  dailyFreePackUi: {
    title: "Ежедневный бесплатный пак",
    subtitle: "Заходите 7 дней подряд, чтобы получить усиленный пак!",
    claim: "Забрать",
  },

  referralCardUi: {
    title: "Реферальная программа",
    invitedLine: "Вы пригласили {count} друзей",
    level1: "4% 1 уровень",
    level2: "2% 2 уровень",
  },

  hallOfFameModalUi: {
    title: "Зал славы",
    cards: "{count} карт",
    footer: "Играйте дальше, чтобы подняться в рейтинге!",
  },

  monthlyBannerUi: {
    title: "НОВЫЙ МЕСЯЦ",
    subtitle: "НОВЫЙ РОЗЫГРЫШ",
    hint: "Участвуй и выигрывай призы!",
    cta: "УЧАСТВОВАТЬ",
    timeLeft: "До конца: 2д 15ч",
  },

  promoBannerUi: {
    events: "ИВЕНТЫ",
  },

  marketInfoUi: {
    cardsTitle: "Правила рынка (карты)",
    cardsLi1: "Торгуются только карты уровня L5 и выше.",
    cardsLi2: "Цена фиксирована: 150% от базовой стоимости.",
    cardsLi3: "Продавец получает 90% от базовой стоимости.",
    cardsLi4: "После покупки карта становится неторгуемой (NT).",
    cardsLi5: "Каждая карта — не более одной продажи на рынке.",
    exchangeTitle: "Обмен",
    exchangeLi1: "Только Common/Rare, L1–L4, торгуемые.",
    exchangeLi2: "Награда: случайная Epic выбранного уровня (NT).",
    exchangeLi3: "Нужна суммарная базовая стоимость ≥ 150% базы Epic цели.",
    exchangeLi4: "Излишек не возвращается.",
  },

  giveawayHeaderUi: {
    monthlyGiveaway: "{month} розыгрыш",
    entries: "Заявок",
  },

  entriesListUi: {
    emptyTitle: "Пока нет заявок",
    emptyBody: "Внесите вашу карту уровня 10 и станьте первым участником!",
    title: "Последние заявки ({count})",
  },

  profilePageUi: {
    tabs: { referrals: "Реф.система", activity: "Активность" },
    activityLoadFailed: "Не удалось загрузить активность. Попробуйте позже.",
  },

  collectionPageUi: {
    title: "Коллекция",
    progressLine: "Прогресс: {pct}% • Сброс через 5д 12ч",
    filterAll: "Все",
    rewardReady: "доступно",
    rewardLocked: "недоступно",
    giftRowRewardAria: "Награда за подарок: {gift} ({status})",
    levelRewardAria: "Награда за уровень: L{level} ({status})",
  },

  collectionGiftsUi: {
    1: "Острый язык",
    2: "Знак Westside",
    3: "Испуганный кот",
    4: "Лампа джинна",
    5: "Связанное кольцо",
    6: "Перстень с камнем",
    7: "Волшебное зелье",
    8: "Ионный камень",
    9: "Мини-Оскар",
    10: "Флакон духов",
    11: "Мешок с лутом",
    12: "Астральный осколок",
    13: "Браслет из гвоздя",
    14: "Кирпич ремесленника",
    15: "Героический шлем",
    16: "Могучая рука",
    17: "Драгоценный персик",
    18: "Кепка Дурова",
    19: "Медальон-сердце",
    20: "Плюшевый Пепе",
  },

  extendedHofUi: {
    tabs: { current: "Текущий цикл", history: "Прошлые циклы" },
    daysRemaining: "До конца цикла: {days} дн.",
    cyclesListTitle: "Список циклов",
    winnersTitle: "Победители",
    noCompletedCycles: "Завершённых циклов пока нет.",
    cycleTopsTitle: "Топы цикла",
    winnersAfterCycle: "Победители появятся после завершения текущего цикла.",
  },

  giftInventoryUi: {
    title: "Ваши карты",
    embeddedTitle: "Доступные для крафта карты",
    loadFailed: "Не удалось загрузить коллекцию",
    emptyTitle: "У вас пока нет карт",
    emptyBody: "Откройте паки, чтобы получить первые карты!",
  },

  packsPreviewUi: {
    title: "Паки",
    allPacks: "Все паки",
    cardsCount: "{count} карт",
  },

  packsUi: {
    free: {
      dailyName: "Ежедневный бесплатный пак",
      dailyDesc: "7× Common L0, 2× Rare L0, 1× Epic L0",
      weeklyName: "Усиленный пак (7-й день стрика)",
      weeklyDesc: "9× Common L0, 4× Rare L0, 2× Epic L0",
    },
    premium: {
      commonName: "Common Pack",
      commonDesc: "10× L1 Common, 5× L1 Rare",
      rareName: "Rare Pack",
      rareDesc: "12× L1 Rare, 3× L1 Epic",
      epicName: "Epic Pack",
      epicDesc: "13× L1 Epic, 2× L1 Legendary",
      legendaryName: "Legendary Pack",
      legendaryDesc: "14× L1 Legendary, 1× L1 Mythic",
    },
  },
} as const;
