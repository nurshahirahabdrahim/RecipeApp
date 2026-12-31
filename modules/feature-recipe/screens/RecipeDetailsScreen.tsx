import { Heart, Pencil, Trash2 } from "lucide-react-native";
import { Image, ScrollView, Text, View, Pressable, Alert } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRoute } from "@react-navigation/native";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import type { RouteProp } from "@react-navigation/native";
import { useRecipeStore } from "../../../common/stores/useRecipeStore";
import type { RootStackParamList } from "../../../common/navigation/AppNavigator";
import recipeTypes from "../../../common/constants/recipetypes.json";
import AppHeader from "../../../common/components/AppHeader";

type RecipeDetailsRouteProp = RouteProp<RootStackParamList, "RecipeDetails">;
type RecipeDetailsNavigationProp =
  NativeStackNavigationProp<RootStackParamList>;

export default function RecipeDetailsScreen() {
  const route = useRoute<RecipeDetailsRouteProp>();
  const { recipeId } = route.params;

  const recipe = useRecipeStore((state) =>
    state.recipes.find((item) => item.id === recipeId),
  );
  const savedRecipeIds = useRecipeStore((state) => state.savedRecipeIds);
  const toggleSavedRecipe = useRecipeStore((state) => state.toggleSavedRecipe);
  const deleteRecipe = useRecipeStore((state) => state.deleteRecipe);

  const navigation = useNavigation<RecipeDetailsNavigationProp>();

  const isSaved = savedRecipeIds.includes(recipeId);
  const category = recipeTypes.find((type) => type.id === recipe?.typeId);

  if (!recipe) {
    return (
      <SafeAreaView className="flex-1 items-center justify-center bg-slate-100">
        <Text className="text-base text-gray-500">Recipe not found.</Text>
      </SafeAreaView>
    );
  }

  const handleDeleteRecipe = () => {
    Alert.alert(
      "Delete Recipe",
      `Are you sure you want to delete "${recipe.title}"?`,
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            try {
              await deleteRecipe(recipeId);
              navigation.goBack();
            } catch (error) {
              console.error("Failed to delete recipe:", error);
              Alert.alert("Error", "Unable to delete recipe.");
            }
          },
        },
      ],
    );
  };

  return (
    <SafeAreaView className="flex-1 bg-white">
      <AppHeader title="Recipe Details" onBack={() => navigation.goBack()} />
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Recipe Image */}
        {recipe.imageUri && (
          <Image
            source={{ uri: recipe.imageUri }}
            className="h-72 w-full"
            resizeMode="cover"
          />
        )}

        <View className="gap-5 p-6">
          {/* Recipe Details */}
          <View>
            <View className="flex-row items-center justify-between">
              <Text className="flex-1 text-2xl font-bold text-gray-800">
                {recipe.title}
              </Text>

              <Pressable
                onPress={() => toggleSavedRecipe(recipeId)}
                hitSlop={10}
              >
                <Heart
                  size={26}
                  color={isSaved ? "#EF4444" : "#9CA3AF"}
                  fill={isSaved ? "#EF4444" : "transparent"}
                />
              </Pressable>
            </View>

            <Text className="mt-2 text-sm font-medium text-blue-600">
              {category?.name ?? "Uncategorized"}
            </Text>

            {recipe.description && (
              <Text className="mt-3 text-base leading-6 text-gray-600">
                {recipe.description}
              </Text>
            )}
          </View>

          {/* Ingredients */}
          <View>
            <Text className="mb-3 text-xl font-bold text-gray-800">
              Ingredients
            </Text>

            <View className="gap-3 rounded-xl bg-white p-4">
              {recipe.ingredients.map((ingredient, index) => (
                <Text key={index} className="text-base text-gray-700">
                  • {ingredient}
                </Text>
              ))}
            </View>
          </View>

          {/* Cooking Steps */}
          <View>
            <Text className="mb-3 text-xl font-bold text-gray-800">
              Cooking Steps
            </Text>

            <View className="gap-4 rounded-xl bg-white p-4">
              {recipe.steps.map((step, index) => (
                <View key={index} className="flex-row gap-3">
                  <Text className="font-bold text-blue-600">{index + 1}.</Text>

                  <Text className="flex-1 text-base leading-6 text-gray-700">
                    {step}
                  </Text>
                </View>
              ))}
            </View>
          </View>
        </View>

        {/* Bottom Action Buttons */}
        <View className="flex-row gap-3 border-gray-200 bg-white p-4">
          <Pressable
            onPress={() =>
              navigation.navigate("RecipeForm", {
                recipeId: recipe.id,
              })
            }
            className="flex-1 flex-row items-center justify-center gap-2 rounded-xl bg-blue-600 p-4"
          >
            <Pencil size={18} color="#FFFFFF" />
            <Text className="font-bold text-white">Edit Recipe</Text>
          </Pressable>

          <Pressable
            onPress={handleDeleteRecipe}
            className="flex-1 flex-row items-center justify-center gap-2 rounded-xl bg-red-600 p-4"
          >
            <Trash2 size={18} color="#FFFFFF" />
            <Text className="font-bold text-white">Delete</Text>
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
