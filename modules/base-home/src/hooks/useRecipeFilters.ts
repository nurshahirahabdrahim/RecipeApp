import { useState } from "react";
import type { Recipe } from "../../../../common/types/recipe";

export function useRecipeFilters(recipes: Recipe[]) {
  const [selectedTypeId, setSelectedTypeId] = useState("0");
  const [searchQuery, setSearchQuery] = useState("");

  const filteredRecipes = recipes.filter((recipe) => {
    const matchesType =
      selectedTypeId === "0" || recipe.typeId === selectedTypeId;

    const matchesSearch = recipe.title
      .toLowerCase()
      .includes(searchQuery.toLowerCase());

    return matchesType && matchesSearch;
  });

  return {
    selectedTypeId,
    setSelectedTypeId,
    searchQuery,
    setSearchQuery,
    filteredRecipes,
  };
}
