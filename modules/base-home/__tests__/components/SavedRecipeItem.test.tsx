/// <reference types="jest" />

import { fireEvent, render, screen } from "@testing-library/react-native";
import type { Recipe } from "../../../../common/types/recipe";
import SavedRecipeItem from "../../src/components/SavedRecipeItem";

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

describe("SavedRecipeItem", () => {
  it("displays the recipe title and image", async () => {
    await render(<SavedRecipeItem recipe={recipe} onPress={jest.fn()} />);

    expect(screen.getByText("Apple Pancakes")).toBeTruthy();
    expect(
      screen.container.queryAll((node) => node.type === "Image")[0].props.source,
    ).toEqual({ uri: recipe.imageUri });
  });

  it("handles a recipe without an image", async () => {
    await render(
      <SavedRecipeItem
        recipe={{ ...recipe, imageUri: null }}
        onPress={jest.fn()}
      />,
    );

    expect(
      screen.container.queryAll((node) => node.type === "Image")[0].props.source,
    ).toEqual({ uri: undefined });
  });

  it("calls the press handler when selected", async () => {
    const onPress = jest.fn();
    await render(<SavedRecipeItem recipe={recipe} onPress={onPress} />);

    await fireEvent.press(screen.getByText("Apple Pancakes"));

    expect(onPress).toHaveBeenCalledTimes(1);
  });
});