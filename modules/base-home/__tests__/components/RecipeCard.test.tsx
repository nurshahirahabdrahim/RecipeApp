/// <reference types="jest" />

import { fireEvent, render, screen } from "@testing-library/react-native";
import type { Recipe } from "../../../../common/types/recipe";
import RecipeCard from "../../src/components/RecipeCard";

const recipe: Recipe = {
  id: "1",
  title: "Apple Pancakes",
  typeId: "1",
  imageUri: "https://example.com/pancakes.jpg",
  ingredients: [],
  steps: [],
  createdAt: "2026-01-01",
  updatedAt: "2026-01-01",
};

describe("RecipeCard", () => {
  it("displays the recipe title, category, and image", async () => {
    await render(<RecipeCard recipe={recipe} categoryName="Breakfast" />);

    expect(screen.getByText("Apple Pancakes")).toBeTruthy();
    expect(screen.getByText("Breakfast")).toBeTruthy();
    expect(screen.container.queryAll((node) => node.type === "Image")[0].props.source).toEqual({
      uri: recipe.imageUri,
    });
  });

  it("handles a recipe without an image", async () => {
    await render(
      <RecipeCard recipe={{ ...recipe, imageUri: null }} categoryName="Breakfast" />,
    );

    expect(screen.container.queryAll((node) => node.type === "Image")[0].props.source).toEqual({
      uri: undefined,
    });
  });

  it("calls the press handler when the card is pressed", async () => {
    const onPress = jest.fn();
    await render(
      <RecipeCard recipe={recipe} categoryName="Breakfast" onPress={onPress} />,
    );

    await fireEvent.press(screen.getByText("Apple Pancakes"));

    expect(onPress).toHaveBeenCalledTimes(1);
  });
});