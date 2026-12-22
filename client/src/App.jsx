import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { CartProvider } from "./context/CartContext";
import { AuthProvider } from "./context/AuthContext";
import { ThemeProvider } from "./context/ThemeContext";
import { Toaster } from "react-hot-toast";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import ProtectedRoute from "./components/ProtectedRoute";
import RecentlyViewedTracker from "./components/RecentlyViewedTracker";
import CookieConsent from "./components/CookieConsent";
import Home from "./pages/Home";
import Shop from "./pages/Shop";
import About from "./pages/About";
import Contact from "./pages/Contact";
import Login from "./pages/Login";
import Register from "./pages/Register";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";
import Cart from "./pages/Cart";
import ProductDetails from "./pages/ProductDetails";
import Checkout from "./pages/Checkout";
import Success from "./pages/Success";
import Cancel from "./pages/Cancel";
import History from "./pages/History.jsx";
import Clear from "./pages/Clear";
import UpdateProfile from "./pages/UpdateProfile";
import PaymentMethods from "./pages/PaymentMethods";
import WalletPay from "./pages/WalletPay";
import WalletHistory from "./pages/WalletHistory";
import Wallet from "./pages/Wallet";
import Profile from "./pages/Profile";
import Wishlist from "./pages/Wishlist";
import AdminDashboard from "./pages/AdminDashboard";
import FAQ from "./pages/FAQ";
import Returns from "./pages/Returns";
import Privacy from "./pages/Privacy";
import Shipping from "./pages/Shipping";
import Careers from "./pages/Careers";
import Terms from "./pages/Terms";
import NotFound from "./pages/NotFound";
import "./DarkMode.css";
import "./Logo.css";

export default function App() {
  return (
    <ThemeProvider>
      <CartProvider>
        <AuthProvider>
          <Toaster
            position="top-center"
            reverseOrder={false}
            toastOptions={{
              duration: 3200,
              style: {
                background: "var(--bg-surface)",
                color: "var(--text-main)",
                border: "1px solid var(--border)",
                boxShadow: "var(--shadow)",
                borderRadius: "8px",
                padding: "11px 15px",
                fontSize: "0.9rem",
                maxWidth: "420px",
              },
              success: {
                iconTheme: { primary: "#15803d", secondary: "#fff" },
              },
              error: {
                iconTheme: { primary: "#dc2626", secondary: "#fff" },
              },
            }}
          />
          <BrowserRouter>
            <Navbar />
            <RecentlyViewedTracker />
            <main className="app-main">
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/shop" element={<Shop />} />
                <Route path="/about" element={<About />} />
                <Route path="/contact" element={<Contact />} />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route path="/forgot-password" element={<ForgotPassword />} />
                <Route path="/reset-password/:resetToken" element={<ResetPassword />} />
                <Route path="/cart" element={<Cart />} />
                <Route path="/product/:id" element={<ProductDetails />} />
                <Route path="/checkout" element={<Checkout />} />
                <Route path="/success" element={<Success />} />
                <Route path="/cancel" element={<Cancel />} />
                <Route path="/clear" element={<Clear />} />
                <Route path="/faq" element={<FAQ />} />
                <Route path="/returns" element={<Returns />} />
                <Route path="/privacy" element={<Privacy />} />
                <Route path="/shipping" element={<Shipping />} />
                <Route path="/terms" element={<Terms />} />
                <Route path="/careers" element={<Careers />} />

                <Route path="/history" element={<ProtectedRoute><History /></ProtectedRoute>} />
                <Route path="/update-profile" element={<ProtectedRoute><UpdateProfile /></ProtectedRoute>} />
                <Route path="/payment-methods" element={<ProtectedRoute><PaymentMethods /></ProtectedRoute>} />
                <Route path="/wallet-pay" element={<ProtectedRoute><WalletPay /></ProtectedRoute>} />
                <Route path="/wallet-history" element={<ProtectedRoute><WalletHistory /></ProtectedRoute>} />
                <Route path="/wallet" element={<ProtectedRoute><Wallet /></ProtectedRoute>} />
                <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
                <Route path="/wishlist" element={<ProtectedRoute><Wishlist /></ProtectedRoute>} />
                <Route
                  path="/admin"
                  element={
                    <ProtectedRoute adminOnly={true}>
                      <AdminDashboard />
                    </ProtectedRoute>
                  }
                />
                <Route path="*" element={<NotFound />} />
              </Routes>
            </main>
            <Footer />
            <CookieConsent />
          </BrowserRouter>
        </AuthProvider>
      </CartProvider>
    </ThemeProvider>
  );
}
