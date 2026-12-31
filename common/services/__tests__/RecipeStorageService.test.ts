/// <reference types="jest" />

import AsyncStorage from "@react-native-async-storage/async-storage";
import sampleRecipes from "../../mock_data/recipes.json";
import type { Recipe } from "../../types/recipe";
import { RecipeStorageService } from "../RecipeStorageService";

jest.mock("@react-native-async-storage/async-storage", () => ({
  getItem: jest.fn(),
  setItem: jest.fn(),
}));

const mockGetItem = jest.mocked(AsyncStorage.getItem);
const mockSetItem = jest.mocked(AsyncStorage.setItem);

const recipes: Recipe[] = [
  {
    id: "1",
    title: "Pancakes",
    typeId: "1",
    imageUri: null,
    ingredients: ["Flour"],
    steps: ["Mix"],
    createdAt: "2026-01-01",
    updatedAt: "2026-01-01",
  },
];

beforeEach(() => {
  jest.resetAllMocks();
  mockGetItem.mockResolvedValue(null);
  mockSetItem.mockResolvedValue(undefined);
  jest.spyOn(console, "error").mockImplementation(() => {});
});

afterEach(() => {
  jest.restoreAllMocks();
});

describe("RecipeStorageService", () => {
  it("returns stored recipes and saved IDs, or empty arrays when absent", async () => {
    mockGetItem
      .mockResolvedValueOnce(JSON.stringify(recipes))
      .mockResolvedValueOnce(JSON.stringify(["1", "2"]));

    await expect(RecipeStorageService.getRecipes()).resolves.toEqual(recipes);
    await expect(RecipeStorageService.getSavedRecipeIds()).resolves.toEqual(["1", "2"]);
    expect(mockGetItem).toHaveBeenNthCalledWith(1, "@recipe_book/recipes");
    expect(mockGetItem).toHaveBeenNthCalledWith(2, "@recipe_book/saved_recipes");

    await expect(RecipeStorageService.getRecipes()).resolves.toEqual([]);
    await expect(RecipeStorageService.getSavedRecipeIds()).resolves.toEqual([]);
  });

  it("serializes recipes and saved IDs under their respective keys", async () => {
    await RecipeStorageService.saveRecipes(recipes);
    await RecipeStorageService.saveSavedRecipeIds(["1", "2"]);

    expect(mockSetItem).toHaveBeenNthCalledWith(
      1,
      "@recipe_book/recipes",
      JSON.stringify(recipes),
    );
    expect(mockSetItem).toHaveBeenNthCalledWith(
      2,
      "@recipe_book/saved_recipes",
      JSON.stringify(["1", "2"]),
    );
  });

  it("seeds sample recipes before setting the initialization marker", async () => {
    await expect(RecipeStorageService.initializeRecipes()).resolves.toEqual(sampleRecipes);

    expect(mockGetItem).toHaveBeenCalledWith("@recipe_book/initialized");
    expect(mockSetItem).toHaveBeenNthCalledWith(
      1,
      "@recipe_book/recipes",
      JSON.stringify(sampleRecipes),
    );
    expect(mockSetItem).toHaveBeenNthCalledWith(2, "@recipe_book/initialized", "true");
  });

  it("loads existing recipes without reseeding after initialization", async () => {
    mockGetItem.mockImplementation(async (key) => {
      if (key === "@recipe_book/initialized") return "true";
      if (key === "@recipe_book/recipes") return JSON.stringify(recipes);
      return null;
    });

    await expect(RecipeStorageService.initializeRecipes()).resolves.toEqual(recipes);
    expect(mockSetItem).not.toHaveBeenCalled();
  });

  it("preserves an empty recipe list after initialization", async () => {
    mockGetItem.mockResolvedValueOnce("true").mockResolvedValueOnce(null);

    await expect(RecipeStorageService.initializeRecipes()).resolves.toEqual([]);
    expect(mockSetItem).not.toHaveBeenCalled();
  });

  it("does not mark initialization complete when seeding fails", async () => {
    const error = new Error("Write failed");
    mockSetItem.mockRejectedValueOnce(error);

    await expect(RecipeStorageService.initializeRecipes()).rejects.toBe(error);
    expect(mockSetItem).toHaveBeenCalledTimes(1);
    expect(console.error).toHaveBeenCalledWith("Failed to initialize recipes:", error);
  });

  it.each([
    ["recipes", () => RecipeStorageService.getRecipes(), "Failed to retrieve recipes:"],
    [
      "saved recipe IDs",
      () => RecipeStorageService.getSavedRecipeIds(),
      "Failed to retrieve saved recipes:",
    ],
  ])("logs and rejects invalid stored JSON for %s", async (_name, read, message) => {
    mockGetItem.mockResolvedValueOnce("{invalid");

    await expect(read()).rejects.toBeInstanceOf(SyntaxError);
    expect(console.error).toHaveBeenCalledWith(message, expect.any(SyntaxError));
  });

  it.each([
    ["recipes", () => RecipeStorageService.getRecipes(), "Failed to retrieve recipes:"],
    [
      "saved recipe IDs",
      () => RecipeStorageService.getSavedRecipeIds(),
      "Failed to retrieve saved recipes:",
    ],
    [
      "initialization marker",
      () => RecipeStorageService.initializeRecipes(),
      "Failed to initialize recipes:",
    ],
  ])("logs and propagates read errors for %s", async (_name, read, message) => {
    const error = new Error("Read failed");
    mockGetItem.mockRejectedValueOnce(error);

    await expect(read()).rejects.toBe(error);
    expect(console.error).toHaveBeenCalledWith(message, error);
  });

  it.each([
    [
      "recipes",
      () => RecipeStorageService.saveRecipes(recipes),
      "Failed to save recipes:",
    ],
    [
      "saved recipe IDs",
      () => RecipeStorageService.saveSavedRecipeIds(["1"]),
      "Failed to save saved recipes:",
    ],
  ])("logs and propagates write errors for %s", async (_name, write, message) => {
    const error = new Error("Write failed");
    mockSetItem.mockRejectedValueOnce(error);

    await expect(write()).rejects.toBe(error);
    expect(console.error).toHaveBeenCalledWith(message, error);
  });
});