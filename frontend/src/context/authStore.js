import { createContext, useContext } from 'react';

/**
 * Shared authentication context.
 *
 * Kept in its own module (away from the provider component) so the provider
 * file only exports a component and React Fast Refresh stays happy.
 *
 * Authentication state is managed by AuthContext and its Spring Boot API
 * integration. The context module stays separate to keep Fast Refresh stable.
 */
export const AuthContext = createContext(null);

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

/** First name used by the navbar chip, falling back to the full name/email. */
export const getDisplayName = (user) => {
  if (!user) return '';

  const name = user.fullName || user.name || '';
  return name.trim().split(/\s+/)[0] || user.email;
};

export default AuthContext;
