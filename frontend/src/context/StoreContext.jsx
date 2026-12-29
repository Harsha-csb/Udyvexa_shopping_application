import { useCallback, useEffect, useMemo, useState } from 'react';
import { products } from '../data/products';
import { getProducts, toStoreProduct } from '../services/productService';
import {
  StoreContext,
  addCartLine,
  changeCartLineQuantity,
  countCartItems,
  removeCartLine,
  toggleWishlistId,
} from './store';

const CART_STORAGE_KEY = 'udyvexa.cart';
const WISHLIST_STORAGE_KEY = 'udyvexa.wishlist';

/**
 * Shared cart + wishlist state for the whole storefront.
 *
 * Cart lines are stored as `{ id, size, quantity }` and wishlist entries as
 * plain product ids; the product records themselves are always looked up from
 * the catalogue, so product data is never duplicated in state or localStorage.
 */
function readStoredList(key) {
  if (typeof window === 'undefined') return [];
  try {
    const parsed = JSON.parse(window.localStorage.getItem(key) ?? '[]');
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

// Read the persisted values once at startup so React state can start from them.
const initialCartLines = readStoredList(CART_STORAGE_KEY);
const initialWishlistIds = readStoredList(WISHLIST_STORAGE_KEY);

const getRemoteCategory = (id) => {
  if (typeof id !== 'string') return null;
  return /^db:([^:]+):/.exec(id)?.[1] ?? null;
};

export function StoreProvider({ children }) {
  const [cartLines, setCartLines] = useState(initialCartLines);
  const [wishlistIds, setWishlistIds] = useState(initialWishlistIds);
  const [remoteProducts, setRemoteProducts] = useState([]);
  const [catalogError, setCatalogError] = useState('');
  const productIndex = useMemo(
    () => new Map([...products, ...remoteProducts].map((product) => [product.id, product])),
    [remoteProducts]
  );

  const registerProducts = useCallback((items) => {
    setRemoteProducts((current) => {
      const merged = new Map(current.map((product) => [product.id, product]));
      items.forEach((product) => merged.set(product.id, product));
      return [...merged.values()];
    });
  }, []);

  useEffect(() => {
    const savedRemoteIds = [
      ...initialCartLines.map((line) => line.id),
      ...initialWishlistIds,
    ];
    const categories = [...new Set(savedRemoteIds.map(getRemoteCategory).filter(Boolean))];
    if (!categories.length) return undefined;

    let active = true;
    Promise.all(categories.map(async (category) => {
      try {
        const rows = await getProducts(category);
        if (!Array.isArray(rows)) {
          throw new Error(`Unexpected product response for ${category}.`);
        }
        return { category, products: rows.map((row) => toStoreProduct(category, row)) };
      } catch {
        return { category, products: [], failed: true };
      }
    })).then((results) => {
      if (!active) return;

      const restoredProducts = results.flatMap((result) => result.products);
      registerProducts(restoredProducts);

      const restoredIds = new Set([...products, ...restoredProducts].map((product) => product.id));
      const unavailable = savedRemoteIds.some((id) => !restoredIds.has(id));
      const failedCategories = results.filter((result) => result.failed).map((result) => result.category);

      if (failedCategories.length) {
        setCatalogError(`Saved products could not be loaded for ${failedCategories.join(', ')}. Refresh to try again.`);
      } else if (unavailable) {
        setCatalogError('Some saved products are no longer available in the catalog.');
      }
    });

    return () => {
      active = false;
    };
  }, [registerProducts]);

  useEffect(() => {
    window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartLines));
  }, [cartLines]);

  useEffect(() => {
    window.localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(wishlistIds));
  }, [wishlistIds]);

  const addToCart = (id, quantity = 1, size = null) =>
    setCartLines((lines) => addCartLine(lines, id, quantity, size));

  const changeQuantity = (id, size, delta) =>
    setCartLines((lines) => changeCartLineQuantity(lines, id, size, delta));

  const removeFromCart = (id, size) =>
    setCartLines((lines) => removeCartLine(lines, id, size));

  const clearCart = () => setCartLines([]);

  const toggleWishlist = (id) => setWishlistIds((ids) => toggleWishlistId(ids, id));

  const cartItems = cartLines.flatMap((line) => {
    const product = productIndex.get(line.id);
    if (!product) return [];
    return [{ ...line, product, lineTotal: product.price * line.quantity }];
  });

  const value = {
    cartItems,
    cartCount: countCartItems(cartLines),
    cartSubtotal: cartItems.reduce((total, item) => total + item.lineTotal, 0),
    addToCart,
    registerProducts,
    getProductById: (id) => productIndex.get(id),
    changeQuantity,
    removeFromCart,
    clearCart,
    wishlistIds,
    wishlistItems: wishlistIds.flatMap((id) => (productIndex.has(id) ? [productIndex.get(id)] : [])),
    catalogError,
    isWishlisted: (id) => wishlistIds.includes(id),
    toggleWishlist,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export default StoreProvider;
