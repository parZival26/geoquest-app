import { Stack, useRouter, useSegments } from "expo-router";
import React, { createContext, useContext, useEffect, useState } from "react";
import { ActivityIndicator, View } from "react-native";
// Si usas Expo SecureStore para guardar el token, descomenta la siguiente línea:
// import * as SecureStore from 'expo-secure-store';

// 1. Crear un Contexto de Autenticación Express
const AuthContext = createContext<{
  isLoggedIn: boolean;
  login: (token: string) => void;
  logout: () => void;
}>({
  isLoggedIn: false,
  login: () => {},
  logout: () => {},
});

export const useAuth = () => useContext(AuthContext);

export default function RootLayout() {
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const segments = useSegments();
  const router = useRouter();

  // Simulación de carga inicial del token (AsyncStorage / SecureStore)
  useEffect(() => {
    // todo change this logic to zustand
    async function checkToken() {
      try {
        // const token = await SecureStore.getItemAsync('user_token');
        // setIsLoggedIn(!!token);

        // Simulación rápida para desarrollo: empieza deslogueado
        setIsLoggedIn(false);
      } catch (e) {
        console.error(e);
      } finally {
        setIsLoading(false);
      }
    }
    checkToken();
  }, []);

  // 2. Guardián de navegación (Redirección automática basada en el estado)
  useEffect(() => {
    if (isLoading) return;

    // Revisamos si el usuario está actualmente dentro del grupo (tabs) o (auth)
    const inTabsGroup = segments[0] === "(tabs)";

    if (isLoggedIn && !inTabsGroup) {
      // Si está logueado y no está en las pestañas, lo mandamos a las misiones
      router.replace("/(tabs)/quests");
    } else if (!isLoggedIn && inTabsGroup) {
      // Si no está logueado y trata de entrar a las misiones, lo rebotamos al login
      router.replace("/(auth)/sign-in");
    }
  }, [isLoggedIn, segments, isLoading, router]);

  const login = (token: string) => {
    // await SecureStore.setItemAsync('user_token', token);
    setIsLoggedIn(true);
  };

  const logout = () => {
    // await SecureStore.deleteItemAsync('user_token');
    setIsLoggedIn(false);
  };

  if (isLoading) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator size="large" color="#007AFF" />
      </View>
    );
  }

  return (
    <AuthContext.Provider value={{ isLoggedIn, login, logout }}>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Protected guard={isLoggedIn}>
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        </Stack.Protected>

        <Stack.Protected guard={!isLoggedIn}>
          <Stack.Screen name="(auth)" options={{ headerShown: false }} />
        </Stack.Protected>

        <Stack.Screen name="+not-found" options={{ headerShown: true }} />
      </Stack>
    </AuthContext.Provider>
  );
}
