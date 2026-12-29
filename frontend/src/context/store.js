import { createContext, useContext } from 'react';

/**
 * Shared cart + wishlist context.
 *
 * Kept in its own module (away from the provider component) so the provider
 * file only exports a component and React Fast Refresh stays happy.
 */
export const StoreContext = createContext(null);

export function useStore() {
  const context = useContext(StoreContext);
  if (!context) {
    throw new Error('useStore must be used within a StoreProvider');
  }
  return context;
}

/**
 * Cart lines are identified by the `(id, size)` pair, so the same product in
 * two sizes stays as two lines while re-adding the same size increases the
 * existing quantity instead of creating a duplicate entry.
 */
const isSameLine = (line, id, size) => line.id === id && line.size === size;

export const addCartLine = (lines, id, quantity = 1, size = null) => {
  if (!lines.some((line) => isSameLine(line, id, size))) {
    return [...lines, { id, size, quantity }];
  }
  return lines.map((line) =>
    isSameLine(line, id, size) ? { ...line, quantity: line.quantity + quantity } : line
  );
};

/** Increases/decreases a line; going below one removes the line. */
export const changeCartLineQuantity = (lines, id, size, delta) =>
  lines.flatMap((line) => {
    if (!isSameLine(line, id, size)) return [line];
    const quantity = line.quantity + delta;
    return quantity < 1 ? [] : [{ ...line, quantity }];
  });

export const removeCartLine = (lines, id, size) =>
  lines.filter((line) => !isSameLine(line, id, size));

export const toggleWishlistId = (ids, id) =>
  ids.includes(id) ? ids.filter((value) => value !== id) : [...ids, id];

export const countCartItems = (lines) =>
  lines.reduce((total, line) => total + line.quantity, 0);

export default StoreContext;
