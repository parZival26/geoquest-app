import { Link } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { useAuth } from "../_layout";

export default function SignInScreen() {
  const { login } = useAuth();

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Iniciar sesión</Text>
      <Text style={styles.description}>
        La navegación de autenticación ya tiene una pantalla válida.
      </Text>

      <Pressable
        style={styles.buttonPrimary}
        onPress={() => login("demo-token")}
      >
        <Text style={styles.buttonPrimaryText}>Entrar</Text>
      </Pressable>

      <Link href="/(auth)/create-account" asChild>
        <Pressable style={styles.buttonSecondary}>
          <Text style={styles.buttonSecondaryText}>Crear cuenta</Text>
        </Pressable>
      </Link>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
    backgroundColor: "#0f172a",
  },
  title: {
    fontSize: 28,
    fontWeight: "700",
    color: "#f8fafc",
    marginBottom: 12,
  },
  description: {
    color: "#cbd5e1",
    textAlign: "center",
    marginBottom: 24,
  },
  buttonPrimary: {
    backgroundColor: "#38bdf8",
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderRadius: 999,
    marginBottom: 12,
  },
  buttonPrimaryText: {
    color: "#082f49",
    fontWeight: "700",
  },
  buttonSecondary: {
    borderWidth: 1,
    borderColor: "#38bdf8",
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderRadius: 999,
  },
  buttonSecondaryText: {
    color: "#e0f2fe",
    fontWeight: "700",
  },
});
