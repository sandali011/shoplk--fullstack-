import { createContext, useContext, useReducer, useEffect, useCallback } from "react";
import {
  savePendingCartItem,
  getPendingCartItem,
  clearPendingCartItem,
} from "../utils/pendingCart";

const CartContext = createContext(null);

function cartReducer(state, action) {
  switch (action.type) {
    case "ADD": {
      const addQty = Math.max(1, Number(action.qty) || 1);
      const maxStock =
        typeof action.product.stock === "number" && action.product.stock > 0
          ? action.product.stock
          : Infinity;

      const exists = state.find((item) => item.id === action.product.id);
      if (exists) {
        return state.map((item) => {
          if (item.id !== action.product.id) return item;
          const limit =
            typeof action.product.stock === "number"
              ? action.product.stock
              : typeof item.stock === "number"
              ? item.stock
              : Infinity;
          return {
            ...item,
            stock: action.product.stock ?? item.stock,
            qty: Math.min(limit, item.qty + addQty),
          };
        });
      }

      return [...state, { ...action.product, qty: Math.min(maxStock, addQty) }];
    }
    case "CHANGE_QTY":
      return state
        .map((item) => {
          if (item.id !== action.id) return item;
          const limit = typeof item.stock === "number" && item.stock > 0 ? item.stock : Infinity;
          return { ...item, qty: Math.min(limit, item.qty + action.amount) };
        })
        .filter((item) => item.qty > 0);
    case "REMOVE":
      return state.filter((item) => item.id !== action.id);
    case "CLEAR":
      return [];
    default:
      return state;
  }
}

function loadCart() {
  try {
    return JSON.parse(localStorage.getItem("cart")) || [];
  } catch {
    return [];
  }
}

export function CartProvider({ children }) {
  const [cart, dispatch] = useReducer(cartReducer, [], loadCart);

  useEffect(() => {
    localStorage.setItem("cart", JSON.stringify(cart));
  }, [cart]);

  const savePendingItem = useCallback((product, qty = 1) => {
    savePendingCartItem(product, qty);
  }, []);

  const consumePendingItem = useCallback(() => {
    const pending = getPendingCartItem();
    if (!pending?.product) return false;
    clearPendingCartItem();
    dispatch({
      type: "ADD",
      product: pending.product,
      qty: pending.qty || 1,
    });
    return true;
  }, []);

  const totalItems = cart.reduce((sum, item) => sum + item.qty, 0);
  const totalPrice = cart.reduce((sum, item) => sum + item.price * item.qty, 0);

  return (
    <CartContext.Provider
      value={{
        cart,
        dispatch,
        totalItems,
        totalPrice,
        savePendingItem,
        consumePendingItem,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  return useContext(CartContext);
}
