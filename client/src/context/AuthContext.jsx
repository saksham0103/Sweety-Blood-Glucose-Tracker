
import {
  createContext,
  useContext,
  useEffect,
  useState,
} from 'react';

import {
  api,
  clearToken,
  getToken,
  setToken,
  setUnauthorizedHandler,
} from '../api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(Boolean(getToken()));

  useEffect(() => {
    setUnauthorizedHandler(() => {
      clearToken();
      setUser(null);
    });

    if (!getToken()) return;

    api
      .me()
      .then((data) => setUser(data.user))
      .catch(() => {
        clearToken();
        setUser(null);
      })
      .finally(() => setLoading(false));
  }, []);

  async function authenticate(request) {
    const data = await request();

    setToken(data.token);
    setUser(data.user);
  }

  const value = {
    user,
    loading,

    login: (credentials, role) =>
  authenticate(() => api.login(credentials, role)),

    register: (details) =>
      authenticate(() => api.register(details)),

    registerDoctor: (details) =>
      authenticate(() => api.registerDoctor(details)),

    logout: () => {
      clearToken();
      setUser(null);
    },
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
