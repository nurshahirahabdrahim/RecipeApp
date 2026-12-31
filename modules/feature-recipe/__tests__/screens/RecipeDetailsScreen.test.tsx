/// <reference types="jest" />

import { act, fireEvent, render, screen } from "@testing-library/react-native";
import { Alert } from "react-native";
import { useRecipeStore } from "../../../../common/stores/useRecipeStore";
import type { Recipe } from "../../../../common/types/recipe";
import RecipeDetailsScreen from "../../screens/RecipeDetailsScreen";

const mockNavigate = jest.fn();
const mockGoBack = jest.fn();
const mockToggleSaved = jest.fn<Promise<void>, [string]>();
const mockDeleteRecipe = jest.fn<Promise<void>, [string]>();

jest.mock("@react-navigation/native", () => ({
  useRoute: () => ({ params: { recipeId: "1" } }),
  useNavigation: () => ({ navigate: mockNavigate, goBack: mockGoBack }),
}));

jest.mock("react-native-safe-area-context", () => ({
  SafeAreaView: jest.requireActual<typeof import("react-native")>("react-native").View,
}));

jest.mock("lucide-react-native", () => {
  const React = jest.requireActual<typeof import("react")>("react");
  const { Text } = jest.requireActual<typeof import("react-native")>("react-native");
  return {
    Heart: (props: { fill: string }) =>
      React.createElement(Text, { testID: "heart-icon", ...props }, "Toggle saved"),
    ArrowLeft: () => React.createElement(Text, null, "Back"),
    Pencil: () => null,
    Trash2: () => null,
  };
});

jest.mock("../../../../common/services/RecipeStorageService", () => ({}));
jest.mock("../../../../common/services/ImageStorageService", () => ({}));

const recipe: Recipe = {
  id: "1",
  title: "Apple Pancakes",
  description: "A quick breakfast",
  typeId: "1",
  imageUri: "https://example.com/pancakes.jpg",
  ingredients: ["Apple", "Flour"],
  steps: ["Mix ingredients", "Cook pancakes"],
  createdAt: "2026-01-01",
  updatedAt: "2026-01-01",
};

beforeEach(() => {
  jest.clearAllMocks();
  mockToggleSaved.mockResolvedValue(undefined);
  mockDeleteRecipe.mockResolvedValue(undefined);
  useRecipeStore.setState({
    recipes: [recipe],
    savedRecipeIds: [],
    toggleSavedRecipe: mockToggleSaved,
    deleteRecipe: mockDeleteRecipe,
  });
});

afterEach(() => {
  jest.restoreAllMocks();
});

describe("RecipeDetailsScreen", () => {
  it("shows a message when the recipe is not found", async () => {
    useRecipeStore.setState({ recipes: [] });
    await render(<RecipeDetailsScreen />);

    expect(screen.getByText("Recipe not found.")).toBeTruthy();
    expect(screen.queryByText("Edit Recipe")).toBeNull();
  });

  it("displays recipe details, ingredients, steps, and image", async () => {
    await render(<RecipeDetailsScreen />);

    expect(screen.getByText("Apple Pancakes")).toBeTruthy();
    expect(screen.getByText("Breakfast")).toBeTruthy();
    expect(screen.getByText("A quick breakfast")).toBeTruthy();
    expect(screen.getByText("• Apple")).toBeTruthy();
    expect(screen.getByText("• Flour")).toBeTruthy();
    expect(screen.getByText("1.")).toBeTruthy();
    expect(screen.getByText("Mix ingredients")).toBeTruthy();
    expect(screen.getByText("2.")).toBeTruthy();
    expect(screen.getByText("Cook pancakes")).toBeTruthy();
    expect(
      screen.container.queryAll((node) => node.type === "Image")[0].props.source,
    ).toEqual({ uri: recipe.imageUri });
  });

  it("handles an unknown category and missing optional details", async () => {
    useRecipeStore.setState({
      recipes: [{ ...recipe, typeId: "unknown", imageUri: null, description: "" }],
    });
    await render(<RecipeDetailsScreen />);

    expect(screen.getByText("Uncategorized")).toBeTruthy();
    expect(screen.queryByText("A quick breakfast")).toBeNull();
    expect(screen.container.queryAll((node) => node.type === "Image")).toHaveLength(0);
  });

  it("toggles the saved recipe and reflects saved status", async () => {
    await render(<RecipeDetailsScreen />);
    expect(screen.getByTestId("heart-icon").props.fill).toBe("transparent");

    await fireEvent.press(screen.getByText("Toggle saved"));
    expect(mockToggleSaved).toHaveBeenCalledWith("1");

    await act(() => {
      useRecipeStore.setState({ savedRecipeIds: ["1"] });
    });
    expect(screen.getByTestId("heart-icon").props.fill).toBe("#EF4444");
  });

  it("navigates back and opens the edit form", async () => {
    await render(<RecipeDetailsScreen />);

    await fireEvent.press(screen.getByText("Back"));
    expect(mockGoBack).toHaveBeenCalledTimes(1);

    await fireEvent.press(screen.getByText("Edit Recipe"));
    expect(mockNavigate).toHaveBeenCalledWith("RecipeForm", { recipeId: "1" });
  });

  it("asks for confirmation before deleting and navigates back after success", async () => {
    const alert = jest.spyOn(Alert, "alert").mockImplementation(() => {});
    await render(<RecipeDetailsScreen />);

    await fireEvent.press(screen.getByText("Delete"));

    expect(alert).toHaveBeenCalledWith(
      "Delete Recipe",
      'Are you sure you want to delete "Apple Pancakes"?',
      expect.any(Array),
    );
    expect(mockDeleteRecipe).not.toHaveBeenCalled();
    expect(mockGoBack).not.toHaveBeenCalled();

    const buttons = alert.mock.calls[0][2];
    expect(buttons?.find((button) => button.text === "Cancel")?.style).toBe("cancel");
    const confirm = buttons?.find((button) => button.text === "Delete");
    expect(confirm?.style).toBe("destructive");
    expect(confirm?.onPress).toBeDefined();
    await act(async () => {
      await confirm?.onPress?.();
    });

    expect(mockDeleteRecipe).toHaveBeenCalledWith("1");
    expect(mockGoBack).toHaveBeenCalledTimes(1);
  });

  it("shows an error and stays on the screen when deletion fails", async () => {
    const error = new Error("Storage failed");
    mockDeleteRecipe.mockRejectedValue(error);
    const alert = jest.spyOn(Alert, "alert").mockImplementation(() => {});
    const logError = jest.spyOn(console, "error").mockImplementation(() => {});
    await render(<RecipeDetailsScreen />);

    await fireEvent.press(screen.getByText("Delete"));
    const confirm = alert.mock.calls[0][2]?.find((button) => button.text === "Delete");
    expect(confirm?.onPress).toBeDefined();
    await act(async () => {
      await confirm?.onPress?.();
    });

    expect(logError).toHaveBeenCalledWith("Failed to delete recipe:", error);
    expect(alert).toHaveBeenCalledWith("Error", "Unable to delete recipe.");
    expect(mockGoBack).not.toHaveBeenCalled();
  });
});