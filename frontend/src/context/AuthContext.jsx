import { createContext, useContext, useState } from 'react';

const AuthContext = createContext(null);

const STORAGE_KEY = 'swiftparcel_auth';

export function AuthProvider({ children }) {
  const [auth, setAuth] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        return JSON.parse(saved);
      }
    } catch {
      // Ignore invalid localStorage data
    }
    return { customer: null, token: null, role: null };
  });

  const login = (customerData, token) => {
    const nextState = {
      customer: customerData,
      token,
      role: customerData?.role || null,
    };
    setAuth(nextState);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(nextState));
  };

  const logout = () => {
    const emptyState = { customer: null, token: null, role: null };
    setAuth(emptyState);
    localStorage.removeItem(STORAGE_KEY);
  };

  return (
    <AuthContext.Provider
      value={{
        customer: auth.customer,
        token: auth.token,
        role: auth.role,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
