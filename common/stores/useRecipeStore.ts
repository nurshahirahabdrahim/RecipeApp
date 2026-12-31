import { create } from "zustand";
import type { Recipe } from "../types/recipe";
import { RecipeStorageService } from "../services/RecipeStorageService";
import { ImageStorageService } from "../services/ImageStorageService";

interface RecipeStoreState {
  recipes: Recipe[];
  loading: boolean;
  savedRecipeIds: string[];
}

interface RecipeStoreActions {
  setRecipes: (recipes: Recipe[]) => void;
  setLoading: (loading: boolean) => void;
  addRecipe: (recipe: Recipe) => Promise<void>;
  updateRecipe: (recipe: Recipe) => Promise<void>;
  deleteRecipe: (recipeId: string) => Promise<void>;
  toggleSavedRecipe: (recipeId: string) => Promise<void>;
  initializeStore: () => Promise<void>;
}

type RecipeStore = RecipeStoreState & RecipeStoreActions;

const initialState: RecipeStoreState = {
  recipes: [],
  loading: true,
  savedRecipeIds: [],
};

export const useRecipeStore = create<RecipeStore>((set, get) => ({
  ...initialState,

  setRecipes: (recipes) => set({ recipes }),
  setLoading: (loading) => set({ loading }),

  initializeStore: async () => {
    try {
      set({ loading: true });

      const [recipes, savedRecipeIds] = await Promise.all([
        RecipeStorageService.initializeRecipes(),
        RecipeStorageService.getSavedRecipeIds(),
      ]);

      set({ recipes, savedRecipeIds });
    } catch (error) {
      console.error("Failed to initialize recipe store:", error);
    } finally {
      set({ loading: false });
    }
  },

  addRecipe: async (recipe) => {
    const updatedRecipes = [...get().recipes, recipe];

    set({ recipes: updatedRecipes });

    await RecipeStorageService.saveRecipes(updatedRecipes);
  },
  updateRecipe: async (updatedRecipe) => {
    const updatedRecipes = get().recipes.map((recipe) =>
      recipe.id === updatedRecipe.id ? updatedRecipe : recipe,
    );

    set({ recipes: updatedRecipes });

    await RecipeStorageService.saveRecipes(updatedRecipes);
  },
  deleteRecipe: async (recipeId) => {
    const recipe = get().recipes.find((item) => item.id === recipeId);

    const updatedRecipes = get().recipes.filter(
      (recipe) => recipe.id !== recipeId,
    );

    const updatedSavedIds = get().savedRecipeIds.filter(
      (id) => id !== recipeId,
    );

    set({
      recipes: updatedRecipes,
      savedRecipeIds: updatedSavedIds,
    });

    await Promise.all([
      RecipeStorageService.saveRecipes(updatedRecipes),
      RecipeStorageService.saveSavedRecipeIds(updatedSavedIds),
    ]);

    if (recipe?.imageUri) {
      try {
        await ImageStorageService.deleteImage(recipe.imageUri);
      } catch (error) {
        console.error("Failed to delete recipe image:", error);
      }
    }
  },
  toggleSavedRecipe: async (recipeId) => {
    const currentSavedIds = get().savedRecipeIds;

    const updatedSavedIds = currentSavedIds.includes(recipeId)
      ? currentSavedIds.filter((id) => id !== recipeId)
      : [...currentSavedIds, recipeId];

    set({ savedRecipeIds: updatedSavedIds });

    await RecipeStorageService.saveSavedRecipeIds(updatedSavedIds);
  },
}));
