import React, { createContext, useContext, useEffect, useState } from "react";
import fetchModel from "../lib/fetchModelData";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isCurrent = true;

    fetchModel("/admin/session")
      .then((currentUser) => {
        if (isCurrent) setUser(currentUser);
      })
      .catch((requestError) => {
        if (isCurrent && requestError.status !== 401) {
          setError(requestError.message);
        }
      })
      .finally(() => {
        if (isCurrent) setLoading(false);
      });

    return () => {
      isCurrent = false;
    };
  }, []);

  async function login(credentials) {
    setError("");
    const loggedInUser = await fetchModel("/admin/login", {
      method: "POST",
      body: credentials,
    });
    setUser(loggedInUser);
    return loggedInUser;
  }

  async function logout() {
    await fetchModel("/admin/logout", { method: "POST" });
    setUser(null);
  }

  return (
    <AuthContext.Provider
      value={{ user, loading, error, login, logout, setError }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider.");
  }
  return context;
}
