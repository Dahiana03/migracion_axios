import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import { API_URL } from '../../config';
import useAuth from '../../hooks/useAuth';
import { formatCOP } from '../../utils/formatCOP';

import styles from './AdminDashboard.module.css';

const LOW_STOCK_THRESHOLD = 5;

function AdminDashboard() {
  const navigate = useNavigate();
  const { token } = useAuth();
  const [products, setProducts] = useState([]);
  const [users, setUsers] = useState([]);

  useEffect(() => {
    fetch(`${API_URL}/products`)
      .then((res) => res.json())
      .then((data) => setProducts(Array.isArray(data) ? data : []))
      .catch(() => {});

    if (!token) return;
    fetch(`${API_URL}/admin/users`, { headers: { Authorization: `Bearer ${token}` } })
      .then((res) => res.json())
      .then((data) => setUsers(Array.isArray(data) ? data : []))
      .catch(() => {});
  }, [token]);

  const stats = {
    totalProducts: products.length,
    lowStockProducts: products.filter((p) => (p.stockQty ?? 0) < LOW_STOCK_THRESHOLD).length,
    totalUsers: users.length,
    adminUsers: users.filter((u) => u.role === 'ADMIN').length,
  };

  const recentUsers = users.slice(0, 5);

  return (
    <section className={styles.container}>
      <header className={styles.header}>
        <div>
          <h1 className={styles.title}>Panel administrativo</h1>
          <p className={styles.subtitle}>
            Métricas rápidas del sistema y acceso a la gestión de productos.
          </p>
        </div>

        <div className={styles.actions}>
          <button type="button" className={styles.secondaryButton} onClick={() => navigate('/')}>
            Ir a tienda
          </button>
          <button
            type="button"
            className={styles.primaryButton}
            onClick={() => navigate('/admin/products')}
          >
            Gestionar productos
          </button>
        </div>
      </header>

      <div className={styles.statsGrid}>
        <article className={styles.statCard}>
          <span className={styles.statLabel}>Productos activos</span>
          <strong>{stats.totalProducts}</strong>
        </article>
        <article className={styles.statCard}>
          <span className={styles.statLabel}>Productos con bajo stock</span>
          <strong>{stats.lowStockProducts}</strong>
        </article>
        <article className={styles.statCard}>
          <span className={styles.statLabel}>Usuarios registrados</span>
          <strong>{stats.totalUsers}</strong>
        </article>
        <article className={styles.statCard}>
          <span className={styles.statLabel}>Usuarios admin</span>
          <strong>{stats.adminUsers}</strong>
        </article>
      </div>

      <div className={styles.layout}>
        <section className={styles.card}>
          <div className={styles.cardHeader}>
            <h2 className={styles.sectionTitle}>Productos con bajo stock</h2>
            <span className={styles.helper}>Stock menor a {LOW_STOCK_THRESHOLD} unidades</span>
          </div>

          {products.filter((p) => (p.stockQty ?? 0) < LOW_STOCK_THRESHOLD).length === 0 ? (
            <p className={styles.emptyText}>No hay productos con stock crítico.</p>
          ) : (
            <div className={styles.list}>
              {products
                .filter((p) => (p.stockQty ?? 0) < LOW_STOCK_THRESHOLD)
                .slice(0, 5)
                .map((product) => (
                  <article key={product.id} className={styles.listItem}>
                    <div>
                      <strong>{product.name}</strong>
                      <span>{product.categoryName}</span>
                    </div>
                    <div className={styles.listMeta}>
                      <span>{formatCOP(product.price)}</span>
                      <strong>Stock: {product.stockQty}</strong>
                    </div>
                  </article>
                ))}
            </div>
          )}
        </section>

        <section className={styles.card}>
          <div className={styles.cardHeader}>
            <h2 className={styles.sectionTitle}>Usuarios recientes</h2>
            <span className={styles.helper}>Últimos 5 usuarios registrados</span>
          </div>

          {recentUsers.length === 0 ? (
            <p className={styles.emptyText}>No hay usuarios registrados.</p>
          ) : (
            <div className={styles.list}>
              {recentUsers.map((user) => (
                <article key={user.id} className={styles.listItem}>
                  <div>
                    <strong>{user.fullName}</strong>
                    <span>{user.email}</span>
                  </div>
                  <span className={styles.roleBadge}>
                    {user.role === 'ADMIN' ? 'Administrador' : 'Cliente'}
                  </span>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </section>
  );
}

export default AdminDashboard;
