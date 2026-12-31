import { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Pressable,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useAuthStore } from "../../../common/stores/useAuthStore";

export default function LoginScreen() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loggingIn, setLoggingIn] = useState(false);

  const login = useAuthStore((state) => state.login);

  const handleLogin = async () => {
    if (!email.trim() || !password) {
      Alert.alert("Validation Error", "Please enter your email and password.");
      return;
    }

    try {
      setLoggingIn(true);

      const success = await login(email, password);

      if (!success) {
        Alert.alert("Login Failed", "Invalid email or password.");
      }
    } catch (error) {
      console.error("Login failed:", error);
      Alert.alert("Error", "Unable to login. Please try again.");
    } finally {
      setLoggingIn(false);
    }
  };

  return (
    <SafeAreaView className="flex-1 justify-center bg-slate-100 px-6">
      <View className="mb-10 items-center">
        <Text className="text-3xl font-bold text-blue-600">Recipe Book</Text>
        <Text className="mt-2 text-gray-500">
          Welcome back! Please login to continue.
        </Text>
      </View>

      <View className="gap-4 rounded-2xl bg-white p-6">
        <View>
          <Text className="mb-2 font-medium text-gray-700">Email</Text>
          <TextInput
            value={email}
            onChangeText={setEmail}
            placeholder="Enter your email"
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            className="rounded-xl border border-gray-200 px-4 py-3 text-gray-800"
          />
        </View>

        <View>
          <Text className="mb-2 font-medium text-gray-700">Password</Text>
          <TextInput
            value={password}
            onChangeText={setPassword}
            placeholder="Enter your password"
            secureTextEntry
            className="rounded-xl border border-gray-200 px-4 py-3 text-gray-800"
          />
        </View>

        <Pressable
          onPress={handleLogin}
          disabled={loggingIn}
          className="mt-2 items-center rounded-xl bg-blue-600 py-4"
        >
          {loggingIn ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text className="font-bold text-white">Login</Text>
          )}
        </Pressable>
      </View>
    </SafeAreaView>
  );
}
