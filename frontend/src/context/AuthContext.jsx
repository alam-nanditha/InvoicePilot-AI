import { createContext, useContext, useState, useEffect, useCallback } from "react";
import { getCurrentUser, loginUser, registerUser } from "../services/authService";
import { getToken, setToken, clearToken } from "../services/tokenStorage";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(() => Boolean(getToken()));

  useEffect(() => {
    let isMounted = true;
    const token = getToken();

    if (!token) {
      return undefined;
    }

    const verifySession = async () => {
      try {
        const response = await getCurrentUser();
        if (isMounted) {
          setUser(response?.user || null);
        }
      } catch {
        clearToken();
        if (isMounted) {
          setUser(null);
        }
      } finally {
        if (isMounted) {
          setAuthLoading(false);
        }
      }
    };

    verifySession();

    return () => {
      isMounted = false;
    };
  }, []);

  const login = useCallback(async ({ email, password, rememberMe = true }) => {
    const response = await loginUser({ email, password, rememberMe });
    if (response?.token) {
      setToken(response.token, rememberMe);
    }
    setUser(response?.user || null);
    return response;
  }, []);

  const register = useCallback(async ({ name, email, password }) => {
    const response = await registerUser({ name, email, password });
    if (response?.token) {
      setToken(response.token, true);
    }
    setUser(response?.user || null);
    return response;
  }, []);

  const logout = useCallback(() => {
    clearToken();
    setUser(null);
  }, []);

  const updateUser = useCallback((updatedUser) => {
    setUser(updatedUser);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(user),
        authLoading,
        login,
        register,
        logout,
        updateUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider.");
  }
  return context;
}
