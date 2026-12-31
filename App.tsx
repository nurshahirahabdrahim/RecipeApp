import "./global.css";

import { useEffect } from "react";
import { NavigationContainer } from "@react-navigation/native";
import AppNavigator from "./common/navigation/AppNavigator";
import { useRecipeStore } from "./common/stores/useRecipeStore";

export default function App() {
  const initializeStore = useRecipeStore((state) => state.initializeStore);

  useEffect(() => {
    initializeStore();
  }, [initializeStore]);

  return (
    <NavigationContainer>
      <AppNavigator />
    </NavigationContainer>
  );
}
