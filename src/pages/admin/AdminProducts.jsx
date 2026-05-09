import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import ProductCard from '../../components/ProductCard';
import ProductForm from '../../components/ProductForm';
import { API_URL } from '../../config';
import useAuth from '../../hooks/useAuth';
import productListStyles from '../shop/ProductList.module.css';

import adminStyles from './AdminProducts.module.css';

function AdminProducts() {
  const navigate = useNavigate();
  const { token } = useAuth();
  const [productsState, setProductsState] = useState([]);
  const [editingProduct, setEditingProduct] = useState(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [query, setQuery] = useState('');

  useEffect(() => {
    fetch(`${API_URL}/products`)
      .then((res) => res.json())
      .then((data) => setProductsState(Array.isArray(data) ? data : []))
      .catch(() => {});
  }, []);

  const categories = useMemo(() => {
    const map = new Map();
    for (const p of productsState) {
      if (!map.has(p.categoryId)) map.set(p.categoryId, { id: p.categoryId, name: p.categoryName });
    }
    return Array.from(map.values());
  }, [productsState]);

  const filteredProducts = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return productsState.filter((product) => {
      if (!normalizedQuery) return true;
      return [product.name, product.categoryName, product.description].some((field) =>
        String(field ?? '')
          .toLowerCase()
          .includes(normalizedQuery)
      );
    });
  }, [productsState, query]);

  const handleOpenCreate = () => {
    setEditingProduct(null);
    setIsFormOpen(true);
  };

  const handleCloseForm = () => {
    setEditingProduct(null);
    setIsFormOpen(false);
  };

  const handleAddProduct = async (product) => {
    try {
      const res = await fetch(`${API_URL}/admin/products`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(product),
      });
      if (!res.ok) return;
      const created = await res.json();
      setProductsState((prev) => [...prev, created]);
      handleCloseForm();
    } catch {
      // noop
    }
  };

  const handleDeleteProduct = async (productId) => {
    try {
      const res = await fetch(`${API_URL}/admin/products/${productId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) return;
      setProductsState((prev) => prev.filter((p) => p.id !== productId));
      if (editingProduct?.id === productId) handleCloseForm();
    } catch {
      // noop
    }
  };

  const handleEditStart = (product) => {
    setEditingProduct(product);
    setIsFormOpen(true);
  };

  const handleEditSubmit = async (updatedProduct) => {
    try {
      const res = await fetch(`${API_URL}/admin/products/${updatedProduct.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(updatedProduct),
      });
      if (!res.ok) return;
      const saved = await res.json();
      setProductsState((prev) => prev.map((p) => (p.id === saved.id ? saved : p)));
      handleCloseForm();
    } catch {
      // noop
    }
  };

  return (
    <section className={adminStyles.container}>
      <header className={adminStyles.header}>
        <div>
          <h1 className={adminStyles.title}>Gestión de productos</h1>
          <p className={adminStyles.subtitle}>
            Solo los administradores pueden crear, editar y eliminar productos del catálogo.
          </p>
        </div>

        <div className={adminStyles.actions}>
          <button
            type="button"
            className={adminStyles.secondaryButton}
            onClick={() => navigate('/admin')}
          >
            Volver al panel
          </button>
          <button
            type="button"
            className={adminStyles.primaryButton}
            onClick={() => navigate('/products')}
          >
            Ver catálogo público
          </button>
        </div>
      </header>

      {isFormOpen ? (
        <ProductForm
          initialValues={editingProduct}
          isEditing={Boolean(editingProduct)}
          categories={categories}
          onCancel={handleCloseForm}
          onSubmit={editingProduct ? handleEditSubmit : handleAddProduct}
        />
      ) : (
        <>
          <div className={productListStyles.toolbar}>
            <div className={productListStyles.filters}>
              <input
                className={productListStyles.searchInput}
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Buscar por nombre, categoría o descripción..."
                type="search"
              />
            </div>

            <button className={productListStyles.btnAdd} type="button" onClick={handleOpenCreate}>
              Agregar producto
            </button>
          </div>

          {filteredProducts.length === 0 ? (
            <div className={productListStyles.emptyState}>
              <p>No hay productos que coincidan con la búsqueda actual.</p>
            </div>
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
                  onDelete={() => handleDeleteProduct(product.id)}
                  onEdit={() => handleEditStart(product)}
                />
              ))}
            </div>
          )}
        </>
      )}
    </section>
  );
}

export default AdminProducts;
