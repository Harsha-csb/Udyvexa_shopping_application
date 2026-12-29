import { useCallback, useEffect, useMemo, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { ImagePlus, Pencil, Plus, RefreshCw, Search, Trash2 } from 'lucide-react';
import StoreImage from '../components/StoreImage';
import { categories } from '../data/categories';
import {
  createProduct,
  deleteProduct,
  getProducts,
  updateProduct,
} from '../services/productService';

const EMPTY_FORM = {
  name: '',
  description: '',
  price: '',
  originalPrice: '',
  isNew: false,
  imageUrl: '',
  stock: '0',
  category: categories[0].key,
};

const fetchAllProducts = async () => {
  const groupedProducts = await Promise.all(
    categories.map(async (category) => {
      const records = await getProducts(category.key);
      if (!Array.isArray(records)) {
        throw new Error(`Unexpected product response for ${category.label}.`);
      }
      return records.map((product) => ({
        ...product,
        categoryKey: category.key,
        categoryLabel: category.label,
      }));
    })
  );
  return groupedProducts.flat();
};

function AdminProducts() {
  const isInventory = useLocation().pathname.endsWith('/inventory');
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);

  const refreshProducts = useCallback(async () => {
    setIsLoading(true);
    setError('');
    try {
      setProducts(await fetchAllProducts());
    } catch (loadError) {
      setError(loadError.response?.data?.message || loadError.message || 'Could not load products.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    let isMounted = true;
    fetchAllProducts()
      .then((records) => {
        if (isMounted) setProducts(records);
      })
      .catch((loadError) => {
        if (isMounted) {
          setError(loadError.response?.data?.message || loadError.message || 'Could not load products.');
        }
      })
      .finally(() => {
        if (isMounted) setIsLoading(false);
      });
    return () => {
      isMounted = false;
    };
  }, []);

  const filteredProducts = useMemo(() => {
    const query = search.trim().toLowerCase();
    return products.filter((product) => {
      const matchesCategory = categoryFilter === 'all' || product.categoryKey === categoryFilter;
      const matchesSearch = !query
        || product.name?.toLowerCase().includes(query)
        || product.description?.toLowerCase().includes(query);
      return matchesCategory && matchesSearch;
    });
  }, [products, search, categoryFilter]);

  const openNewProduct = () => {
    setEditingProduct(null);
    setForm(EMPTY_FORM);
    setIsEditorOpen(true);
  };

  const openEditProduct = (product) => {
    setEditingProduct(product);
    setIsEditorOpen(true);
    setForm({
      name: product.name ?? '',
      description: product.description ?? '',
      price: String(product.price ?? ''),
      originalPrice: product.originalPrice == null ? '' : String(product.originalPrice),
      isNew: Boolean(product.isNew),
      imageUrl: product.imageUrl ?? '',
      stock: String(product.stock ?? 0),
      category: product.categoryKey,
    });
  };

  const closeEditor = () => {
    if (!isSaving) setIsEditorOpen(false);
  };

  const updateField = (field) => (event) => {
    setForm((current) => ({ ...current, [field]: event.target.value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setIsSaving(true);
    const price = Number(form.price);
    const originalPrice = form.originalPrice.trim() ? Number(form.originalPrice) : null;
    if (originalPrice !== null && originalPrice <= price) {
      setError('Original price must be greater than the current price.');
      setIsSaving(false);
      return;
    }

    const payload = {
      name: form.name.trim(),
      description: form.description.trim(),
      price,
      originalPrice,
      isNew: form.isNew,
      imageUrl: form.imageUrl.trim(),
      stock: Number(form.stock),
    };

    try {
      if (editingProduct) {
        await updateProduct(editingProduct.categoryKey, editingProduct.id, payload);
      } else {
        await createProduct(form.category, payload);
      }
      setIsEditorOpen(false);
      await refreshProducts();
    } catch (saveError) {
      setError(saveError.response?.data?.message || saveError.message || 'Could not save product.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (product) => {
    const confirmed = window.confirm(`Delete "${product.name}"? This cannot be undone.`);
    if (!confirmed) return;

    setError('');
    try {
      await deleteProduct(product.categoryKey, product.id);
      await refreshProducts();
    } catch (deleteError) {
      setError(deleteError.response?.data?.message || deleteError.message || 'Could not delete product.');
    }
  };

  return (
    <div className="admin-page">
      <div className="admin-page__heading">
        <div>
          <span className="admin-eyebrow">{isInventory ? 'STOCK CONTROL' : 'CATALOG MANAGEMENT'}</span>
          <h1>{isInventory ? 'Inventory' : 'Products'}</h1>
          <p>
            {isInventory
              ? 'Review live stock quantities and update inventory.'
              : 'Manage products across the existing store categories.'}
          </p>
        </div>
        {!isInventory && (
          <button type="button" className="admin-button admin-button--primary" onClick={openNewProduct}>
            <Plus size={16} />
            Add product
          </button>
        )}
      </div>

      {error && <div className="admin-alert admin-alert--error" role="alert">{error}</div>}

      <section className="admin-panel admin-products-panel">
        <div className="admin-products-toolbar">
          <label className="admin-search">
            <Search size={16} />
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search products..."
              aria-label="Search products"
            />
          </label>
          <select
            className="admin-select"
            value={categoryFilter}
            onChange={(event) => setCategoryFilter(event.target.value)}
            aria-label="Filter products by category"
          >
            <option value="all">All categories</option>
            {categories.map((category) => (
              <option value={category.key} key={category.key}>{category.label}</option>
            ))}
          </select>
          <button
            type="button"
            className="admin-button admin-button--secondary admin-refresh"
            onClick={refreshProducts}
            disabled={isLoading}
            aria-label="Refresh products"
          >
            <RefreshCw size={15} className={isLoading ? 'is-spinning' : ''} />
          </button>
        </div>

        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th scope="col">Product</th>
                <th scope="col">Category</th>
                {!isInventory && <th scope="col">Price</th>}
                <th scope="col">Stock</th>
                <th scope="col"><span className="visually-hidden">Actions</span></th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr><td colSpan={isInventory ? 4 : 5} className="admin-table__empty">Loading products from PostgreSQL…</td></tr>
              ) : filteredProducts.length === 0 ? (
                <tr>
                  <td colSpan={isInventory ? 4 : 5} className="admin-table__empty">
                    {error ? 'Products could not be loaded.' : 'No products match your search.'}
                  </td>
                </tr>
              ) : filteredProducts.map((product) => (
                <tr key={`${product.categoryKey}-${product.id}`}>
                  <td>
                    <div className="admin-product-cell">
                      <span className="admin-product-image">
                        {product.imageUrl
                          ? <StoreImage src={product.imageUrl} alt="" />
                          : <ImagePlus size={17} />}
                      </span>
                      <span>
                        <strong>{product.name}</strong>
                        <small>#{product.id}</small>
                      </span>
                    </div>
                  </td>
                  <td><span className="admin-category-tag">{product.categoryLabel}</span></td>
                  {!isInventory && <td className="admin-price">₹{Number(product.price).toLocaleString('en-IN')}</td>}
                  <td>
                    <span className={`admin-stock-value${Number(product.stock) <= 5 ? ' is-low' : ''}`}>
                      {Number(product.stock) === 0 ? 'Out of stock' : `${product.stock} units`}
                    </span>
                  </td>
                  <td>
                    <div className="admin-row-actions">
                      <button
                        type="button"
                        className="admin-icon-action"
                        aria-label={`Edit ${product.name}`}
                        title={isInventory ? 'Update stock' : 'Edit product'}
                        onClick={() => openEditProduct(product)}
                      >
                        <Pencil size={15} />
                      </button>
                      {!isInventory && (
                        <button
                          type="button"
                          className="admin-icon-action is-danger"
                          aria-label={`Delete ${product.name}`}
                          title="Delete product"
                          onClick={() => handleDelete(product)}
                        >
                          <Trash2 size={15} />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="admin-table-footer">
          <span>{isLoading ? 'Loading…' : `${filteredProducts.length} of ${products.length} products`}</span>
          <span>Stock threshold: 5 units</span>
        </div>
      </section>

      {isEditorOpen && (
        <div className="admin-modal-backdrop" onMouseDown={(event) => {
          if (event.target === event.currentTarget) closeEditor();
        }}>
          <section className="admin-modal" role="dialog" aria-modal="true" aria-labelledby="product-dialog-title">
            <div className="admin-modal__heading">
              <div>
                <span className="admin-eyebrow">{editingProduct ? 'EDIT CATALOG ITEM' : 'NEW CATALOG ITEM'}</span>
                <h2 id="product-dialog-title">{editingProduct ? 'Edit product' : 'Add product'}</h2>
              </div>
              <button type="button" className="admin-icon-action" onClick={closeEditor} aria-label="Close editor">×</button>
            </div>
            <form className="admin-product-form" onSubmit={handleSubmit}>
              <label>
                Product name
                <input required maxLength={150} value={form.name} onChange={updateField('name')} />
              </label>
              {!editingProduct ? (
                <label>
                  Category
                  <select required value={form.category} onChange={updateField('category')}>
                    {categories.map((category) => (
                      <option value={category.key} key={category.key}>{category.label}</option>
                    ))}
                  </select>
                </label>
              ) : (
                <label>
                  Category
                  <input value={editingProduct.categoryLabel} disabled />
                </label>
              )}
              <label>
                Description
                <textarea rows="3" maxLength={3000} value={form.description} onChange={updateField('description')} />
              </label>
              <div className="admin-form-row">
                <label>
                  Price (INR)
                  <input type="number" min="0" step="0.01" required value={form.price} onChange={updateField('price')} />
                </label>
                <label>
                  Original price (INR)
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={form.originalPrice}
                    onChange={updateField('originalPrice')}
                    aria-describedby="original-price-hint"
                  />
                </label>
              </div>
              <p className="admin-field-hint" id="original-price-hint">
                Set this above the current price to show an Offer tag.
              </p>
              <div className="admin-form-row">
                <label>
                  Stock quantity
                  <input type="number" min="0" step="1" required value={form.stock} onChange={updateField('stock')} />
                </label>
              </div>
              <label className="admin-checkbox-label">
                <input
                  type="checkbox"
                  checked={form.isNew}
                  onChange={(event) => setForm((current) => ({ ...current, isNew: event.target.checked }))}
                />
                Show the New arrival tag
              </label>
              <label>
                Product image URL
                <input type="url" maxLength={2000} placeholder="https://..." value={form.imageUrl} onChange={updateField('imageUrl')} />
              </label>
              <div className="admin-modal__actions">
                <button type="button" className="admin-button admin-button--secondary" onClick={closeEditor} disabled={isSaving}>
                  Cancel
                </button>
                <button type="submit" className="admin-button admin-button--primary" disabled={isSaving}>
                  {isSaving ? 'Saving…' : editingProduct ? 'Save changes' : 'Create product'}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </div>
  );
}

export default AdminProducts;
