import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import { API_URL } from '../../config';
import useAuth from '../../hooks/useAuth';
import { calculateOrderTotals } from '../../utils/calculateOrderTotals';
import { formatCOP } from '../../utils/formatCOP';

import styles from './Checkout.module.css';

function Checkout({ cartItems, user, onCompleteCheckout }) {
  const [values, setValues] = useState({
    line1: '',
    city: '',
    state: '',
    country: 'Colombia',
    postalCode: '',
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const navigate = useNavigate();
  const { token, cartId } = useAuth();

  useEffect(() => {
    setValues((cv) => ({
      ...cv,
      city: user?.city ?? cv.city,
    }));
  }, [user]);

  const totals = useMemo(() => calculateOrderTotals(cartItems), [cartItems]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setValues((cv) => ({ ...cv, [name]: value }));
    setErrors((ce) => ({ ...ce, [name]: '' }));
  };

  const validateValues = () => {
    const nextErrors = {};
    if (!values.line1.trim()) nextErrors.line1 = 'Ingresa la dirección.';
    if (!values.city.trim()) nextErrors.city = 'Ingresa la ciudad.';
    if (!values.state.trim()) nextErrors.state = 'Ingresa el departamento/estado.';
    if (!values.country.trim()) nextErrors.country = 'Ingresa el país.';
    if (!values.postalCode.trim()) nextErrors.postalCode = 'Ingresa el código postal.';
    return nextErrors;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const nextErrors = validateValues();
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setLoading(true);
    setSubmitError('');

    try {
      // 1. Crear dirección
      const addrRes = await fetch(`${API_URL}/users/me/addresses`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          type: 'SHIPPING',
          line1: values.line1.trim(),
          city: values.city.trim(),
          state: values.state.trim(),
          country: values.country.trim(),
          postalCode: values.postalCode.trim(),
          isDefault: false,
        }),
      });

      if (!addrRes.ok) throw new Error('No se pudo guardar la dirección.');
      const addr = await addrRes.json();
      const addressId = addr.id;

      // 2. Confirmar orden
      const orderRes = await fetch(`${API_URL}/orders/checkout`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          cartId,
          shippingAddressId: addressId,
          billingAddressId: addressId,
        }),
      });

      if (!orderRes.ok) throw new Error('No se pudo crear la orden.');
      const order = await orderRes.json();

      onCompleteCheckout(order);
      navigate('/order-confirmation');
    } catch (err) {
      setSubmitError(err.message ?? 'Ocurrió un error al procesar la orden.');
    } finally {
      setLoading(false);
    }
  };

  if (cartItems.length === 0) {
    return (
      <section className={styles.container}>
        <div className={styles.emptyState}>
          <h1 className={styles.title}>Checkout</h1>
          <p className={styles.emptyText}>
            No hay productos en el carrito. Regresa para agregar artículos antes de continuar.
          </p>
          <button
            type="button"
            className={styles.secondaryButton}
            onClick={() => navigate('/cart')}
          >
            Volver al carrito
          </button>
        </div>
      </section>
    );
  }

  return (
    <section className={styles.container}>
      <header className={styles.header}>
        <div>
          <h1 className={styles.title}>Checkout</h1>
          <p className={styles.subtitle}>Completa los datos de entrega y confirma el pedido.</p>
        </div>

        <button type="button" className={styles.secondaryButton} onClick={() => navigate('/cart')}>
          Volver al carrito
        </button>
      </header>

      <div className={styles.layout}>
        <form className={styles.formCard} onSubmit={handleSubmit}>
          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>Dirección de entrega</h2>

            <div className={styles.fieldGrid}>
              <label className={`${styles.field} ${styles.fieldWide}`}>
                <span className={styles.label}>Dirección</span>
                <input
                  className={styles.input}
                  name="line1"
                  value={values.line1}
                  onChange={handleChange}
                  placeholder="Calle 10 # 20-30"
                />
                {errors.line1 ? <span className={styles.error}>{errors.line1}</span> : null}
              </label>

              <label className={styles.field}>
                <span className={styles.label}>Ciudad</span>
                <input
                  className={styles.input}
                  name="city"
                  value={values.city}
                  onChange={handleChange}
                  placeholder="Medellín"
                />
                {errors.city ? <span className={styles.error}>{errors.city}</span> : null}
              </label>

              <label className={styles.field}>
                <span className={styles.label}>Departamento / Estado</span>
                <input
                  className={styles.input}
                  name="state"
                  value={values.state}
                  onChange={handleChange}
                  placeholder="Antioquia"
                />
                {errors.state ? <span className={styles.error}>{errors.state}</span> : null}
              </label>

              <label className={styles.field}>
                <span className={styles.label}>País</span>
                <input
                  className={styles.input}
                  name="country"
                  value={values.country}
                  onChange={handleChange}
                  placeholder="Colombia"
                />
                {errors.country ? <span className={styles.error}>{errors.country}</span> : null}
              </label>

              <label className={styles.field}>
                <span className={styles.label}>Código postal</span>
                <input
                  className={styles.input}
                  name="postalCode"
                  value={values.postalCode}
                  onChange={handleChange}
                  placeholder="050021"
                />
                {errors.postalCode ? (
                  <span className={styles.error}>{errors.postalCode}</span>
                ) : null}
              </label>
            </div>
          </section>

          {submitError ? <p className={styles.error}>{submitError}</p> : null}

          <div className={styles.actions}>
            <button
              type="button"
              className={styles.secondaryButton}
              onClick={() => navigate('/cart')}
            >
              Volver
            </button>
            <button type="submit" className={styles.primaryButton} disabled={loading}>
              {loading ? 'Procesando...' : 'Confirmar compra'}
            </button>
          </div>
        </form>

        <aside className={styles.summaryCard}>
          <h2 className={styles.sectionTitle}>Resumen del pedido</h2>

          <div className={styles.summaryList}>
            {cartItems.map((item) => (
              <article key={item.id} className={styles.summaryItem}>
                <img className={styles.summaryImage} src={item.image} alt={item.name} />
                <div>
                  <h3 className={styles.summaryName}>{item.name}</h3>
                  <p className={styles.summaryMeta}>
                    {item.quantity} x {formatCOP(item.price)}
                  </p>
                </div>
                <strong className={styles.summaryPrice}>
                  {formatCOP(item.price * item.quantity)}
                </strong>
              </article>
            ))}
          </div>

          <div className={styles.totalRows}>
            <div className={styles.totalRow}>
              <span>Subtotal</span>
              <strong>{formatCOP(totals.subtotal)}</strong>
            </div>
            <div className={styles.totalRow}>
              <span>IVA (19%)</span>
              <strong>{formatCOP(totals.tax)}</strong>
            </div>
            <div className={styles.totalRow}>
              <span>Envío est.</span>
              <strong>{formatCOP(totals.shipping)}</strong>
            </div>
            <div className={`${styles.totalRow} ${styles.totalRowStrong}`}>
              <span>Total est.</span>
              <strong>{formatCOP(totals.total)}</strong>
            </div>
          </div>
        </aside>
      </div>
    </section>
  );
}

export default Checkout;
