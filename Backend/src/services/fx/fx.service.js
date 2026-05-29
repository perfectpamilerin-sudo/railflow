const usdRates = {
  USD: 1,
  USDC: 1,
  GBP: 0.79,
  EUR: 0.92,
  NGN: 1650,
  PHP: 56.2,
  INR: 83.7,
  CNY: 7.26,
  MXN: 17.4,
  AED: 3.67,
  KES: 130,
};

export const fxService = {
  async getRate({ fromCurrency, toCurrency }) {
    const from = fromCurrency.toUpperCase();
    const to = toCurrency.toUpperCase();

    if (!usdRates[from] || !usdRates[to]) {
      return null;
    }

    const rate = usdRates[to] / usdRates[from];

    return {
      fromCurrency: from,
      toCurrency: to,
      rate: Number(rate.toFixed(6)),
      provider: "railflow-mock-fx",
      asOf: new Date().toISOString(),
    };
  },
};
