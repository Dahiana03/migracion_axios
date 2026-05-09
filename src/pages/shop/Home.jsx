import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import { API_URL } from '../../config';

import homeStyles from './Home.module.css';

function Home() {
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${API_URL}/products`)
      .then((res) => res.json())
      .then((data) => setProducts(Array.isArray(data) ? data : []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  // Deriva categorías únicas agrupando por categoryId
  const categories = useMemo(() => {
    const map = new Map();
    for (const product of products) {
      if (!map.has(product.categoryId)) {
        map.set(product.categoryId, {
          id: product.categoryId,
          name: product.categoryName,
          image: product.image,
        });
      }
    }
    return Array.from(map.values());
  }, [products]);

  return (
    <div className={homeStyles.container}>
      <header className={homeStyles.header}>
        <h1 className={homeStyles.title}>Inicio</h1>
        <p className={homeStyles.subtitle}>Selecciona una categoría para ver sus productos</p>
      </header>

      <div className={homeStyles.categoryGrid}>
        {loading ? (
          <p>Cargando categorías...</p>
        ) : categories.length === 0 ? (
          <p>No hay categorías disponibles.</p>
        ) : (
          categories.map(({ id, name, image }) => (
            <button
              key={id}
              type="button"
              className={homeStyles.categoryTile}
              onClick={() => navigate(`/category/${id}`)}
              aria-label={`Ver productos de ${name}`}
            >
              {image ? <img className={homeStyles.categoryImage} src={image} alt={name} /> : null}
              <span className={homeStyles.categoryLabel}>
                <span className={homeStyles.categoryLabelText}>{name}</span>
              </span>
            </button>
          ))
        )}
      </div>
    </div>
  );
}

export default Home;
