import { Pressable, Text, View } from "react-native";
import { ArrowLeft } from "lucide-react-native";

interface AppHeaderProps {
  title: string;
  onBack: () => void;
}

export default function AppHeader({ title, onBack }: AppHeaderProps) {
  return (
    <View className="flex-row items-center border-b border-gray-200 bg-white px-5 py-4">
      <Pressable onPress={onBack} className="mr-4" hitSlop={10}>
        <ArrowLeft size={24} color="#1F2937" />
      </Pressable>

      <Text className="text-lg font-bold text-gray-800">{title}</Text>
    </View>
  );
}
