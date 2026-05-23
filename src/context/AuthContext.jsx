import { createContext, useContext, useState, useEffect } from 'react';
import { isAdminLoggedIn, adminLogin as doLogin, adminLogout as doLogout } from '../utils/storage';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [adminName, setAdminName] = useState('');

  useEffect(() => {
    setIsAuthenticated(isAdminLoggedIn());
  }, []);

  const login = (username, password) => {
    const result = doLogin(username, password);
    if (result.success) {
      setIsAuthenticated(true);
      setAdminName(result.name);
    }
    return result;
  };

  const logout = () => {
    doLogout();
    setIsAuthenticated(false);
    setAdminName('');
  };

  return (
    <AuthContext.Provider value={{ isAuthenticated, adminName, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

export default AuthContext;
