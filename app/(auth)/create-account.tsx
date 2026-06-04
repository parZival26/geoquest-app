import { useAuthStore } from "@/stores/auth.store";
import { Link, router } from "expo-router";
import { useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

export default function CreateAccountScreen() {
  const { register, login, isLoading } = useAuthStore();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState<string | null>(null);

  async function handleRegister() {
    setError(null);

    if (!name.trim() || !email.trim() || !password.trim()) {
      setError("Por favor completa todos los campos.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Las contraseñas no coinciden.");
      return;
    }

    try {
      // 1. Register the user
      await register(email.trim(), password, name.trim());

      // 2. Log in immediately so the token is saved and the guard flips
      await login(email.trim(), password);

      // Stack.Protected in _layout handles the redirect automatically,
      // but an explicit replace avoids leaving auth screens in history.
      router.replace("/(tabs)");
    } catch (e: any) {
      const message =
        e?.response?.data?.message ?? "No se pudo crear la cuenta.";
      setError(Array.isArray(message) ? message.join("\n") : message);
    }
  }

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <ScrollView
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.title}>Crear cuenta</Text>
        <Text style={styles.subtitle}>Únete y empieza a ganar puntos</Text>

        {/* ── Name ── */}
        <View style={styles.fieldWrapper}>
          <Text style={styles.label}>Nombre</Text>
          <TextInput
            style={styles.input}
            placeholder="John Doe"
            placeholderTextColor="#475569"
            autoCapitalize="words"
            autoCorrect={false}
            value={name}
            onChangeText={setName}
          />
        </View>

        {/* ── Email ── */}
        <View style={styles.fieldWrapper}>
          <Text style={styles.label}>Correo electrónico</Text>
          <TextInput
            style={styles.input}
            placeholder="usuario@ejemplo.com"
            placeholderTextColor="#475569"
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            value={email}
            onChangeText={setEmail}
          />
        </View>

        {/* ── Password ── */}
        <View style={styles.fieldWrapper}>
          <Text style={styles.label}>Contraseña</Text>
          <TextInput
            style={styles.input}
            placeholder="Mínimo 8 caracteres"
            placeholderTextColor="#475569"
            secureTextEntry
            autoCapitalize="none"
            value={password}
            onChangeText={setPassword}
          />
        </View>

        {/* ── Confirm password ── */}
        <View style={styles.fieldWrapper}>
          <Text style={styles.label}>Confirmar contraseña</Text>
          <TextInput
            style={styles.input}
            placeholder="Repite tu contraseña"
            placeholderTextColor="#475569"
            secureTextEntry
            autoCapitalize="none"
            value={confirmPassword}
            onChangeText={setConfirmPassword}
          />
        </View>

        {/* ── Error ── */}
        {error && <Text style={styles.errorText}>{error}</Text>}

        {/* ── Submit ── */}
        <Pressable
          style={({ pressed }) => [
            styles.button,
            pressed && styles.buttonPressed,
            isLoading && styles.buttonDisabled,
          ]}
          onPress={handleRegister}
          disabled={isLoading}
        >
          {isLoading ? (
            <ActivityIndicator color="#082f49" />
          ) : (
            <Text style={styles.buttonText}>Registrar y entrar</Text>
          )}
        </Pressable>

        {/* ── Go to sign-in ── */}
        <Link href="/sign-in" asChild>
          <Pressable style={styles.buttonSecondary}>
            <Text style={styles.buttonSecondaryText}>
              ¿Ya tienes cuenta? Inicia sesión
            </Text>
          </Pressable>
        </Link>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
    backgroundColor: "#0f172a",
  },
  title: {
    fontSize: 28,
    fontWeight: "700",
    color: "#f8fafc",
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    color: "#94a3b8",
    marginBottom: 32,
  },
  fieldWrapper: {
    width: "100%",
    marginBottom: 16,
  },
  label: {
    fontSize: 13,
    fontWeight: "600",
    color: "#94a3b8",
    marginBottom: 6,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  input: {
    width: "100%",
    backgroundColor: "#1e293b",
    borderWidth: 1,
    borderColor: "#334155",
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    color: "#f8fafc",
    fontSize: 15,
  },
  errorText: {
    color: "#f87171",
    fontSize: 13,
    textAlign: "center",
    marginBottom: 12,
    alignSelf: "stretch",
  },
  button: {
    width: "100%",
    backgroundColor: "#38bdf8",
    paddingHorizontal: 18,
    paddingVertical: 14,
    borderRadius: 999,
    alignItems: "center",
    marginBottom: 12,
    marginTop: 8,
  },
  buttonPressed: {
    opacity: 0.85,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonText: {
    color: "#082f49",
    fontWeight: "700",
    fontSize: 15,
  },
  buttonSecondary: {
    width: "100%",
    borderWidth: 1,
    borderColor: "#38bdf8",
    paddingHorizontal: 18,
    paddingVertical: 14,
    borderRadius: 999,
    alignItems: "center",
  },
  buttonSecondaryText: {
    color: "#e0f2fe",
    fontWeight: "700",
    fontSize: 15,
  },
});
