import { createContext, useContext } from "react";
import { useLocalStorage } from "../hooks/useLocalStorage";

const CurrencyContext = createContext(null);

const LKR_RATE = 300;

export function CurrencyProvider({ children }) {
  const [currency, setCurrency] = useLocalStorage("shoplk_currency", "USD");

  function formatPrice(usdAmount) {
    const num = Number(usdAmount) || 0;
    if (currency === "LKR") {
      const lkrValue = Math.round(num * LKR_RATE);
      return `Rs. ${lkrValue.toLocaleString("en-US")}`;
    }
    return `$${num.toFixed(2)}`;
  }

  return (
    <CurrencyContext.Provider value={{ currency, setCurrency, formatPrice, lkrRate: LKR_RATE }}>
      {children}
    </CurrencyContext.Provider>
  );
}

export function useCurrency() {
  return useContext(CurrencyContext);
}
