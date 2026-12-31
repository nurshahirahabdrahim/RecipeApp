/// <reference types="jest" />

import { act, renderHook } from "@testing-library/react-native";
import * as ImagePicker from "expo-image-picker";
import type { Recipe } from "../../../../common/types/recipe";
import { useRecipeForm } from "../../src/hooks/useRecipeForm";

jest.mock("expo-image-picker", () => ({
  launchImageLibraryAsync: jest.fn(),
}));

const mockPicker = jest.mocked(ImagePicker.launchImageLibraryAsync);
const recipe: Recipe = {
  id: "1",
  title: "Apple Pancakes",
  description: "Breakfast",
  typeId: "1",
  imageUri: "file:///saved/old.jpg",
  ingredients: ["Apple", "Flour"],
  steps: ["Mix", "Cook"],
  createdAt: "2026-01-01",
  updatedAt: "2026-01-01",
};

beforeEach(() => {
  jest.resetAllMocks();
});

afterEach(() => {
  jest.restoreAllMocks();
});

describe("useRecipeForm", () => {
  it("initializes and updates fields from the supplied recipe", async () => {
    const { result, rerender } = await renderHook(
      (item: Recipe | undefined) => useRecipeForm(item),
      { initialProps: recipe },
    );

    expect(result.current).toMatchObject({
      title: "Apple Pancakes",
      description: "Breakfast",
      selectedTypeId: "1",
      imageUri: "file:///saved/old.jpg",
      ingredients: ["Apple", "Flour"],
      steps: ["Mix", "Cook"],
    });

    await rerender({
      ...recipe,
      id: "2",
      title: "Salad",
      description: undefined,
      typeId: "2",
      imageUri: null,
      ingredients: ["Lettuce"],
      steps: ["Serve"],
    });
    expect(result.current).toMatchObject({
      title: "Salad",
      description: "",
      selectedTypeId: "2",
      imageUri: null,
      ingredients: ["Lettuce"],
      steps: ["Serve"],
    });
  });

  it("validates required fields in order and accepts a completed form", async () => {
    const { result } = await renderHook(() => useRecipeForm());
    expect(result.current.validateForm()).toBe("Please enter a recipe title.");

    await act(() => result.current.setTitle("   "));
    expect(result.current.validateForm()).toBe("Please enter a recipe title.");
    await act(() => result.current.setTitle("Pancakes"));
    expect(result.current.validateForm()).toBe("Please select a recipe type.");
    await act(() => result.current.setSelectedTypeId("1"));
    expect(result.current.validateForm()).toBe("Please select a recipe image.");

    mockPicker.mockResolvedValueOnce({
      canceled: false,
      assets: [{ uri: "file:///picker/image.jpg", width: 400, height: 300 }],
    });
    await act(async () => result.current.pickImage());
    expect(result.current.validateForm()).toBe("Please add at least one ingredient.");

    await act(() => result.current.setIngredientInput("Flour"));
    await act(() => result.current.addIngredient());
    expect(result.current.validateForm()).toBe("Please add at least one cooking step.");

    await act(() => result.current.setStepInput("Mix"));
    await act(() => result.current.addStep());
    expect(result.current.validateForm()).toBeNull();
  });

  it("adds trimmed ingredients, ignores blanks, and updates or removes by index", async () => {
    const { result } = await renderHook(() => useRecipeForm(recipe));

    await act(() => result.current.setIngredientInput("  "));
    await act(() => result.current.addIngredient());
    expect(result.current.ingredients).toEqual(["Apple", "Flour"]);

    await act(() => result.current.setIngredientInput("  Sugar  "));
    await act(() => result.current.addIngredient());
    expect(result.current.ingredients).toEqual(["Apple", "Flour", "Sugar"]);
    expect(result.current.ingredientInput).toBe("");

    await act(() => result.current.updateIngredient(1, "Oats"));
    await act(() => result.current.removeIngredient(0));
    expect(result.current.ingredients).toEqual(["Oats", "Sugar"]);
  });

  it("adds trimmed steps, ignores blanks, and updates or removes by index", async () => {
    const { result } = await renderHook(() => useRecipeForm(recipe));

    await act(() => result.current.setStepInput("  "));
    await act(() => result.current.addStep());
    expect(result.current.steps).toEqual(["Mix", "Cook"]);

    await act(() => result.current.setStepInput("  Serve  "));
    await act(() => result.current.addStep());
    expect(result.current.steps).toEqual(["Mix", "Cook", "Serve"]);
    expect(result.current.stepInput).toBe("");

    await act(() => result.current.updateStep(1, "Bake"));
    await act(() => result.current.removeStep(0));
    expect(result.current.steps).toEqual(["Bake", "Serve"]);
  });

  it("tracks gallery activity and stores a selected image", async () => {
    let resolvePicker: (value: ImagePicker.ImagePickerResult) => void = () => {
      throw new Error("Image picker was not opened");
    };
    mockPicker.mockReturnValueOnce(
      new Promise<ImagePicker.ImagePickerResult>((resolve) => {
        resolvePicker = resolve;
      }),
    );
    const setOpeningGallery = jest.fn();
    const { result } = await renderHook(() => useRecipeForm(undefined, setOpeningGallery));
    let picking: Promise<void> | undefined;

    await act(() => {
      picking = result.current.pickImage();
    });
    expect(setOpeningGallery).toHaveBeenCalledWith(true);
    expect(setOpeningGallery).not.toHaveBeenCalledWith(false);
    expect(mockPicker).toHaveBeenCalledWith({
      mediaTypes: ["images"],
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.8,
    });

    await act(async () => {
      resolvePicker({
        canceled: false,
        assets: [{ uri: "file:///picker/new.jpg", width: 400, height: 300 }],
      });
      await picking;
    });
    expect(result.current.imageUri).toBe("file:///picker/new.jpg");
    expect(setOpeningGallery.mock.calls).toEqual([[true], [false]]);
  });

  it("keeps the existing image when selection is cancelled", async () => {
    mockPicker.mockResolvedValueOnce({ canceled: true, assets: null });
    const setOpeningGallery = jest.fn();
    const { result } = await renderHook(() => useRecipeForm(recipe, setOpeningGallery));

    await act(async () => result.current.pickImage());

    expect(result.current.imageUri).toBe(recipe.imageUri);
    expect(setOpeningGallery.mock.calls).toEqual([[true], [false]]);
  });

  it("logs picker errors, keeps the image, and clears gallery activity", async () => {
    const error = new Error("Gallery unavailable");
    const logError = jest.spyOn(console, "error").mockImplementation(() => {});
    mockPicker.mockRejectedValueOnce(error);
    const setOpeningGallery = jest.fn();
    const { result } = await renderHook(() => useRecipeForm(recipe, setOpeningGallery));

    await act(async () => result.current.pickImage());

    expect(logError).toHaveBeenCalledWith("Failed to pick image:", error);
    expect(result.current.imageUri).toBe(recipe.imageUri);
    expect(setOpeningGallery.mock.calls).toEqual([[true], [false]]);
  });
});