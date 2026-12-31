(() => {
  const locale = "en-MY";
  const currency = "MYR";
  const currencyFormatter = new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  const currencyPart = currencyFormatter
    .formatToParts(0)
    .find((part) => part.type === "currency");

  if (!currencyPart) {
    throw new Error("The Malaysian Ringgit currency label is unavailable.");
  }

  window.aurumLocalization = Object.freeze({
    country: "MY",
    currency,
    currencyLabel: currencyPart.value,
    locale,
    timeZone: "Asia/Kuala_Lumpur",
    formatCurrency(amount) {
      if (typeof amount !== "number" || !Number.isFinite(amount)) {
        throw new TypeError("Currency amounts must be finite numbers.");
      }
      return currencyFormatter.format(amount);
    },
  });
})();
