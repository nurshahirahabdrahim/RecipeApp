import { Image, Pressable, Text, View } from "react-native";
import type { Recipe } from "../../../../common/types/recipe";

interface RecipeCardProps {
  recipe: Recipe;
  categoryName: string;
  onPress?: () => void;
}

export default function RecipeCard({
  recipe,
  categoryName,
  onPress,
}: RecipeCardProps) {
  return (
    <Pressable
      onPress={onPress}
      className="flex-1 overflow-hidden rounded-2xl bg-white"
    >
      <Image
        source={{ uri: recipe.imageUri ?? undefined }}
        className="h-36 w-full bg-gray-200"
        resizeMode="cover"
      />

      <View className="p-3">
        <Text className="text-base font-bold text-gray-800" numberOfLines={1}>
          {recipe.title}
        </Text>

        <Text className="mt-1 text-sm text-gray-500">{categoryName}</Text>
      </View>
    </Pressable>
  );
}
