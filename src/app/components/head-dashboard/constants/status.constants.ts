// src/app/constants/status.constants.ts

// Порядок статусов в воронке
export const STATUS_ORDER = [
  'Новый лид',
  'В работе',
  'КП отправлено',
  'Переговоры',
  'Счёт выставлен',
  'Сделка закрыта (успех)'
];

// Цвета статусов для CSS классов
export const STATUS_COLORS: Record<string, string> = {
  'Новый лид': 'status-new',
  'В работе': 'status-work',
  'КП отправлено': 'status-work',
  'Переговоры': 'status-work',
  'Счёт выставлен': 'status-work',
  'Сделка закрыта (успех)': 'status-success',
  'Сделка закрыта (проигрыш)': 'status-lost'
};

// Лимиты для зависших сделок (по умолчанию)
export const DEFAULT_STALLED_LIMITS: Record<string, number> = {
  'Новый лид': 2,
  'В работе': 7,
  'КП отправлено': 14,
  'Переговоры': 30,
  'Счёт выставлен': 14
};