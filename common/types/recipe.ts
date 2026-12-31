export interface Recipe {
  id: string;
  title: string;
  description?: string;
  typeId: string;
  imageUri: string | null;
  ingredients: string[];
  steps: string[];
  createdAt: string;
  updatedAt: string;
}

export interface RecipeType {
  id: string;
  name: string;
}