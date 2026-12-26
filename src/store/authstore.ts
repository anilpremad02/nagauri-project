
import { create } from "zustand";
import type { AuthUser } from "../types/auth.type";

interface AuthState {
  pendingVerificationEmail: string | null;
  token: string | null;
  user: AuthUser | null;
  isAuthenticated: boolean;

  setPendingVerificationEmail: (email: string) => void;
  clearPendingVerificationEmail: () => void;
  setAuth: (token: string, user: AuthUser) => void;
  updateUser: (user: Partial<AuthUser>) => void;
  logout: () => void;
}

const getStoredUser = (): AuthUser | null => {
  try {
    const user = localStorage.getItem("authUser");
    return user ? (JSON.parse(user) as AuthUser) : null;
  } catch {
    return null;
  }
};

const getStoredToken = (): string | null => {
  return localStorage.getItem("accessToken");
};

export const useAuthStore = create<AuthState>((set, get) => ({
  pendingVerificationEmail: null,
  token: getStoredToken(),
  user: getStoredUser(),
  isAuthenticated: !!getStoredToken(),

  setPendingVerificationEmail: (email) =>
    set({ pendingVerificationEmail: email }),

  clearPendingVerificationEmail: () =>
    set({ pendingVerificationEmail: null }),

  setAuth: (token, user) => {
    localStorage.setItem("accessToken", token);
    localStorage.setItem("authUser", JSON.stringify(user));

    set({
      token,
      user,
      isAuthenticated: true,
      pendingVerificationEmail: null,
    });
  },

  updateUser: (updatedUser) => {
    const currentUser = get().user;

    if (!currentUser) return;

    const nextUser = {
      ...currentUser,
      ...updatedUser,
    };

    localStorage.setItem("authUser", JSON.stringify(nextUser));

    set({ user: nextUser });
  },

  logout: () => {
    localStorage.removeItem("accessToken");
    localStorage.removeItem("authUser");

    set({
      token: null,
      user: null,
      isAuthenticated: false,
      pendingVerificationEmail: null,
    });
  },
}));
