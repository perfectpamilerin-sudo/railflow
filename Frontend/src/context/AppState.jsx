import React, { createContext, useContext, useReducer } from "react";
import { api } from "../api/client.js";

const initialState = { wallets: [], recipients: [], transfers: [] };

function reducer(state, action) {
  switch (action.type) {
    case "setWallets": return { ...state, wallets: action.payload };
    case "setRecipients": return { ...state, recipients: action.payload };
    case "setTransfers": return { ...state, transfers: action.payload };
    case "addRecipient": return { ...state, recipients: [action.payload, ...state.recipients] };
    case "addTransfer": return { ...state, transfers: [action.payload, ...state.transfers] };
    default: return state;
  }
}

const AppStateContext = createContext(null);

export function AppStateProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState);

  const loadWallets = async () => {
    const data = await api.wallets();
    const arr = Array.isArray(data) ? data : data?.wallets || [];
    dispatch({ type: "setWallets", payload: arr });
    return arr;
  };

  const loadRecipients = async () => {
    const data = await api.recipients();
    const arr = Array.isArray(data) ? data : data?.recipients || [];
    dispatch({ type: "setRecipients", payload: arr });
    return arr;
  };

  const loadTransfers = async () => {
    const data = await api.transfers();
    const arr = Array.isArray(data) ? data : data?.transfers || [];
    dispatch({ type: "setTransfers", payload: arr });
    return arr;
  };

  const addRecipient = (r) => dispatch({ type: "addRecipient", payload: r });
  const addTransfer = (t) => dispatch({ type: "addTransfer", payload: t });

  return (
    <AppStateContext.Provider value={{ state, dispatch, loadWallets, loadRecipients, loadTransfers, addRecipient, addTransfer }}>
      {children}
    </AppStateContext.Provider>
  );
}

export function useAppState() {
  const ctx = useContext(AppStateContext);
  if (!ctx) throw new Error("useAppState must be used within AppStateProvider");
  return ctx;
}
