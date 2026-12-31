import { create } from "zustand";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { AuthService } from "../services/AuthService";

const AUTH_STORAGE_KEY = "@recipe_book/authenticated";

interface AuthStoreState {
  isAuthenticated: boolean;
  loading: boolean;
}

interface AuthStoreActions {
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => Promise<void>;
  initializeAuth: () => Promise<void>;
}

type AuthStore = AuthStoreState & AuthStoreActions;

export const useAuthStore = create<AuthStore>((set) => ({
  isAuthenticated: false,
  loading: true,

  login: async (email, password) => {
    const isValid = await AuthService.login(email, password);

    if (!isValid) {
      return false;
    }

    await AsyncStorage.setItem(AUTH_STORAGE_KEY, "true");

    set({ isAuthenticated: true });

    return true;
  },

  logout: async () => {
    await AsyncStorage.removeItem(AUTH_STORAGE_KEY);

    set({ isAuthenticated: false });
  },

  initializeAuth: async () => {
    try {
      const authenticated = await AsyncStorage.getItem(AUTH_STORAGE_KEY);

      set({ isAuthenticated: authenticated === "true" });
    } catch (error) {
      console.error("Failed to initialize authentication:", error);
      set({ isAuthenticated: false });
    } finally {
      set({ loading: false });
    }
  },
}));
