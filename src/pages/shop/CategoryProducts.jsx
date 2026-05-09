import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';

import ProductCard from '../../components/ProductCard';
import ProductDetailsModal from '../../components/ProductDetailsModal';
import { API_URL } from '../../config';

import styles from './CategoryProducts.module.css';
import productListStyles from './ProductList.module.css';

function CategoryProducts({ cartItems, onAddToCart }) {
  const [query, setQuery] = useState('');
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [productsState, setProductsState] = useState([]);
  const [categoryName, setCategoryName] = useState('');
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const { categoryId } = useParams();

  useEffect(() => {
    if (!categoryId) {
      setLoading(false);
      return;
    }

    fetch(`${API_URL}/products?categoryId=${categoryId}`)
      .then((res) => res.json())
      .then((data) => {
        const products = Array.isArray(data) ? data : [];
        setProductsState(products);
        if (products.length > 0) setCategoryName(products[0].categoryName ?? '');
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [categoryId]);

  const cartQuantityByProductId = useMemo(
    () => new Map(cartItems.map((item) => [item.id, item.quantity])),
    [cartItems]
  );

  const filteredProducts = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return productsState;

    return productsState.filter((product) =>
      String(product.name ?? '')
        .toLowerCase()
        .includes(q)
    );
  }, [productsState, query]);

  const handleOpenDetails = (product) => {
    setSelectedProduct(product);
    setIsModalOpen(true);
  };

  const handleCloseDetails = () => {
    setIsModalOpen(false);
    setSelectedProduct(null);
  };

  return (
    <section className={styles.container}>
      <header className={styles.header}>
        <button type="button" className={styles.btnBack} onClick={() => navigate('/')}>
          Volver
        </button>

        <div className={styles.headerInfo}>
          <h1 className={styles.title}>{categoryName || 'Categoría'}</h1>
          <p className={styles.subtitle}>Filtra por nombre para encontrar un producto</p>
        </div>
      </header>

      <div className={styles.toolbar}>
        <input
          className={styles.input}
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Buscar por nombre..."
        />
      </div>

      {loading ? (
        <p className={styles.empty}>Cargando productos...</p>
      ) : filteredProducts.length === 0 ? (
        <p className={styles.empty}>No hay productos para mostrar.</p>
      ) : (
        <div className={productListStyles.grid}>
          {filteredProducts.map((product) => (
            <ProductCard
              key={product.id}
              id={product.id}
              name={product.name}
              category={product.categoryName}
              price={product.price}
              stock={product.stockQty}
              image={product.image}
              description={product.description}
              onAddToCart={onAddToCart}
              disableAddToCart={(cartQuantityByProductId.get(product.id) ?? 0) >= product.stockQty}
              onDetails={() => handleOpenDetails(product)}
            />
          ))}
        </div>
      )}

      <ProductDetailsModal
        isOpen={isModalOpen}
        product={selectedProduct}
        onClose={handleCloseDetails}
      />
    </section>
  );
}

export default CategoryProducts;
