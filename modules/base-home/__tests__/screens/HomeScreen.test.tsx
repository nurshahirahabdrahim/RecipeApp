/// <reference types="jest" />

import { act, fireEvent, render, screen } from "@testing-library/react-native";
import { useRecipeStore } from "../../../../common/stores/useRecipeStore";
import type { Recipe } from "../../../../common/types/recipe";
import HomeScreen from "../../screens/HomeScreen";
import * as recipeFilters from "../../src/hooks/useRecipeFilters";

const mockNavigate = jest.fn();

jest.mock("@react-navigation/native", () => ({
  useNavigation: () => ({ navigate: mockNavigate }),
}));

jest.mock("react-native-safe-area-context", () => ({
  SafeAreaView: jest.requireActual<typeof import("react-native")>("react-native").View,
}));

jest.mock("lucide-react-native", () => {
  const React = jest.requireActual<typeof import("react")>("react");
  const { Text } = jest.requireActual<typeof import("react-native")>("react-native");
  return {
    Search: () => null,
    Plus: () => React.createElement(Text, null, "Add recipe icon"),
  };
});

jest.mock("../../../../common/services/RecipeStorageService", () => ({}));
jest.mock("../../../../common/services/ImageStorageService", () => ({}));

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
    title: "Apple Salad",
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

beforeEach(() => {
  mockNavigate.mockClear();
  useRecipeStore.setState({ recipes, loading: false, savedRecipeIds: [] });
});

afterEach(() => {
  jest.restoreAllMocks();
});

describe("HomeScreen", () => {
  it("shows loading instead of the recipe list", async () => {
    useRecipeStore.setState({ loading: true });

    await render(<HomeScreen />);

    expect(screen.getByText("Loading recipes...")).toBeTruthy();
    expect(screen.queryByText("Apple Pancakes")).toBeNull();
    expect(screen.queryByText("No recipes found.")).toBeNull();
  });

  it("combines case-insensitive search with category selection and resets the category", async () => {
    await render(<HomeScreen />);

    await fireEvent.changeText(screen.getByPlaceholderText("Search recipes..."), "APPLE");
    expect(screen.getByText("Apple Pancakes")).toBeTruthy();
    expect(screen.getByText("Apple Salad")).toBeTruthy();
    expect(screen.queryByText("Toast")).toBeNull();

    await fireEvent.press(screen.getAllByText("Breakfast")[0]);
    expect(screen.getByText("Apple Pancakes")).toBeTruthy();
    expect(screen.queryByText("Apple Salad")).toBeNull();
    expect(screen.queryByText("Toast")).toBeNull();

    await fireEvent.press(screen.getByText("All"));
    expect(screen.getByText("Apple Salad")).toBeTruthy();

    await fireEvent.changeText(screen.getByPlaceholderText("Search recipes..."), "missing");
    expect(screen.getByText("No recipes found.")).toBeTruthy();
  });

  it("applies active filters when recipes change in the store", async () => {
    await render(<HomeScreen />);
    await fireEvent.changeText(screen.getByPlaceholderText("Search recipes..."), "apple");
    await fireEvent.press(screen.getAllByText("Breakfast")[0]);

    await act(() => {
      useRecipeStore.setState({
        recipes: [
          recipes[1],
          { ...recipes[0], id: "4", title: "Apple Waffles" },
        ],
      });
    });

    expect(screen.getByText("Apple Waffles")).toBeTruthy();
    expect(screen.queryByText("Apple Pancakes")).toBeNull();
    expect(screen.queryByText("Apple Salad")).toBeNull();
  });

  it("renders and forwards filter interactions using the filter hook", async () => {
    const setSelectedTypeId = jest.fn();
    const setSearchQuery = jest.fn();
    const useRecipeFilters = jest.spyOn(recipeFilters, "useRecipeFilters").mockReturnValue({
      selectedTypeId: "2",
      setSelectedTypeId,
      searchQuery: "sal",
      setSearchQuery,
      filteredRecipes: [recipes[1]],
    });

    await render(<HomeScreen />);

    expect(useRecipeFilters).toHaveBeenLastCalledWith(recipes);
    expect(screen.getByDisplayValue("sal")).toBeTruthy();
    expect(screen.getByText("Apple Salad")).toBeTruthy();
    expect(screen.queryByText("Apple Pancakes")).toBeNull();

    await fireEvent.changeText(screen.getByPlaceholderText("Search recipes..."), "toast");
    await fireEvent.press(screen.getByText("Breakfast"));
    expect(setSearchQuery).toHaveBeenCalledWith("toast");
    expect(setSelectedTypeId).toHaveBeenCalledWith("1");
  });

  it("shows saved recipes independently of filters and opens them", async () => {
    useRecipeStore.setState({ savedRecipeIds: ["2", "missing"] });
    await render(<HomeScreen />);

    expect(screen.getAllByText("Apple Salad")).toHaveLength(2);
    await fireEvent.changeText(screen.getByPlaceholderText("Search recipes..."), "toast");
    expect(screen.getAllByText("Apple Salad")).toHaveLength(1);
    expect(screen.getByText("Toast")).toBeTruthy();

    await fireEvent.press(screen.getByText("Apple Salad"));
    expect(mockNavigate).toHaveBeenCalledWith("RecipeDetails", { recipeId: "2" });
  });

  it("opens a recipe card and the new recipe form", async () => {
    await render(<HomeScreen />);

    await fireEvent.press(screen.getByText("Apple Pancakes"));
    expect(mockNavigate).toHaveBeenCalledWith("RecipeDetails", { recipeId: "1" });

    await fireEvent.press(screen.getByText("Add recipe icon"));
    expect(mockNavigate).toHaveBeenCalledWith("RecipeForm");
  });

  it("shows the empty state when there are no recipes", async () => {
    useRecipeStore.setState({ recipes: [], savedRecipeIds: ["missing"] });
    await render(<HomeScreen />);

    expect(screen.getByText("No recipes found.")).toBeTruthy();
  });
});