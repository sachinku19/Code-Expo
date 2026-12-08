import { createContext, useContext, useState, useEffect, useRef } from "react";
import { clearUserCaches } from "../utils/offlineCache";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const token = localStorage.getItem("token");
    const storedUser = localStorage.getItem("user");

    // Client-side JWT expiration check
    if (token) {
      try {
        const parts = token.split('.');
        if (parts.length === 3) {
          const payload = JSON.parse(atob(parts[1]));
          if (payload.exp && payload.exp * 1000 < Date.now()) {
            localStorage.removeItem("token");
            localStorage.removeItem("user");
            localStorage.setItem("session_expired", "true");
            return null;
          }
        }
      } catch (e) {
        // Malformed token
      }
    }

    if (!storedUser || storedUser === "null" || storedUser === "undefined") return null;
    try {
      const parsed = JSON.parse(storedUser);
      if (!parsed) return null;
      return {
        ...parsed,
        id: parsed.id || parsed._id
      };
    } catch (err) {
      console.error("Failed to parse stored user data:", err);
      return null;
    }
  });

  const prevUserIdRef = useRef(user?.id || user?._id || null);

  const setNormalizedUser = (u) => {
    setUser((prevUser) => {
      const resolvedUser = typeof u === "function" ? u(prevUser) : u;
      const prevId = prevUser?.id || prevUser?._id || prevUserIdRef.current;
      const nextId = resolvedUser?.id || resolvedUser?._id || null;

      // Security: clear previous user's offline IndexedDB cache on logout or account switch
      if (prevId && String(prevId) !== String(nextId || "")) {
        clearUserCaches(prevId).catch(() => {});
      }
      prevUserIdRef.current = nextId;

      if (resolvedUser) {
        return {
          ...resolvedUser,
          id: nextId
        };
      } else {
        return null;
      }
    });
  };

  return (
    <AuthContext.Provider
      value={{ user, setUser: setNormalizedUser }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);