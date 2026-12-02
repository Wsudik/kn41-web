// Централізоване бізнес-правило класифікації шуму.
// Межі 55 і 70 записані ЛИШЕ тут — інші модулі їх імпортують.
export const NOISE_LIMITS = Object.freeze({
  normalMax: 55,   // до 55 dB включно — normal
  warningMax: 70   // понад 55 і до 70 dB включно — warning; понад 70 — critical
});

// Фізично допустимий діапазон значень, які може повернути датчик
export const VALID_RANGE = Object.freeze({
  min: 0,
  max: 200
});
