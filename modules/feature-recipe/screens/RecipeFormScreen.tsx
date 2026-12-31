import {
  Text,
  TextInput,
  View,
  Pressable,
  ScrollView,
  Image,
  Alert,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useState } from "react";
import { useNavigation, useRoute } from "@react-navigation/native";
import type { RouteProp } from "@react-navigation/native";
import type { RootStackParamList } from "../../../common/navigation/AppNavigator";
import type { Recipe } from "../../../common/types/recipe";
import { useRecipeStore } from "../../../common/stores/useRecipeStore";
import { ImageStorageService } from "../../../common/services/ImageStorageService";
import { useRecipeForm } from "../src/hooks/useRecipeForm";
import recipeTypes from "../../../common/constants/recipetypes.json";
import AppHeader from "../../../common/components/AppHeader";

type RecipeFormRouteProp = RouteProp<RootStackParamList, "RecipeForm">;

export default function RecipeFormScreen() {
  const [saving, setSaving] = useState(false);
  const [openingGallery, setOpeningGallery] = useState(false);

  const navigation = useNavigation();
  const route = useRoute<RecipeFormRouteProp>();
  const { recipeId } = route.params ?? {};

  const addRecipe = useRecipeStore((state) => state.addRecipe);
  const updateRecipe = useRecipeStore((state) => state.updateRecipe);
  const recipe = useRecipeStore((state) =>
    recipeId ? state.recipes.find((item) => item.id === recipeId) : undefined,
  );

  const {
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
  } = useRecipeForm(recipe, setOpeningGallery);

  const isEditMode = Boolean(recipeId);

  const handleSaveRecipe = async () => {
    const validationError = validateForm();

    if (validationError) {
      Alert.alert("Validation Error", validationError);
      return;
    }

    if (isEditMode && !recipe) {
      Alert.alert("Error", "Recipe not found.");
      return;
    }

    try {
      setSaving(true);

      const now = new Date().toISOString();

      if (recipe) {
        const imageChanged = imageUri !== recipe.imageUri;

        const savedImageUri = imageChanged
          ? await ImageStorageService.saveImage(imageUri!)
          : recipe.imageUri;

        const updatedRecipe: Recipe = {
          ...recipe,
          title: title.trim(),
          description: description.trim(),
          typeId: selectedTypeId,
          imageUri: savedImageUri,
          ingredients,
          steps,
          updatedAt: now,
        };

        await updateRecipe(updatedRecipe);

        if (imageChanged && recipe.imageUri) {
          await ImageStorageService.deleteImage(recipe.imageUri);
        }
      } else {
        const savedImageUri = await ImageStorageService.saveImage(imageUri!);

        const newRecipe: Recipe = {
          id: Date.now().toString(),
          title: title.trim(),
          description: description.trim(),
          typeId: selectedTypeId,
          imageUri: savedImageUri,
          ingredients,
          steps,
          createdAt: now,
          updatedAt: now,
        };

        await addRecipe(newRecipe);
      }

      Alert.alert(
        "Success",
        isEditMode
          ? "Recipe updated successfully."
          : "Recipe saved successfully.",
        [{ text: "OK", onPress: () => navigation.goBack() }],
      );
    } catch (error) {
      console.error("Failed to save recipe:", error);
      Alert.alert("Error", "Unable to save recipe. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-white">
      <View className="flex-1 bg-slate-100">
        <AppHeader
          title={isEditMode ? "Edit Recipe" : "Add Recipe"}
          onBack={() => navigation.goBack()}
        />

        <ScrollView className="flex-1 bg-slate-100">
          <View className="p-6 gap-5">
            {/* Recipe Title */}
            <View>
              <Text className="mb-2 ml-2 text-base font-semibold text-gray-800">
                Recipe Title
              </Text>

              <TextInput
                value={title}
                onChangeText={setTitle}
                placeholder="Enter recipe name"
                className="rounded-xl bg-white p-4 text-base"
              />
            </View>

            {/* Recipe Type */}
            <View>
              <Text className="mb-2 ml-2 text-base font-semibold text-gray-800">
                Recipe Type
              </Text>

              <View className="flex-row flex-wrap gap-3">
                {recipeTypes.map((type) => {
                  const isSelected = selectedTypeId === type.id;

                  return (
                    <Pressable
                      key={type.id}
                      onPress={() => setSelectedTypeId(type.id)}
                      className={`rounded-full px-5 py-3 ${
                        isSelected ? "bg-blue-600" : "bg-white"
                      }`}
                    >
                      <Text
                        className={`text-sm ${
                          isSelected
                            ? "font-bold text-white"
                            : "font-medium text-gray-700"
                        }`}
                      >
                        {type.name}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            {/* Recipe Description */}
            <View>
              <Text className="mb-2 ml-2 text-base font-semibold text-gray-800">
                Description
              </Text>

              <TextInput
                multiline
                value={description}
                onChangeText={setDescription}
                placeholder="Describe your menu..."
                textAlignVertical="top"
                className="min-h-28 rounded-xl bg-white p-4 text-base"
              />
            </View>

            {/* Recipe Image */}
            <View>
              <Text className="mb-2 ml-2 text-base font-semibold text-gray-800">
                Recipe Image
              </Text>

              <Pressable
                onPress={pickImage}
                disabled={openingGallery}
                className="items-center justify-center rounded-xl bg-white p-5"
              >
                {imageUri ? (
                  <Image
                    source={{ uri: imageUri }}
                    className="h-48 w-full rounded-lg"
                    resizeMode="cover"
                  />
                ) : openingGallery ? (
                  <View className="flex-row items-center">
                    <ActivityIndicator size="small" color="#2563EB" />
                    <Text className="ml-2 text-blue-600">
                      Opening gallery...
                    </Text>
                  </View>
                ) : (
                  <Text className="text-gray-500">Tap to select an image</Text>
                )}
              </Pressable>
            </View>

            {/* Ingredients */}
            <View>
              <Text className="mb-2 ml-2 text-base font-semibold text-gray-800">
                Ingredients
              </Text>

              <View className="flex-row gap-2">
                <TextInput
                  value={ingredientInput}
                  onChangeText={setIngredientInput}
                  placeholder="Enter ingredient..."
                  className="flex-1 rounded-xl bg-white p-4 text-base"
                  onSubmitEditing={addIngredient}
                />

                <Pressable
                  onPress={addIngredient}
                  className="items-center justify-center rounded-xl bg-blue-600 px-5"
                >
                  <Text className="text-xl font-bold text-white">+</Text>
                </Pressable>
              </View>

              <View className="mt-3 gap-2">
                {ingredients.map((ingredient, index) => (
                  <View
                    key={index}
                    className="flex-row items-center rounded-xl bg-white p-4"
                  >
                    <TextInput
                      value={ingredient}
                      onChangeText={(value) => updateIngredient(index, value)}
                      className="flex-1 text-base text-gray-800"
                    />

                    <Pressable onPress={() => removeIngredient(index)}>
                      <Text className="font-semibold text-red-500">Remove</Text>
                    </Pressable>
                  </View>
                ))}
              </View>
            </View>

            {/* Steps */}
            <View>
              <Text className="mb-2 ml-2 text-base font-semibold text-gray-800">
                Steps
              </Text>

              {/* Add Step */}
              <View className="gap-2">
                <TextInput
                  multiline
                  value={stepInput}
                  onChangeText={setStepInput}
                  placeholder="Describe the cooking step..."
                  textAlignVertical="top"
                  className="min-h-24 rounded-xl bg-white p-4 text-base"
                />

                <Pressable
                  onPress={addStep}
                  className="items-center rounded-xl bg-blue-600 p-3"
                >
                  <Text className="font-semibold text-white">+ Add Step</Text>
                </Pressable>
              </View>

              {/* Existing Steps */}
              <View className="mt-3 gap-2">
                {steps.map((step, index) => (
                  <View
                    key={index}
                    className="flex-row items-start rounded-xl bg-white p-4"
                  >
                    <Text className="mr-3 font-bold text-blue-600">
                      {index + 1}.
                    </Text>

                    <TextInput
                      multiline
                      value={step}
                      onChangeText={(value) => updateStep(index, value)}
                      className="flex-1 text-base text-gray-800"
                    />

                    <Pressable onPress={() => removeStep(index)}>
                      <Text className="ml-2 font-semibold text-red-500">
                        Remove
                      </Text>
                    </Pressable>
                  </View>
                ))}
              </View>
            </View>

            {/* Save Recipe Button */}
            <Pressable
              onPress={handleSaveRecipe}
              disabled={saving}
              className={`items-center rounded-xl p-4 ${
                saving ? "bg-blue-300" : "bg-blue-600"
              }`}
            >
              <Text className="text-base font-bold text-white">
                {saving
                  ? "Saving..."
                  : isEditMode
                    ? "Save Changes"
                    : "Save Recipe"}
              </Text>
            </Pressable>
          </View>
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}
