import {
  ScrollView,
  Pressable,
  Text,
  TextInput,
  View,
  FlatList,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { Search, Plus, LogOut } from "lucide-react-native";
import { useRecipeStore } from "../../../common/stores/useRecipeStore";
import type { RootStackParamList } from "../../../common/navigation/AppNavigator";
import { useRecipeFilters } from "../src/hooks/useRecipeFilters";
import { useLogout } from "../../base-login/src/hooks/useLogout";
import recipeTypes from "../../../common/constants/recipetypes.json";
import RecipeCard from "../src/components/RecipeCard";
import SavedRecipeItem from "../src/components/SavedRecipeItem";

export default function HomeScreen() {
  const recipes = useRecipeStore((state) => state.recipes);
  const loading = useRecipeStore((state) => state.loading);
  const savedRecipeIds = useRecipeStore((state) => state.savedRecipeIds);
  const { handleLogout } = useLogout();

  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  const {
    selectedTypeId,
    setSelectedTypeId,
    searchQuery,
    setSearchQuery,
    filteredRecipes,
  } = useRecipeFilters(recipes);

  const savedRecipes = recipes.filter((recipe) =>
    savedRecipeIds.includes(recipe.id),
  );

  return (
    <SafeAreaView className="flex-1 bg-slate-100">
      <View className="gap-5 flex-1 px-5 pt-4">
        {/* Header */}
        {/* Header */}
        <View className="flex-row items-center justify-between">
          <Text className="text-3xl font-bold text-blue-600">Recipe Book</Text>

          <Pressable onPress={handleLogout} hitSlop={10}>
            <LogOut size={24} color="#6B7280" />
          </Pressable>
        </View>

        <Text className="ml-2 text-base text-gray-500">
          What would you like to cook today?
        </Text>

        {/* Saved Recipes */}
        {savedRecipes.length > 0 && (
          <View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {savedRecipes.map((item) => (
                <SavedRecipeItem
                  key={item.id}
                  recipe={item}
                  onPress={() =>
                    navigation.navigate("RecipeDetails", {
                      recipeId: item.id,
                    })
                  }
                />
              ))}
            </ScrollView>
          </View>
        )}

        {/* Search Bar */}
        <View className="flex-row items-center rounded-xl bg-white px-4">
          <View className="mr-2">
            <Search size={20} color="#9CA3AF" />
          </View>

          <TextInput
            placeholder="Search recipes..."
            placeholderTextColor="#9CA3AF"
            value={searchQuery}
            onChangeText={setSearchQuery}
            className="h-12 flex-1 text-base text-gray-800"
          />
        </View>

        {/* Recipe Categories */}
        <View>
          <Text className="ml-2 text-xl font-bold text-gray-800">
            Categories
          </Text>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            className="mt-4"
          >
            {/* All Category */}
            <Pressable
              onPress={() => setSelectedTypeId("0")}
              className={`mr-3 rounded-full px-5 py-3 ${
                selectedTypeId === "0" ? "bg-blue-600" : "bg-white"
              }`}
            >
              <Text
                className={`text-sm ${
                  selectedTypeId === "0"
                    ? "font-bold text-white"
                    : "font-medium text-gray-700"
                }`}
              >
                All
              </Text>
            </Pressable>

            {/* Recipe Types */}
            {recipeTypes.map((type) => {
              const isSelected = selectedTypeId === type.id;

              return (
                <Pressable
                  key={type.id}
                  onPress={() => setSelectedTypeId(type.id)}
                  className={`mr-3 rounded-full px-5 py-3 ${
                    isSelected ? "bg-blue-600" : "bg-white"
                  }`}
                >
                  <Text
                    className={`text-sm ${
                      isSelected
                        ? "font-bold text-white"
                        : "font-medium text-gray-700"
                    }`}
                  >
                    {type.name}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
        </View>

        {/* All Recipes */}
        <View className="flex-1">
          <Text className="ml-2 mb-4 text-xl font-bold text-gray-800">
            All Recipes
          </Text>

          {loading ? (
            <Text className="text-center text-gray-500">
              Loading recipes...
            </Text>
          ) : (
            <FlatList
              data={filteredRecipes}
              keyExtractor={(item) => item.id}
              numColumns={2}
              columnWrapperStyle={{ gap: 12 }}
              contentContainerStyle={{ gap: 12, paddingBottom: 24 }}
              showsVerticalScrollIndicator={false}
              renderItem={({ item }) => {
                const category = recipeTypes.find(
                  (type) => type.id === item.typeId,
                );

                return (
                  <RecipeCard
                    recipe={item}
                    categoryName={category?.name ?? "Uncategorized"}
                    onPress={() =>
                      navigation.navigate("RecipeDetails", {
                        recipeId: item.id,
                      })
                    }
                  />
                );
              }}
              ListEmptyComponent={
                <Text className="mt-8 text-center text-gray-500">
                  No recipes found.
                </Text>
              }
            />
          )}
        </View>
      </View>

      {/* Add Recipe btn */}
      <Pressable
        onPress={() => navigation.navigate("RecipeForm")}
        className="absolute bottom-6 right-6 h-14 w-14 items-center justify-center rounded-full bg-blue-600 shadow-lg"
      >
        <Plus size={28} color="#FFFFFF" />
      </Pressable>

      <StatusBar style="dark" />
    </SafeAreaView>
  );
}
