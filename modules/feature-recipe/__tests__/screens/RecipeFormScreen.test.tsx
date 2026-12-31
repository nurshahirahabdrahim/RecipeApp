/// <reference types="jest" />

import { act, fireEvent, render, screen } from "@testing-library/react-native";
import * as ImagePicker from "expo-image-picker";
import { Alert } from "react-native";
import { ImageStorageService } from "../../../../common/services/ImageStorageService";
import { useRecipeStore } from "../../../../common/stores/useRecipeStore";
import type { Recipe } from "../../../../common/types/recipe";
import RecipeFormScreen from "../../screens/RecipeFormScreen";
import * as recipeForm from "../../src/hooks/useRecipeForm";

const mockGoBack = jest.fn();
const mockAddRecipe = jest.fn<Promise<void>, [Recipe]>();
const mockUpdateRecipe = jest.fn<Promise<void>, [Recipe]>();
let mockRecipeId: string | undefined;

jest.mock("@react-navigation/native", () => ({
  useNavigation: () => ({ goBack: mockGoBack }),
  useRoute: () => ({ params: mockRecipeId ? { recipeId: mockRecipeId } : undefined }),
}));

jest.mock("react-native-safe-area-context", () => ({
  SafeAreaView: jest.requireActual<typeof import("react-native")>("react-native").View,
}));

jest.mock("lucide-react-native", () => {
  const React = jest.requireActual<typeof import("react")>("react");
  const { Text } = jest.requireActual<typeof import("react-native")>("react-native");
  return { ArrowLeft: () => React.createElement(Text, null, "Back") };
});

jest.mock("expo-image-picker", () => ({
  launchImageLibraryAsync: jest.fn(),
}));
jest.mock("../../../../common/services/RecipeStorageService", () => ({}));
jest.mock("../../../../common/services/ImageStorageService", () => ({
  ImageStorageService: { saveImage: jest.fn(), deleteImage: jest.fn() },
}));

const mockPicker = jest.mocked(ImagePicker.launchImageLibraryAsync);
const mockSaveImage = jest.mocked(ImageStorageService.saveImage);
const mockDeleteImage = jest.mocked(ImageStorageService.deleteImage);

const recipe: Recipe = {
  id: "1",
  title: "Apple Pancakes",
  description: "A quick breakfast",
  typeId: "1",
  imageUri: "file:///saved/old.jpg",
  ingredients: ["Apple", "Flour"],
  steps: ["Mix", "Cook"],
  createdAt: "2026-01-01T00:00:00.000Z",
  updatedAt: "2026-01-01T00:00:00.000Z",
};

async function selectImage() {
  await fireEvent.press(screen.getByText("Tap to select an image"));
}

async function fillNewRecipe() {
  await fireEvent.changeText(screen.getByPlaceholderText("Enter recipe name"), " Pancakes ");
  await fireEvent.press(screen.getByText("Breakfast"));
  await fireEvent.changeText(screen.getByPlaceholderText("Describe your menu..."), " Tasty ");
  await selectImage();
  await fireEvent.changeText(screen.getByPlaceholderText("Enter ingredient..."), " Flour ");
  await fireEvent.press(screen.getByText("+"));
  await fireEvent.changeText(
    screen.getByPlaceholderText("Describe the cooking step..."),
    " Mix ",
  );
  await fireEvent.press(screen.getByText("+ Add Step"));
}

beforeEach(() => {
  jest.resetAllMocks();
  mockRecipeId = undefined;
  mockAddRecipe.mockResolvedValue(undefined);
  mockUpdateRecipe.mockResolvedValue(undefined);
  mockSaveImage.mockResolvedValue("file:///saved/new.jpg");
  mockDeleteImage.mockResolvedValue(undefined);
  mockPicker.mockResolvedValue({
    canceled: false,
    assets: [{ uri: "file:///picker/new.jpg", width: 400, height: 300 }],
  });
  useRecipeStore.setState({
    recipes: [recipe],
    addRecipe: mockAddRecipe,
    updateRecipe: mockUpdateRecipe,
  });
});

afterEach(() => {
  jest.restoreAllMocks();
});

describe("RecipeFormScreen", () => {
  it("shows a disabled gallery control while the image picker is open", async () => {
    let resolvePicker: (result: ImagePicker.ImagePickerResult) => void = () => {
      throw new Error("Image picker was not opened");
    };
    mockPicker.mockReturnValueOnce(
      new Promise<ImagePicker.ImagePickerResult>((resolve) => {
        resolvePicker = resolve;
      }),
    );
    await render(<RecipeFormScreen />);

    const openingGallery = fireEvent.press(screen.getByText("Tap to select an image"));
    const loadingText = await screen.findByText("Opening gallery...");
    expect(loadingText.parent?.parent).toBeDisabled();
    expect(mockPicker).toHaveBeenCalledTimes(1);

    await act(() => {
      resolvePicker({ canceled: true, assets: null });
    });
    await openingGallery;

    expect(screen.queryByText("Opening gallery...")).toBeNull();
    expect(screen.getByText("Tap to select an image")).toBeTruthy();
  });

  it("allows retrying after the image picker fails", async () => {
    const error = new Error("Gallery unavailable");
    const logError = jest.spyOn(console, "error").mockImplementation(() => {});
    mockPicker.mockRejectedValueOnce(error);
    await render(<RecipeFormScreen />);

    await selectImage();

    expect(logError).toHaveBeenCalledWith("Failed to pick image:", error);
    expect(screen.queryByText("Opening gallery...")).toBeNull();
    expect(screen.getByText("Tap to select an image")).toBeTruthy();

    await selectImage();
    expect(mockPicker).toHaveBeenCalledTimes(2);
    expect(screen.container.queryAll((node) => node.type === "Image")[0].props.source).toEqual({
      uri: "file:///picker/new.jpg",
    });
  });

  it("renders hook values and forwards form actions to the hook", async () => {
    mockRecipeId = "1";
    const alert = jest.spyOn(Alert, "alert").mockImplementation(() => {});
    const form: ReturnType<typeof recipeForm.useRecipeForm> = {
      title: "Hook title",
      setTitle: jest.fn(),
      description: "Hook description",
      setDescription: jest.fn(),
      selectedTypeId: "1",
      setSelectedTypeId: jest.fn(),
      imageUri: recipe.imageUri,
      ingredients: ["Flour"],
      ingredientInput: "",
      setIngredientInput: jest.fn(),
      steps: ["Mix"],
      stepInput: "",
      setStepInput: jest.fn(),
      pickImage: jest.fn<Promise<void>, []>().mockResolvedValue(undefined),
      addIngredient: jest.fn(),
      removeIngredient: jest.fn(),
      updateIngredient: jest.fn(),
      addStep: jest.fn(),
      removeStep: jest.fn(),
      updateStep: jest.fn(),
      validateForm: jest.fn().mockReturnValue("Hook validation error"),
    };
    const useRecipeForm = jest.spyOn(recipeForm, "useRecipeForm").mockReturnValue(form);
    await render(<RecipeFormScreen />);

    expect(useRecipeForm).toHaveBeenLastCalledWith(recipe, expect.any(Function));
    expect(screen.getByDisplayValue("Hook title")).toBeTruthy();
    expect(screen.getByDisplayValue("Hook description")).toBeTruthy();

    await fireEvent.changeText(screen.getByDisplayValue("Hook title"), "New title");
    await fireEvent.press(screen.getByText("Lunch"));
    await fireEvent.changeText(screen.getByDisplayValue("Flour"), "Oats");
    await fireEvent.changeText(screen.getByDisplayValue("Mix"), "Stir");
    await fireEvent.press(screen.getByText("Save Changes"));

    expect(form.setTitle).toHaveBeenCalledWith("New title");
    expect(form.setSelectedTypeId).toHaveBeenCalledWith("2");
    expect(form.updateIngredient).toHaveBeenCalledWith(0, "Oats");
    expect(form.updateStep).toHaveBeenCalledWith(0, "Stir");
    expect(form.validateForm).toHaveBeenCalledTimes(1);
    expect(alert).toHaveBeenCalledWith("Validation Error", "Hook validation error");
    expect(mockUpdateRecipe).not.toHaveBeenCalled();
  });

  it("validates each required field and ignores empty ingredients and steps", async () => {
    const alert = jest.spyOn(Alert, "alert").mockImplementation(() => {});
    await render(<RecipeFormScreen />);

    await fireEvent.changeText(screen.getByPlaceholderText("Enter recipe name"), "   ");
    await fireEvent.press(screen.getByText("Save Recipe"));
    expect(alert).toHaveBeenLastCalledWith("Validation Error", "Please enter a recipe title.");

    await fireEvent.changeText(screen.getByPlaceholderText("Enter recipe name"), "Pancakes");
    await fireEvent.press(screen.getByText("Save Recipe"));
    expect(alert).toHaveBeenLastCalledWith("Validation Error", "Please select a recipe type.");

    await fireEvent.press(screen.getByText("Breakfast"));
    mockPicker.mockResolvedValueOnce({ canceled: true, assets: null });
    await selectImage();
    await fireEvent.press(screen.getByText("Save Recipe"));
    expect(alert).toHaveBeenLastCalledWith("Validation Error", "Please select a recipe image.");

    await selectImage();
    await fireEvent.changeText(screen.getByPlaceholderText("Enter ingredient..."), "   ");
    await fireEvent.press(screen.getByText("+"));
    await fireEvent.press(screen.getByText("Save Recipe"));
    expect(alert).toHaveBeenLastCalledWith("Validation Error", "Please add at least one ingredient.");

    await fireEvent.changeText(screen.getByPlaceholderText("Enter ingredient..."), "Flour");
    await fireEvent.press(screen.getByText("+"));
    await fireEvent.changeText(screen.getByPlaceholderText("Describe the cooking step..."), "  ");
    await fireEvent.press(screen.getByText("+ Add Step"));
    await fireEvent.press(screen.getByText("Save Recipe"));
    expect(alert).toHaveBeenLastCalledWith("Validation Error", "Please add at least one cooking step.");
    expect(mockAddRecipe).not.toHaveBeenCalled();
  });

  it("creates a recipe with trimmed inputs and navigates after confirmation", async () => {
    const alert = jest.spyOn(Alert, "alert").mockImplementation(() => {});
    await render(<RecipeFormScreen />);
    await fillNewRecipe();

    expect(mockPicker).toHaveBeenCalledWith({
      mediaTypes: ["images"],
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.8,
    });
    await fireEvent.press(screen.getByText("Save Recipe"));

    expect(mockSaveImage).toHaveBeenCalledWith("file:///picker/new.jpg");
    expect(mockAddRecipe).toHaveBeenCalledWith(
      expect.objectContaining({
        title: "Pancakes",
        description: "Tasty",
        typeId: "1",
        imageUri: "file:///saved/new.jpg",
        ingredients: ["Flour"],
        steps: ["Mix"],
        createdAt: expect.any(String),
        updatedAt: expect.any(String),
        id: expect.any(String),
      }),
    );
    expect(mockGoBack).not.toHaveBeenCalled();
    expect(alert).toHaveBeenCalledWith("Success", "Recipe saved successfully.", expect.any(Array));
    const confirm = alert.mock.calls[0][2]?.[0];
    expect(confirm?.onPress).toBeDefined();
    await confirm?.onPress?.();
    expect(mockGoBack).toHaveBeenCalledTimes(1);
  });

  it("edits and removes individual ingredients and steps", async () => {
    mockRecipeId = "1";
    await render(<RecipeFormScreen />);

    expect(screen.getByDisplayValue("Apple Pancakes")).toBeTruthy();
    expect(screen.getByDisplayValue("A quick breakfast")).toBeTruthy();
    await fireEvent.changeText(screen.getByDisplayValue("Apple"), "Pear");
    await fireEvent.changeText(screen.getByDisplayValue("Mix"), "Stir");
    await fireEvent.press(screen.getAllByText("Remove")[1]);
    await fireEvent.press(screen.getAllByText("Remove")[2]);
    await fireEvent.press(screen.getByText("Save Changes"));

    expect(mockUpdateRecipe).toHaveBeenCalledWith(
      expect.objectContaining({
        id: "1",
        createdAt: recipe.createdAt,
        imageUri: recipe.imageUri,
        ingredients: ["Pear"],
        steps: ["Stir"],
      }),
    );
    expect(mockSaveImage).not.toHaveBeenCalled();
    expect(mockDeleteImage).not.toHaveBeenCalled();
  });

  it("saves a replacement image and deletes the old image after updating", async () => {
    mockRecipeId = "1";
    const alert = jest.spyOn(Alert, "alert").mockImplementation(() => {});
    await render(<RecipeFormScreen />);
    const image = screen.container.queryAll((node) => node.type === "Image")[0];
    await fireEvent.press(image);
    await fireEvent.press(screen.getByText("Save Changes"));

    expect(mockSaveImage).toHaveBeenCalledWith("file:///picker/new.jpg");
    expect(mockUpdateRecipe).toHaveBeenCalledWith(
      expect.objectContaining({ imageUri: "file:///saved/new.jpg" }),
    );
    expect(mockDeleteImage).toHaveBeenCalledWith("file:///saved/old.jpg");
    expect(mockUpdateRecipe.mock.invocationCallOrder[0]).toBeLessThan(
      mockDeleteImage.mock.invocationCallOrder[0],
    );
    expect(alert).toHaveBeenCalledWith("Success", "Recipe updated successfully.", expect.any(Array));
  });

  it("reports a missing recipe instead of creating one in edit mode", async () => {
    mockRecipeId = "missing";
    const alert = jest.spyOn(Alert, "alert").mockImplementation(() => {});
    await render(<RecipeFormScreen />);
    await fillNewRecipe();
    await fireEvent.press(screen.getByText("Save Changes"));

    expect(alert).toHaveBeenCalledWith("Error", "Recipe not found.");
    expect(mockAddRecipe).not.toHaveBeenCalled();
    expect(mockUpdateRecipe).not.toHaveBeenCalled();
    expect(mockSaveImage).not.toHaveBeenCalled();
  });

  it("reports save failures and does not navigate away", async () => {
    const error = new Error("Storage failed");
    mockSaveImage.mockRejectedValue(error);
    const alert = jest.spyOn(Alert, "alert").mockImplementation(() => {});
    const logError = jest.spyOn(console, "error").mockImplementation(() => {});
    await render(<RecipeFormScreen />);
    await fillNewRecipe();
    await fireEvent.press(screen.getByText("Save Recipe"));

    expect(logError).toHaveBeenCalledWith("Failed to save recipe:", error);
    expect(alert).toHaveBeenCalledWith("Error", "Unable to save recipe. Please try again.");
    expect(mockAddRecipe).not.toHaveBeenCalled();
    expect(mockGoBack).not.toHaveBeenCalled();
    expect(screen.getByText("Save Recipe")).toBeTruthy();
  });
});