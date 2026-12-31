import { Image, Pressable, Text, View } from "react-native";
import type { Recipe } from "../../../../common/types/recipe";

interface SavedRecipeItemProps {
  recipe: Recipe;
  onPress: () => void;
}

export default function SavedRecipeItem({
  recipe,
  onPress,
}: SavedRecipeItemProps) {
  return (
    <Pressable onPress={onPress} className="mr-4 w-20 items-center">
      <View className="h-20 w-20 items-center justify-center rounded-full border-[3px] border-blue-500 p-1">
        <Image
          source={{ uri: recipe.imageUri ?? undefined }}
          className="h-full w-full rounded-full bg-gray-200"
          resizeMode="cover"
        />
      </View>

      <Text
        className="mt-2 text-center text-xs font-medium text-gray-700"
        numberOfLines={2}
      >
        {recipe.title}
      </Text>
    </Pressable>
  );
}
