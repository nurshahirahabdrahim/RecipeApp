import { createNativeStackNavigator } from "@react-navigation/native-stack";
import HomeScreen from "../../modules/base-home/screens/HomeScreen";
import RecipeFormScreen from "../../modules/feature-recipe/screens/RecipeFormScreen";
import RecipeDetailsScreen from "../../modules/feature-recipe/screens/RecipeDetailsScreen";
import LoginScreen from "../../modules/base-login/screens/LoginScreen";

export type RootStackParamList = {
  Login: undefined;
  Home: undefined;
  RecipeForm: { recipeId?: string } | undefined;
  RecipeDetails: { recipeId: string };
};

const Stack = createNativeStackNavigator<RootStackParamList>();

interface AppNavigatorProps {
  isAuthenticated: boolean;
}

export default function AppNavigator({ isAuthenticated }: AppNavigatorProps) {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      {!isAuthenticated ? (
        <Stack.Screen name="Login" component={LoginScreen} />
      ) : (
        <>
          <Stack.Screen name="Home" component={HomeScreen} />
          <Stack.Screen name="RecipeForm" component={RecipeFormScreen} />
          <Stack.Screen name="RecipeDetails" component={RecipeDetailsScreen} />
        </>
      )}
    </Stack.Navigator>
  );
}
