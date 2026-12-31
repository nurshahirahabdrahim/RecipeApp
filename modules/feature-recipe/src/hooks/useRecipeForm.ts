import { useEffect, useState } from "react";
import * as ImagePicker from "expo-image-picker";
import type { Recipe } from "../../../../common/types/recipe";

export function useRecipeForm(
  recipe?: Recipe,
  setOpeningGallery?: (value: boolean) => void,
) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [selectedTypeId, setSelectedTypeId] = useState("");
  const [imageUri, setImageUri] = useState<string | null>(null);

  const [ingredients, setIngredients] = useState<string[]>([]);
  const [ingredientInput, setIngredientInput] = useState("");

  const [steps, setSteps] = useState<string[]>([]);
  const [stepInput, setStepInput] = useState("");

  // Populate form when editing an existing recipe
  useEffect(() => {
    if (recipe) {
      setTitle(recipe.title);
      setDescription(recipe.description ?? "");
      setSelectedTypeId(recipe.typeId);
      setImageUri(recipe.imageUri);
      setIngredients(recipe.ingredients);
      setSteps(recipe.steps);
    }
  }, [recipe]);

  // Image picker
  const pickImage = async () => {
    try {
      setOpeningGallery?.(true);

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
      });

      if (!result.canceled) {
        setImageUri(result.assets[0].uri);
      }
    } catch (error) {
      console.error("Failed to pick image:", error);
    } finally {
      setOpeningGallery?.(false);
    }
  };

  // Ingredients
  const addIngredient = () => {
    const value = ingredientInput.trim();

    if (!value) return;

    setIngredients((current) => [...current, value]);
    setIngredientInput("");
  };

  const removeIngredient = (index: number) => {
    setIngredients((current) => current.filter((_, i) => i !== index));
  };

  const updateIngredient = (index: number, value: string) => {
    setIngredients((current) =>
      current.map((item, i) => (i === index ? value : item)),
    );
  };

  // Steps
  const addStep = () => {
    const value = stepInput.trim();

    if (!value) return;

    setSteps((current) => [...current, value]);
    setStepInput("");
  };

  const removeStep = (index: number) => {
    setSteps((current) => current.filter((_, i) => i !== index));
  };

  const updateStep = (index: number, value: string) => {
    setSteps((current) =>
      current.map((item, i) => (i === index ? value : item)),
    );
  };

  // Form validation
  const validateForm = (): string | null => {
    if (!title.trim()) return "Please enter a recipe title.";
    if (!selectedTypeId) return "Please select a recipe type.";
    if (!imageUri) return "Please select a recipe image.";
    if (ingredients.length === 0) return "Please add at least one ingredient.";
    if (steps.length === 0) return "Please add at least one cooking step.";

    return null;
  };

  return {
    title,
    setTitle,
    description,
    setDescription,
    selectedTypeId,
    setSelectedTypeId,
    imageUri,
    ingredients,
    ingredientInput,
    setIngredientInput,
    steps,
    stepInput,
    setStepInput,
    pickImage,
    addIngredient,
    removeIngredient,
    updateIngredient,
    addStep,
    removeStep,
    updateStep,
    validateForm,
  };
}
