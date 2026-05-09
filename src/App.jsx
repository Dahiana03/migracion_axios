import { useEffect, useMemo, useState } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';

import AdminRoute from './components/guards/AdminRoute';
import ProtectedRoute from './components/guards/ProtectedRoute';
import Footer from './components/layout/Footer';
import Header from './components/layout/Header';
import { API_URL } from './config';
import useAuth from './hooks/useAuth';
import OrderDetail from './pages/account/OrderDetail';
import UserOrders from './pages/account/UserOrders';
import UserProfile from './pages/account/UserProfile';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminProducts from './pages/admin/AdminProducts';
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import Unauthorized from './pages/auth/Unauthorized';
import Cart from './pages/shop/Cart';
import CategoryProducts from './pages/shop/CategoryProducts';
import Checkout from './pages/shop/Checkout';
import Home from './pages/shop/Home';
import OrderConfirmation from './pages/shop/OrderConfirmation';
import ProductList from './pages/shop/ProductList';
import './App.css';

// Convierte un item del CartResponse del backend al shape que usa el frontend
function mapCartItem(item) {
  return {
    id: item.productId,
    cartItemId: item.id,
    name: item.name,
    image: item.image,
    price: item.unitPrice,
    quantity: item.quantity,
    productStock: item.productStock,
  };
}

function App() {
  const { currentUser, token, login } = useAuth();
  const [cartItems, setCartItems] = useState([]);
  const [latestOrder, setLatestOrder] = useState(null);

  // Crea sesión guest cuando no hay token (usuario anónimo)
  useEffect(() => {
    if (token) return;
    fetch(`${API_URL}/auth/guest-session`, { method: 'POST' })
      .then((res) => res.json())
      .then((data) => login(data))
      .catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Recarga el carrito cuando el usuario se autentica
  useEffect(() => {
    if (!token) return;
    fetch(`${API_URL}/cart/me`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data.items)) {
          setCartItems(data.items.map(mapCartItem));
        }
      })
      .catch(() => {});
  }, [token]);

  const handleAddToCart = async (product) => {
    if (!token) return;
    try {
      const res = await fetch(`${API_URL}/cart/items`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ productId: product.id, quantity: 1 }),
      });
      const data = await res.json();
      if (res.ok && Array.isArray(data.items)) {
        setCartItems(data.items.map(mapCartItem));
      }
    } catch {
      // Error de red — no actualiza el estado local
    }
  };

  const handleUpdateCartItemQuantity = async (productId, nextQuantity) => {
    if (!token) return;
    try {
      const res = await fetch(`${API_URL}/cart/items/${productId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ quantity: Math.max(1, nextQuantity) }),
      });
      const data = await res.json();
      if (res.ok && Array.isArray(data.items)) {
        setCartItems(data.items.map(mapCartItem));
      }
    } catch {
      // Error de red
    }
  };

  const handleRemoveCartItem = async (productId) => {
    if (!token) return;
    try {
      const res = await fetch(`${API_URL}/cart/items/${productId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (res.ok && Array.isArray(data.items)) {
        setCartItems(data.items.map(mapCartItem));
      }
    } catch {
      // Error de red
    }
  };

  const handleClearCart = async () => {
    if (!token) return;
    try {
      await fetch(`${API_URL}/cart/items`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      setCartItems([]);
    } catch {
      // Error de red
    }
  };

  // Recibe el OrderResponse del backend desde Checkout
  const handleCompleteCheckout = (order) => {
    setLatestOrder(order);
    setCartItems([]);
  };

  const handleBackHomeAfterOrder = () => setLatestOrder(null);

  const cartItemCount = useMemo(
    () => cartItems.reduce((total, item) => total + item.quantity, 0),
    [cartItems]
  );

  return (
    <div className="app">
      <Header user={currentUser} cartItemCount={cartItemCount} />

      <main className="main">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route
            path="/category/:categoryId"
            element={<CategoryProducts cartItems={cartItems} onAddToCart={handleAddToCart} />}
          />
          <Route
            path="/products"
            element={<ProductList cartItems={cartItems} onAddToCart={handleAddToCart} />}
          />
          <Route
            path="/cart"
            element={
              <Cart
                cartItems={cartItems}
                onUpdateQuantity={handleUpdateCartItemQuantity}
                onRemoveItem={handleRemoveCartItem}
                onClearCart={handleClearCart}
              />
            }
          />
          <Route
            path="/checkout"
            element={
              <ProtectedRoute>
                <Checkout
                  cartItems={cartItems}
                  user={currentUser}
                  onCompleteCheckout={handleCompleteCheckout}
                />
              </ProtectedRoute>
            }
          />
          <Route
            path="/order-confirmation"
            element={
              <OrderConfirmation order={latestOrder} onBackHome={handleBackHomeAfterOrder} />
            }
          />
          <Route
            path="/user/profile"
            element={
              <ProtectedRoute>
                <UserProfile />
              </ProtectedRoute>
            }
          />
          <Route
            path="/user/orders"
            element={
              <ProtectedRoute>
                <UserOrders />
              </ProtectedRoute>
            }
          />
          <Route
            path="/user/orders/:orderId"
            element={
              <ProtectedRoute>
                <OrderDetail />
              </ProtectedRoute>
            }
          />
          <Route path="/access-denied" element={<Unauthorized />} />
          <Route
            path="/admin"
            element={
              <AdminRoute>
                <AdminDashboard />
              </AdminRoute>
            }
          />
          <Route
            path="/admin/products"
            element={
              <AdminRoute>
                <AdminProducts />
              </AdminRoute>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>

      <Footer />
    </div>
  );
}

export default App;
