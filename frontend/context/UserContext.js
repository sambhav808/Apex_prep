'use client';
import React, { createContext, useState, useContext, useEffect } from 'react';
import { getUser as fetchUser, setUser as saveUser, setToken, clearAuth as clearUser } from '../lib/api';

const UserContext = createContext(null);

export function UserProvider({ children }) {
  const [user, setUser] = useState(null);

  useEffect(() => {
    // On initial load, try to get the user from localStorage
    const storedUser = fetchUser();
    if (storedUser) {
      setUser(storedUser);
    }
  }, []);

  const login = (token, userData) => {
    setToken(token);
    saveUser(userData);
    setUser(userData);
  };

  const logout = () => {
    clearUser();
    setUser(null);
    window.location.href = '/login';
  };

  return (
    <UserContext.Provider value={{ user, login, logout }}>
      {children}
    </UserContext.Provider>
  );
}

export function useUser() {
  return useContext(UserContext);
}
