import { Link } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { useAuth } from "../_layout";

export default function CreateAccountScreen() {
  const { login } = useAuth();

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Crear cuenta</Text>
      <Text style={styles.description}>
        Esta ruta ya está registrada correctamente como pantalla.
      </Text>

      <Pressable style={styles.button} onPress={() => login("demo-token")}>
        <Text style={styles.buttonText}>Registrar y entrar</Text>
      </Pressable>

      <Link href="/(auth)/sign-in" asChild>
        <Pressable style={styles.buttonSecondary}>
          <Text style={styles.buttonSecondaryText}>
            Volver a iniciar sesión
          </Text>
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
  button: {
    backgroundColor: "#38bdf8",
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderRadius: 999,
    marginBottom: 12,
  },
  buttonText: {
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
