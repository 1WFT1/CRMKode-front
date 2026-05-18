// src/app/constants/settings.constants.ts

// Настройки прогноза по умолчанию
export const DEFAULT_FORECAST_SETTINGS = {
  kpCoefficient: 0.3,
  negotiationCoefficient: 0.6
};

// Настройки зависших сделок по умолчанию
export const DEFAULT_STALLED_SETTINGS = {
  newLeadMaxDays: 2,
  inWorkMaxDays: 7,
  kpSentMaxDays: 14,
  negotiationsMaxDays: 30,
  invoiceSentMaxDays: 14
};

// Настройки статуса по умолчанию
export const DEFAULT_STATUS = {
  name: '',
  orderNumber: 1,
  colorHex: '#808080',
  maxDays: null,
  isTerminal: false
};