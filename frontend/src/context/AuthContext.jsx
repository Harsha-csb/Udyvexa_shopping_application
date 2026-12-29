import { useEffect, useState } from 'react';
import { getCurrentUser, loginUser, logoutUser, registerUser } from '../services/authService';
import { AuthContext } from './authStore';

const normalizeUser = (userData) => {
  if (!userData || userData.authenticated === false) return null;
  return {
    ...userData,
    id: userData.userId ?? userData.id,
  };
};

export function AuthProvider({ children }) {
  const [user, setUserState] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [authError, setAuthError] = useState('');

  useEffect(() => {
    let isMounted = true;

    getCurrentUser()
      .then((currentUser) => {
        if (isMounted) setUserState(normalizeUser(currentUser));
      })
      .catch((error) => {
        if (!isMounted) return;
        if (error.response?.status !== 401) {
          setAuthError('Could not verify your session with the server.');
        }
      })
      .finally(() => {
        if (isMounted) setIsLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const setUser = (userData) => {
    setUserState(userData);
    setAuthError('');
  };

  const login = async (credentials) => {
    const authenticatedUser = normalizeUser(await loginUser(credentials));
    if (!authenticatedUser) {
      throw new Error('The server did not return an authenticated user.');
    }

    setUser(authenticatedUser);
    return authenticatedUser;
  };

  const register = async (payload) => registerUser(payload);

  const logout = async () => {
    await logoutUser();
    setUserState(null);
    setAuthError('');
  };

  const value = {
    user,
    setUser,
    isAuthenticated: Boolean(user),
    isAdmin: user?.role === 'ADMIN',
    isLoading,
    authError,
    login,
    register,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export default AuthProvider;
