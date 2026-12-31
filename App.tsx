import "./global.css";

import { useEffect } from "react";
import { ActivityIndicator, View } from "react-native";
import { NavigationContainer } from "@react-navigation/native";
import AppNavigator from "./common/navigation/AppNavigator";
import { useRecipeStore } from "./common/stores/useRecipeStore";
import { useAuthStore } from "./common/stores/useAuthStore";

export default function App() {
  const initializeStore = useRecipeStore((state) => state.initializeStore);

  const initializeAuth = useAuthStore((state) => state.initializeAuth);

  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  const authLoading = useAuthStore((state) => state.loading);

  useEffect(() => {
    initializeStore();
    initializeAuth();
  }, [initializeStore, initializeAuth]);

  if (authLoading) {
    return (
      <View className="flex-1 items-center justify-center bg-slate-100">
        <ActivityIndicator size="large" color="#2563EB" />
      </View>
    );
  }

  return (
    <NavigationContainer>
      <AppNavigator isAuthenticated={isAuthenticated} />
    </NavigationContainer>
  );
}
