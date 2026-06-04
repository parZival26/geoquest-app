import { useAuthStore } from "@/stores/auth.store";
import { Stack } from "expo-router";
import { useEffect } from "react";
import { ActivityIndicator, View } from "react-native";

export default function RootLayout() {
  const { initialize, isInitialized, token } = useAuthStore();

  // Rehydrate the stored token (and user profile) once on mount.
  useEffect(() => {
    initialize();
  }, [initialize]);

  // Keep the splash/loader visible until SecureStore has been read.
  if (!isInitialized) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator size="large" color="#007AFF" />
      </View>
    );
  }

  return (
    <Stack screenOptions={{ headerShown: false }}>
      {/* Accessible only when authenticated */}
      <Stack.Protected guard={!!token}>
        <Stack.Screen name="(tabs)" />
      </Stack.Protected>

      {/* Accessible only when NOT authenticated */}
      <Stack.Protected guard={!token}>
        <Stack.Screen name="(auth)" />
      </Stack.Protected>
    </Stack>
  );
}
