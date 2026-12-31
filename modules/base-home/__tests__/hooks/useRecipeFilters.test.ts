/// <reference types="jest" />

import { act, renderHook } from "@testing-library/react-native";
import type { Recipe } from "../../../../common/types/recipe";
import { useRecipeFilters } from "../../src/hooks/useRecipeFilters";

const recipes: Recipe[] = [
  {
    id: "1",
    title: "Apple Pancakes",
    typeId: "1",
    imageUri: null,
    ingredients: [],
    steps: [],
    createdAt: "2026-01-01",
    updatedAt: "2026-01-01",
  },
  {
    id: "2",
    title: "apple salad",
    typeId: "2",
    imageUri: null,
    ingredients: [],
    steps: [],
    createdAt: "2026-01-01",
    updatedAt: "2026-01-01",
  },
  {
    id: "3",
    title: "Toast",
    typeId: "1",
    imageUri: null,
    ingredients: [],
    steps: [],
    createdAt: "2026-01-01",
    updatedAt: "2026-01-01",
  },
];

describe("useRecipeFilters", () => {
  it("initially returns all recipes in their original order", async () => {
    const { result } = await renderHook(() => useRecipeFilters(recipes));

    expect(result.current.selectedTypeId).toBe("0");
    expect(result.current.searchQuery).toBe("");
    expect(result.current.filteredRecipes).toEqual(recipes);
  });

  it("filters by category and restores all categories when reset", async () => {
    const { result } = await renderHook(() => useRecipeFilters(recipes));

    await act(() => result.current.setSelectedTypeId("1"));
    expect(result.current.filteredRecipes).toEqual([recipes[0], recipes[2]]);

    await act(() => result.current.setSelectedTypeId("missing"));
    expect(result.current.filteredRecipes).toEqual([]);

    await act(() => result.current.setSelectedTypeId("0"));
    expect(result.current.filteredRecipes).toEqual(recipes);
  });

  it("searches titles case-insensitively and restores results when cleared", async () => {
    const { result } = await renderHook(() => useRecipeFilters(recipes));

    await act(() => result.current.setSearchQuery("pPlE"));
    expect(result.current.filteredRecipes).toEqual([recipes[0], recipes[1]]);

    await act(() => result.current.setSearchQuery("missing"));
    expect(result.current.filteredRecipes).toEqual([]);

    await act(() => result.current.setSearchQuery(""));
    expect(result.current.filteredRecipes).toEqual(recipes);
  });

  it("combines category and search filters", async () => {
    const { result } = await renderHook(() => useRecipeFilters(recipes));

    await act(() => {
      result.current.setSearchQuery("APPLE");
      result.current.setSelectedTypeId("1");
    });
    expect(result.current.filteredRecipes).toEqual([recipes[0]]);

    await act(() => result.current.setSelectedTypeId("0"));
    expect(result.current.filteredRecipes).toEqual([recipes[0], recipes[1]]);
  });

  it("recalculates results when the recipe list changes without resetting filters", async () => {
    const { result, rerender } = await renderHook(
      (items: Recipe[]) => useRecipeFilters(items),
      { initialProps: recipes },
    );
    await act(() => {
      result.current.setSearchQuery("apple");
      result.current.setSelectedTypeId("1");
    });

    const newRecipe = { ...recipes[0], id: "4", title: "Apple Waffles" };
    await rerender([recipes[1], newRecipe]);
    expect(result.current.filteredRecipes).toEqual([newRecipe]);
    expect(result.current.selectedTypeId).toBe("1");
    expect(result.current.searchQuery).toBe("apple");

    await rerender([]);
    expect(result.current.filteredRecipes).toEqual([]);
  });
});