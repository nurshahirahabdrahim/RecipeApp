import "./global.css";

import { StatusBar } from "expo-status-bar";
import { Text, View } from "react-native";

export default function App() {
  return (
    <View className="flex-1 items-center justify-center bg-slate-100">
      <Text className="text-3xl font-bold text-blue-600">
        My Recipe Book
      </Text>

      <Text className="mt-3 text-base text-gray-500">
        Welcome to my recipe collection!
      </Text>

      <StatusBar style="auto" />
    </View>
  );
}