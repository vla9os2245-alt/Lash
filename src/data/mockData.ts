import { Client, Service, Appointment, InventoryItem } from '../types';

export const INITIAL_SERVICES: Service[] = [
  {
    id: 's-1',
    name: 'Класичне нарощування',
    price: 800,
    duration: 120,
    category: 'Вії',
    materialsRequired: [
      { inventoryId: 'i-1', quantity: 0.1 }, // Glue
      { inventoryId: 'i-2', quantity: 0.05 }, // Lash tray
      { inventoryId: 'i-3', quantity: 2 }, // Patches
      { inventoryId: 'i-4', quantity: 2 }, // Microbrushes
    ]
  },
  {
    id: 's-2',
    name: 'Об’ємне нарощування 2D',
    price: 1000,
    duration: 150,
    category: 'Вії',
    materialsRequired: [
      { inventoryId: 'i-1', quantity: 0.1 },
      { inventoryId: 'i-2', quantity: 0.1 },
      { inventoryId: 'i-3', quantity: 2 },
      { inventoryId: 'i-4', quantity: 2 },
    ]
  },
  {
    id: 's-3',
    name: 'Об’ємне нарощування 3D',
    price: 1200,
    duration: 180,
    category: 'Вії',
    materialsRequired: [
      { inventoryId: 'i-1', quantity: 0.15 },
      { inventoryId: 'i-2', quantity: 0.15 },
      { inventoryId: 'i-3', quantity: 2 },
      { inventoryId: 'i-4', quantity: 2 },
    ]
  },
  {
    id: 's-4',
    name: 'Голлівудський об’єм (Mega Volume)',
    price: 1500,
    duration: 210,
    category: 'Вії',
    materialsRequired: [
      { inventoryId: 'i-1', quantity: 0.2 },
      { inventoryId: 'i-2', quantity: 0.25 },
      { inventoryId: 'i-3', quantity: 2 },
      { inventoryId: 'i-4', quantity: 3 },
    ]
  },
  {
    id: 's-5',
    name: 'Ламінування та ботокс вій',
    price: 750,
    duration: 75,
    category: 'Вії',
    materialsRequired: [
      { inventoryId: 'i-5', quantity: 1 }, // Lash Lamination kit
      { inventoryId: 'i-3', quantity: 2 },
    ]
  },
  {
    id: 's-6',
    name: 'Оформлення та фарбування брів',
    price: 450,
    duration: 45,
    category: 'Брови',
    materialsRequired: [
      { inventoryId: 'i-4', quantity: 2 },
    ]
  }
];

export const INITIAL_CLIENTS: Client[] = [
  {
    id: 'c-1',
    name: 'Катерина Морозова',
    phone: '+380 (50) 234-56-78',
    messenger: '@katya_moroz',
    allergies: 'Чутливість до випарів клею на основі ціанакрилату',
    lashCard: {
      curl: 'D',
      thickness: '0.07',
      lengths: '8-13 мм',
      effect: 'Лисячий (Fox)',
      notes: 'Схема: 8-9-10-11-12-13. Робимо плавний перехід, на зовнішньому куточку 11-10.',
      glueBrand: 'Enigma Cosmos'
    },
    notes: 'Любить каву з вівсяним молоком. Постійний клієнт, приходить кожні 4 тижні.',
    createdAt: '2026-02-15'
  },
  {
    id: 'c-2',
    name: 'Ганна Кузнецова',
    phone: '+380 (67) 987-65-43',
    messenger: 't.me/anya_kuz',
    allergies: 'Немає',
    lashCard: {
      curl: 'C',
      thickness: '0.10',
      lengths: '9-12 мм',
      effect: 'Натуральний (Natural)',
      notes: 'Класична схема для натурального ефекту. Довжини: 9, 10, 11, 12, 11.',
      glueBrand: 'Barbara Effect'
    },
    notes: 'Вважає за краще тишу під час процедури. Примхливі вії в анагені.',
    createdAt: '2026-03-10'
  },
  {
    id: 'c-3',
    name: 'Марія Соколова',
    phone: '+380 (63) 345-12-89',
    messenger: '@masha_sokola',
    allergies: 'Немає',
    lashCard: {
      curl: 'M',
      thickness: '0.07',
      lengths: '7-12 мм',
      effect: 'Ляльковий (Doll)',
      notes: 'Вигин М підходить ідеально під її розріз очей. Максимальна довжина в центрі.',
      glueBrand: 'Enigma Cosmos'
    },
    notes: 'Зазвичай запізнюється на 5-10 хвилин. Попереджати заздалегідь.',
    createdAt: '2026-05-01'
  },
  {
    id: 'c-4',
    name: 'Валерія Васильєва',
    phone: '+380 (93) 777-44-11',
    messenger: 't.me/lera_vasil',
    allergies: 'Алергія на колагенові патчі (замінюємо паперовим скотчем)',
    lashCard: {
      curl: 'CC',
      thickness: '0.07',
      lengths: '9-14 мм',
      effect: 'Мокрий (Wet)',
      notes: 'Ефект мокрих вій. Не розкриваємо пучки. Чергуємо довжини 9, 11, 13, 14.',
      glueBrand: 'Enigma Cosmos'
    },
    notes: 'Балакуча, любить розповідати про подорожі.',
    createdAt: '2026-05-20'
  },
  {
    id: 'c-5',
    name: 'Ольга Федорова',
    phone: '+380 (95) 555-55-22',
    messenger: '@olga_lash_love',
    allergies: 'Немає',
    lashCard: {
      curl: 'L',
      thickness: '0.10',
      lengths: '8-12 мм',
      effect: 'Білячий (Squirrel)',
      notes: 'Різкий перехід до довгих вій перед зовнішнім кутом.',
      glueBrand: 'Barbara Effect'
    },
    notes: 'Новий клієнт від Катерини.',
    createdAt: '2026-06-10'
  }
];

export const INITIAL_INVENTORY: InventoryItem[] = [
  {
    id: 'i-1',
    name: 'Клей Enigma Cosmos 5мл',
    category: 'Клей',
    quantity: 1.4, // 1.4 ml left
    minQuantity: 2.0, // Alert because we need at least 2ml backup
    unit: 'мл',
    notes: 'Термін придатності після відкриття - 2 місяці. Відкрито: 10 травня.'
  },
  {
    id: 'i-1-alt',
    name: 'Клей Barbara Effect 5мл',
    category: 'Клей',
    quantity: 4.5,
    minQuantity: 1.5,
    unit: 'мл',
    notes: 'Відкрито: 1 червня. Чудове носіння.'
  },
  {
    id: 'i-2',
    name: 'Вії мікс Enigma D 0.07',
    category: 'Вії',
    quantity: 3, // 3 full lines/boxes equivalent
    minQuantity: 2,
    unit: 'уп',
    notes: 'Найбільш популярний вигин.'
  },
  {
    id: 'i-2-c',
    name: 'Вії мікс Enigma C 0.10',
    category: 'Вії',
    quantity: 1, // 1 pad left. Alert!
    minQuantity: 2,
    unit: 'уп',
    notes: 'Майже закінчилися.'
  },
  {
    id: 'i-3',
    name: 'Патчі гідрогелеві (колагенові)',
    category: 'Витратні матеріали',
    quantity: 45,
    minQuantity: 20,
    unit: 'патч',
    notes: 'Упаковки по 50 пар.'
  },
  {
    id: 'i-4',
    name: 'Мікробраші дерев’яні',
    category: 'Витратні матеріали',
    quantity: 120,
    minQuantity: 50,
    unit: 'шт',
    notes: 'Використовуються для знежирювача та ремувера.'
  },
  {
    id: 'i-5',
    name: 'Набір складів для ламінування (Lash Lami)',
    category: 'Препарати',
    quantity: 6,
    minQuantity: 5,
    unit: 'шт',
    notes: 'Склади 1, 2, 3.'
  },
  {
    id: 'i-6',
    name: 'Знежирювач Lovely з ароматом дині',
    category: 'Препарати',
    quantity: 12,
    minQuantity: 5,
    unit: 'мл',
    notes: 'Витрата ~0.2мл на процедуру.'
  },
  {
    id: 'i-7',
    name: 'Ремувер гелевий Barbara 15г',
    category: 'Препарати',
    quantity: 10,
    minQuantity: 5,
    unit: 'мл',
    notes: 'Для дбайливого зняття.'
  }
];

// Based on today's target date: 2026-06-17
export const INITIAL_APPOINTMENTS: Appointment[] = [
  // Yesterday (completed)
  {
    id: 'a-1',
    clientId: 'c-2',
    serviceId: 's-1',
    date: '2026-06-16',
    time: '11:00',
    duration: 120,
    price: 800,
    status: 'completed',
    notes: 'Відмінне зчеплення вій. Зробили натуральний ефект.',
    materialsDeducted: true
  },
  {
    id: 'a-2',
    clientId: 'c-5',
    serviceId: 's-2',
    date: '2026-06-16',
    time: '15:00',
    duration: 150,
    price: 1000,
    status: 'completed',
    notes: 'Перший візит Ольги, білячий ефект. Дуже задоволена.',
    materialsDeducted: true
  },
  // Today's appointments (2026-06-17)
  {
    id: 'a-3',
    clientId: 'c-1',
    serviceId: 's-3',
    date: '2026-06-17',
    time: '10:00',
    duration: 180,
    price: 1200,
    status: 'completed',
    notes: 'Катерині зробили мега-густі 3D. Відчула невелику сльозотечу від клею Enigma Cosmos, закрапали краплі.',
    materialsDeducted: true
  },
  {
    id: 'a-4',
    clientId: 'c-3',
    serviceId: 's-2',
    date: '2026-06-17',
    time: '14:00',
    duration: 150,
    price: 1000,
    status: 'planned',
    notes: 'Нагадати за 30 хвилин, якщо не прийде. Очікується запізнення.',
    materialsDeducted: false
  },
  {
    id: 'a-5',
    clientId: 'c-4',
    serviceId: 's-5',
    date: '2026-06-17',
    time: '17:30',
    duration: 75,
    price: 750,
    status: 'planned',
    notes: 'Замість патчів наклеїти паперовий скотч! Алергія на колаген!',
    materialsDeducted: false
  },
  // Tomorrow & future
  {
    id: 'a-6',
    clientId: 'c-2',
    serviceId: 's-6',
    date: '2026-06-18',
    time: '10:00',
    duration: 45,
    price: 450,
    status: 'planned',
    notes: 'Запис тільки на фарбування та корекцію брів.',
    materialsDeducted: false
  },
  {
    id: 'a-7',
    clientId: 'c-5',
    serviceId: 's-1',
    date: '2026-06-18',
    time: '12:00',
    duration: 120,
    price: 800,
    status: 'planned',
    notes: 'Корекція вій на класику для її подруги (записана Ольга, але прийде її колега Тетяна. Переоформимо при зустрічі).',
    materialsDeducted: false
  },
  {
    id: 'a-8',
    clientId: 'c-1',
    serviceId: 's-2',
    date: '2026-06-22',
    time: '11:00',
    duration: 150,
    price: 1000,
    status: 'planned',
    notes: 'Повторний плановий запис.',
    materialsDeducted: false
  }
];
