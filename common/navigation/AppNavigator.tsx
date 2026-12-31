import { createNativeStackNavigator } from "@react-navigation/native-stack";
import HomeScreen from "../../modules/base-home/screens/HomeScreen";
import RecipeFormScreen from "../../modules/feature-recipe/screens/RecipeFormScreen";
import RecipeDetailsScreen from "../../modules/feature-recipe/screens/RecipeDetailsScreen";

export type RootStackParamList = {
  Home: undefined;
  RecipeForm: { recipeId?: string } | undefined;
  RecipeDetails: { recipeId: string };
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function AppNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen
        name="Home"
        component={HomeScreen}
        options={{ title: "Recipe Book" }}
      />

      <Stack.Screen
        name="RecipeForm"
        component={RecipeFormScreen}
        options={{ title: "Recipe Form" }}
      />

      <Stack.Screen
        name="RecipeDetails"
        component={RecipeDetailsScreen}
        options={{ title: "Recipe Details" }}
      />
    </Stack.Navigator>
  );
}
