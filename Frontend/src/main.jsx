import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import App from "./App.jsx";
import Login from "./pages/Login.jsx";
import Signup from "./pages/Signup.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import MainLayout from "./layouts/MainLayout.jsx";
import Wallets from "./pages/Wallets.jsx";
import Send from "./pages/Send.jsx";
import Recipients from "./pages/Recipients.jsx";
import Transfers from "./pages/Transfers.jsx";
import TransferDetail from "./pages/TransferDetail.jsx";
import { AuthProvider } from "./context/AuthContext";
import { AppStateProvider } from "./context/AppState";
import ProtectedRoute from "./components/ProtectedRoute";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <AuthProvider>
      <AppStateProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<App />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/dashboard" element={<ProtectedRoute><MainLayout><Dashboard /></MainLayout></ProtectedRoute>} />
          <Route path="/wallets" element={<ProtectedRoute><MainLayout><Wallets /></MainLayout></ProtectedRoute>} />
          <Route path="/send" element={<ProtectedRoute><MainLayout><Send /></MainLayout></ProtectedRoute>} />
          <Route path="/recipients" element={<ProtectedRoute><MainLayout><Recipients /></MainLayout></ProtectedRoute>} />
          <Route path="/transfers" element={<ProtectedRoute><MainLayout><Transfers /></MainLayout></ProtectedRoute>} />
          <Route path="/transfers/:id" element={<ProtectedRoute><MainLayout><TransferDetail /></MainLayout></ProtectedRoute>} />
        </Routes>
      </BrowserRouter>
      </AppStateProvider>
    </AuthProvider>
  </StrictMode>
);
