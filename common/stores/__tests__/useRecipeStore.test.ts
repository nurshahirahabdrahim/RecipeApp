/// <reference types="jest" />

import { ImageStorageService } from "../../services/ImageStorageService";
import { RecipeStorageService } from "../../services/RecipeStorageService";
import type { Recipe } from "../../types/recipe";
import { useRecipeStore } from "../useRecipeStore";

jest.mock("../../services/RecipeStorageService", () => ({
  RecipeStorageService: {
    initializeRecipes: jest.fn(),
    getSavedRecipeIds: jest.fn(),
    saveRecipes: jest.fn(),
    saveSavedRecipeIds: jest.fn(),
  },
}));

jest.mock("../../services/ImageStorageService", () => ({
  ImageStorageService: { deleteImage: jest.fn() },
}));

const mockInitializeRecipes = jest.mocked(RecipeStorageService.initializeRecipes);
const mockGetSavedRecipeIds = jest.mocked(RecipeStorageService.getSavedRecipeIds);
const mockSaveRecipes = jest.mocked(RecipeStorageService.saveRecipes);
const mockSaveSavedRecipeIds = jest.mocked(RecipeStorageService.saveSavedRecipeIds);
const mockDeleteImage = jest.mocked(ImageStorageService.deleteImage);

const firstRecipe: Recipe = {
  id: "1",
  title: "Pancakes",
  typeId: "1",
  imageUri: "file:///documents/recipe-images/pancakes.jpg",
  ingredients: ["Flour"],
  steps: ["Mix"],
  createdAt: "2026-01-01",
  updatedAt: "2026-01-01",
};

const secondRecipe: Recipe = {
  ...firstRecipe,
  id: "2",
  title: "Salad",
  imageUri: null,
};

beforeEach(() => {
  jest.resetAllMocks();
  mockInitializeRecipes.mockResolvedValue([]);
  mockGetSavedRecipeIds.mockResolvedValue([]);
  mockSaveRecipes.mockResolvedValue(undefined);
  mockSaveSavedRecipeIds.mockResolvedValue(undefined);
  mockDeleteImage.mockResolvedValue(undefined);
  useRecipeStore.setState({ recipes: [], savedRecipeIds: [], loading: false });
  jest.spyOn(console, "error").mockImplementation(() => {});
});

afterEach(() => {
  jest.restoreAllMocks();
});

describe("useRecipeStore", () => {
  it("loads recipes and saved IDs while tracking loading state", async () => {
    let resolveRecipes: (recipes: Recipe[]) => void = () => {
      throw new Error("Recipe loading was not started");
    };
    mockInitializeRecipes.mockReturnValueOnce(
      new Promise<Recipe[]>((resolve) => {
        resolveRecipes = resolve;
      }),
    );
    mockGetSavedRecipeIds.mockResolvedValueOnce(["1"]);

    const initialization = useRecipeStore.getState().initializeStore();
    expect(useRecipeStore.getState().loading).toBe(true);
    expect(mockInitializeRecipes).toHaveBeenCalledTimes(1);
    expect(mockGetSavedRecipeIds).toHaveBeenCalledTimes(1);

    resolveRecipes([firstRecipe]);
    await initialization;
    expect(useRecipeStore.getState()).toMatchObject({
      recipes: [firstRecipe],
      savedRecipeIds: ["1"],
      loading: false,
    });
  });

  it("logs initialization failures, retains existing data, and stops loading", async () => {
    const error = new Error("Read failed");
    useRecipeStore.setState({ recipes: [firstRecipe], savedRecipeIds: ["1"] });
    mockGetSavedRecipeIds.mockRejectedValueOnce(error);

    await useRecipeStore.getState().initializeStore();

    expect(console.error).toHaveBeenCalledWith("Failed to initialize recipe store:", error);
    expect(useRecipeStore.getState()).toMatchObject({
      recipes: [firstRecipe],
      savedRecipeIds: ["1"],
      loading: false,
    });
  });

  it("adds and updates recipes while persisting the full list", async () => {
    useRecipeStore.setState({ recipes: [firstRecipe] });
    await useRecipeStore.getState().addRecipe(secondRecipe);

    expect(useRecipeStore.getState().recipes).toEqual([firstRecipe, secondRecipe]);
    expect(mockSaveRecipes).toHaveBeenLastCalledWith([firstRecipe, secondRecipe]);

    const updated = { ...firstRecipe, title: "Updated pancakes" };
    await useRecipeStore.getState().updateRecipe(updated);
    expect(useRecipeStore.getState().recipes).toEqual([updated, secondRecipe]);
    expect(mockSaveRecipes).toHaveBeenLastCalledWith([updated, secondRecipe]);
  });

  it("toggles saved IDs and persists each change", async () => {
    useRecipeStore.setState({ savedRecipeIds: ["2"] });

    await useRecipeStore.getState().toggleSavedRecipe("1");
    expect(useRecipeStore.getState().savedRecipeIds).toEqual(["2", "1"]);
    expect(mockSaveSavedRecipeIds).toHaveBeenLastCalledWith(["2", "1"]);

    await useRecipeStore.getState().toggleSavedRecipe("1");
    expect(useRecipeStore.getState().savedRecipeIds).toEqual(["2"]);
    expect(mockSaveSavedRecipeIds).toHaveBeenLastCalledWith(["2"]);
  });

  it("deletes a recipe, its saved ID, and its image", async () => {
    useRecipeStore.setState({
      recipes: [firstRecipe, secondRecipe],
      savedRecipeIds: ["1", "2"],
    });

    await useRecipeStore.getState().deleteRecipe("1");

    expect(useRecipeStore.getState()).toMatchObject({
      recipes: [secondRecipe],
      savedRecipeIds: ["2"],
    });
    expect(mockSaveRecipes).toHaveBeenCalledWith([secondRecipe]);
    expect(mockSaveSavedRecipeIds).toHaveBeenCalledWith(["2"]);
    expect(mockDeleteImage).toHaveBeenCalledWith(firstRecipe.imageUri);
    expect(mockDeleteImage.mock.invocationCallOrder[0]).toBeGreaterThan(
      mockSaveRecipes.mock.invocationCallOrder[0],
    );
    expect(mockDeleteImage.mock.invocationCallOrder[0]).toBeGreaterThan(
      mockSaveSavedRecipeIds.mock.invocationCallOrder[0],
    );
  });

  it("does not delete an image when the recipe has none or is missing", async () => {
    useRecipeStore.setState({ recipes: [secondRecipe], savedRecipeIds: ["2"] });

    await useRecipeStore.getState().deleteRecipe("missing");
    expect(useRecipeStore.getState().recipes).toEqual([secondRecipe]);
    expect(useRecipeStore.getState().savedRecipeIds).toEqual(["2"]);

    await useRecipeStore.getState().deleteRecipe("2");
    expect(useRecipeStore.getState().recipes).toEqual([]);
    expect(useRecipeStore.getState().savedRecipeIds).toEqual([]);
    expect(mockDeleteImage).not.toHaveBeenCalled();
  });

  it("logs image deletion failures without rejecting a completed recipe deletion", async () => {
    const error = new Error("Image deletion failed");
    useRecipeStore.setState({ recipes: [firstRecipe], savedRecipeIds: ["1"] });
    mockDeleteImage.mockRejectedValueOnce(error);

    await expect(useRecipeStore.getState().deleteRecipe("1")).resolves.toBeUndefined();

    expect(console.error).toHaveBeenCalledWith("Failed to delete recipe image:", error);
    expect(useRecipeStore.getState()).toMatchObject({ recipes: [], savedRecipeIds: [] });
  });

  it("propagates recipe persistence errors after updating the state", async () => {
    const error = new Error("Write failed");
    mockSaveRecipes.mockRejectedValueOnce(error);

    await expect(useRecipeStore.getState().addRecipe(firstRecipe)).rejects.toBe(error);
    expect(useRecipeStore.getState().recipes).toEqual([firstRecipe]);
  });

  it("propagates saved-ID persistence errors after updating the state", async () => {
    const error = new Error("Write failed");
    mockSaveSavedRecipeIds.mockRejectedValueOnce(error);

    await expect(useRecipeStore.getState().toggleSavedRecipe("1")).rejects.toBe(error);
    expect(useRecipeStore.getState().savedRecipeIds).toEqual(["1"]);
  });

  it("does not delete the image if persisting a recipe deletion fails", async () => {
    const error = new Error("Write failed");
    useRecipeStore.setState({ recipes: [firstRecipe], savedRecipeIds: ["1"] });
    mockSaveSavedRecipeIds.mockRejectedValueOnce(error);

    await expect(useRecipeStore.getState().deleteRecipe("1")).rejects.toBe(error);
    expect(mockSaveRecipes).toHaveBeenCalledWith([]);
    expect(mockDeleteImage).not.toHaveBeenCalled();
    expect(useRecipeStore.getState()).toMatchObject({ recipes: [], savedRecipeIds: [] });
  });
});