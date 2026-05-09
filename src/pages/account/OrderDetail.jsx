import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';

import { API_URL } from '../../config';
import useAuth from '../../hooks/useAuth';
import { formatCOP } from '../../utils/formatCOP';

import styles from './OrderDetail.module.css';

function OrderDetail() {
  const navigate = useNavigate();
  const { orderId } = useParams();
  const { token } = useAuth();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!token || !orderId) {
      setLoading(false);
      return;
    }

    fetch(`${API_URL}/orders/${orderId}`, { headers: { Authorization: `Bearer ${token}` } })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => setOrder(data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [token, orderId]);

  if (loading) {
    return (
      <section className={styles.container}>
        <p>Cargando orden...</p>
      </section>
    );
  }

  if (!order) {
    return (
      <section className={styles.container}>
        <div className={styles.emptyState}>
          <h1 className={styles.title}>Orden no encontrada</h1>
          <p className={styles.subtitle}>
            El identificador solicitado no pertenece al usuario autenticado o ya no está disponible
            en este navegador.
          </p>
          <div className={styles.actions}>
            <button
              type="button"
              className={styles.secondaryButton}
              onClick={() => navigate('/user/orders')}
            >
              Volver al historial
            </button>
            <button type="button" className={styles.primaryButton} onClick={() => navigate('/')}>
              Ir al inicio
            </button>
          </div>
        </div>
      </section>
    );
  }

  const formattedDate = new Date(order.createdAt).toLocaleString('es-CO', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });

  const addr = order.shippingAddress ?? {};

  return (
    <section className={styles.container}>
      <header className={styles.header}>
        <div>
          <h1 className={styles.title}>Detalle de orden</h1>
          <p className={styles.subtitle}>
            Consulta el pedido completo, con los datos del cliente, envio y totales.
          </p>
        </div>

        <div className={styles.actions}>
          <button
            type="button"
            className={styles.secondaryButton}
            onClick={() => navigate('/user/orders')}
          >
            Volver al historial
          </button>
          <button
            type="button"
            className={styles.primaryButton}
            onClick={() => navigate('/user/profile')}
          >
            Mi perfil
          </button>
        </div>
      </header>

      <div className={styles.summaryGrid}>
        <div className={styles.summaryCard}>
          <span className={styles.label}>Orden</span>
          <strong>#{order.orderNumber ?? order.id}</strong>
        </div>
        <div className={styles.summaryCard}>
          <span className={styles.label}>Fecha</span>
          <strong>{formattedDate}</strong>
        </div>
        <div className={styles.summaryCard}>
          <span className={styles.label}>Estado</span>
          <strong>{order.status}</strong>
        </div>
        <div className={styles.summaryCard}>
          <span className={styles.label}>Ciudad</span>
          <strong>{addr.city ?? '-'}</strong>
        </div>
      </div>

      <div className={styles.layout}>
        <section className={styles.card}>
          <h2 className={styles.sectionTitle}>Cliente</h2>
          <div className={styles.infoList}>
            <p>
              <strong>{order.userFullName}</strong>
            </p>
            <p>{order.userEmail}</p>
            <p>{[addr.line1, addr.city, addr.state, addr.country].filter(Boolean).join(', ')}</p>
            <p>{addr.postalCode}</p>
          </div>
        </section>

        <section className={styles.card}>
          <h2 className={styles.sectionTitle}>Totales</h2>
          <div className={styles.totalRows}>
            <div className={styles.totalRow}>
              <span>Subtotal</span>
              <strong>{formatCOP(order.totals?.subtotal ?? 0)}</strong>
            </div>
            <div className={styles.totalRow}>
              <span>IVA</span>
              <strong>{formatCOP(order.totals?.tax ?? 0)}</strong>
            </div>
            <div className={styles.totalRow}>
              <span>Envio</span>
              <strong>{formatCOP(order.totals?.shipping ?? 0)}</strong>
            </div>
            <div className={`${styles.totalRow} ${styles.totalRowStrong}`}>
              <span>Total</span>
              <strong>{formatCOP(order.totals?.total ?? 0)}</strong>
            </div>
          </div>
        </section>
      </div>

      <section className={styles.card}>
        <h2 className={styles.sectionTitle}>Productos</h2>
        <div className={styles.itemList}>
          {(order.items ?? []).map((item) => (
            <article key={`${order.id}-${item.productId ?? item.id}`} className={styles.item}>
              <img className={styles.itemImage} src={item.image} alt={item.name} />
              <div className={styles.itemContent}>
                <h3 className={styles.itemName}>{item.name}</h3>
                <p className={styles.itemMeta}>Cantidad: {item.quantity}</p>
              </div>
              <strong className={styles.itemPrice}>
                {formatCOP((item.unitPrice ?? item.price) * item.quantity)}
              </strong>
            </article>
          ))}
        </div>
      </section>
    </section>
  );
}

export default OrderDetail;
