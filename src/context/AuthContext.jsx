import { createContext, useContext, useState, useCallback } from 'react';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('contract_token') || '');
  const [clientId, setClientId] = useState(() => localStorage.getItem('contract_client_id') || '');

  const login = useCallback((tk) => {
    setToken(tk);
    localStorage.setItem('contract_token', tk);
  }, []);

  const logout = useCallback(() => {
    setToken('');
    localStorage.removeItem('contract_token');
  }, []);

  const updateClientId = useCallback((id) => {
    setClientId(id);
    localStorage.setItem('contract_client_id', id);
  }, []);

  return (
    <AuthContext.Provider value={{ token, clientId, login, logout, updateClientId, isAuthenticated: !!token }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
