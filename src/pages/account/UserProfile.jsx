import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import { API_URL } from '../../config';
import useAuth from '../../hooks/useAuth';
import { formatCOP } from '../../utils/formatCOP';

import styles from './UserProfile.module.css';

function UserProfile() {
  const navigate = useNavigate();
  const { currentUser, token } = useAuth();
  const [profile, setProfile] = useState(null);
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    if (!token) return;

    fetch(`${API_URL}/auth/me`, { headers: { Authorization: `Bearer ${token}` } })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => setProfile(data))
      .catch(() => {});

    fetch(`${API_URL}/orders/me`, { headers: { Authorization: `Bearer ${token}` } })
      .then((res) => res.json())
      .then((data) => setOrders(Array.isArray(data) ? data : []))
      .catch(() => {});
  }, [token]);

  const orderSummary = useMemo(() => {
    const totalOrders = orders.length;
    const totalSpent = orders.reduce((sum, o) => sum + (o.totals?.total ?? 0), 0);
    const lastOrder = orders[0] ?? null;
    return { totalOrders, totalSpent, lastOrder };
  }, [orders]);

  const displayProfile = profile ?? {
    fullName: currentUser?.fullName ?? 'Invitado',
    email: currentUser?.email ?? 'Sin correo',
    role: currentUser?.role ?? 'CUSTOMER',
    phone: currentUser?.phone ?? 'Sin teléfono',
  };

  return (
    <section className={styles.container}>
      <header className={styles.header}>
        <div>
          <h1 className={styles.title}>Mi cuenta</h1>
          <p className={styles.subtitle}>
            Información de la sesión activa y resumen de compras del usuario autenticado.
          </p>
        </div>

        <div className={styles.headerActions}>
          {displayProfile.role === 'ADMIN' ? (
            <button
              type="button"
              className={styles.secondaryButton}
              onClick={() => navigate('/admin')}
            >
              Ir al panel admin
            </button>
          ) : null}
          <button
            type="button"
            className={styles.secondaryButton}
            onClick={() => navigate('/user/orders')}
          >
            Ver historial
          </button>
          <button type="button" className={styles.primaryButton} onClick={() => navigate('/')}>
            Volver al inicio
          </button>
        </div>
      </header>

      <div className={styles.layout}>
        <section className={styles.card}>
          <h2 className={styles.sectionTitle}>Datos del perfil</h2>
          <div className={styles.infoGrid}>
            <div className={styles.infoItem}>
              <span className={styles.label}>Nombre</span>
              <strong>{displayProfile.fullName}</strong>
            </div>
            <div className={styles.infoItem}>
              <span className={styles.label}>Correo</span>
              <strong>{displayProfile.email}</strong>
            </div>
            <div className={styles.infoItem}>
              <span className={styles.label}>Rol</span>
              <strong>{displayProfile.role === 'ADMIN' ? 'Administrador' : 'Cliente'}</strong>
            </div>
            <div className={styles.infoItem}>
              <span className={styles.label}>Teléfono</span>
              <strong>{displayProfile.phone ?? 'Sin teléfono'}</strong>
            </div>
          </div>
        </section>

        <aside className={styles.card}>
          <h2 className={styles.sectionTitle}>Resumen de compras</h2>
          {orders.length === 0 ? (
            <div className={styles.emptyState}>
              <p className={styles.emptyText}>
                Todavía no tienes compras registradas. Completa un checkout para verlas aquí.
              </p>
            </div>
          ) : (
            <div className={styles.infoGrid}>
              <div className={styles.infoItem}>
                <span className={styles.label}>Órdenes</span>
                <strong>{orderSummary.totalOrders}</strong>
              </div>
              <div className={styles.infoItem}>
                <span className={styles.label}>Total gastado</span>
                <strong>{formatCOP(orderSummary.totalSpent)}</strong>
              </div>
              {orderSummary.lastOrder ? (
                <div className={styles.infoItem}>
                  <span className={styles.label}>Última orden</span>
                  <strong>
                    #{orderSummary.lastOrder.orderNumber ?? orderSummary.lastOrder.id}
                  </strong>
                </div>
              ) : null}
            </div>
          )}
        </aside>
      </div>
    </section>
  );
}

export default UserProfile;
