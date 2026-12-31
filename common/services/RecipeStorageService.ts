import AsyncStorage from "@react-native-async-storage/async-storage";
import type { Recipe } from "../types/recipe";
import sampleRecipes from "../mock_data/recipes.json";

const RECIPE_STORAGE_KEY = "@recipe_book/recipes";
const RECIPE_INITIALIZED_KEY = "@recipe_book/initialized";
const SAVED_RECIPE_STORAGE_KEY = "@recipe_book/saved_recipes";

export class RecipeStorageService {
  static async getRecipes(): Promise<Recipe[]> {
    try {
      const storedRecipes = await AsyncStorage.getItem(RECIPE_STORAGE_KEY);

      if (storedRecipes) {
        return JSON.parse(storedRecipes) as Recipe[];
      }

      return [];
    } catch (error) {
      console.error("Failed to retrieve recipes:", error);
      throw error;
    }
  }

  static async saveRecipes(recipes: Recipe[]): Promise<void> {
    try {
      await AsyncStorage.setItem(RECIPE_STORAGE_KEY, JSON.stringify(recipes));
    } catch (error) {
      console.error("Failed to save recipes:", error);
      throw error;
    }
  }

  static async getSavedRecipeIds(): Promise<string[]> {
    try {
      const storedIds = await AsyncStorage.getItem(SAVED_RECIPE_STORAGE_KEY);

      if (storedIds) {
        return JSON.parse(storedIds) as string[];
      }

      return [];
    } catch (error) {
      console.error("Failed to retrieve saved recipes:", error);
      throw error;
    }
  }

  static async saveSavedRecipeIds(recipeIds: string[]): Promise<void> {
    try {
      await AsyncStorage.setItem(
        SAVED_RECIPE_STORAGE_KEY,
        JSON.stringify(recipeIds),
      );
    } catch (error) {
      console.error("Failed to save saved recipes:", error);
      throw error;
    }
  }

  static async initializeRecipes(): Promise<Recipe[]> {
    try {
      const isInitialized = await AsyncStorage.getItem(RECIPE_INITIALIZED_KEY);

      if (isInitialized === "true") {
        return this.getRecipes();
      }

      await this.saveRecipes(sampleRecipes as Recipe[]);

      await AsyncStorage.setItem(RECIPE_INITIALIZED_KEY, "true");

      return sampleRecipes as Recipe[];
    } catch (error) {
      console.error("Failed to initialize recipes:", error);
      throw error;
    }
  }
}
