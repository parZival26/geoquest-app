import { useAuthStore } from "@/stores/auth.store";
import { Link, router } from "expo-router";
import { useRef, useState } from "react";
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

export default function SignInScreen() {
  const { login, isLoading } = useAuthStore();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);

  const passwordRef = useRef<TextInput>(null);

  async function handleLogin() {
    setError(null);

    if (!email.trim() || !password.trim()) {
      setError("Por favor completa todos los campos.");
      return;
    }

    try {
      await login(email.trim(), password);
      router.replace("/(tabs)");
    } catch (e: any) {
      const message =
        e?.response?.data?.message ?? "Correo o contraseña incorrectos.";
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
        <Text style={styles.title}>Iniciar sesión</Text>
        <Text style={styles.subtitle}>Bienvenido de nuevo</Text>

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
            returnKeyType="next"
            value={email}
            onChangeText={setEmail}
            onSubmitEditing={() => passwordRef.current?.focus()}
          />
        </View>

        {/* ── Password ── */}
        <View style={styles.fieldWrapper}>
          <Text style={styles.label}>Contraseña</Text>
          <TextInput
            ref={passwordRef}
            style={styles.input}
            placeholder="Tu contraseña"
            placeholderTextColor="#475569"
            secureTextEntry
            autoCapitalize="none"
            returnKeyType="done"
            value={password}
            onChangeText={setPassword}
            onSubmitEditing={handleLogin}
          />
        </View>

        {/* ── Error ── */}
        {error && <Text style={styles.errorText}>{error}</Text>}

        {/* ── Submit ── */}
        <Pressable
          style={({ pressed }) => [
            styles.buttonPrimary,
            pressed && styles.buttonPressed,
            isLoading && styles.buttonDisabled,
          ]}
          onPress={handleLogin}
          disabled={isLoading}
        >
          {isLoading ? (
            <ActivityIndicator color="#082f49" />
          ) : (
            <Text style={styles.buttonPrimaryText}>Entrar</Text>
          )}
        </Pressable>

        {/* ── Go to register ── */}
        <Link href="/create-account" asChild>
          <Pressable style={styles.buttonSecondary}>
            <Text style={styles.buttonSecondaryText}>Crear cuenta</Text>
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
  buttonPrimary: {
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
  buttonPrimaryText: {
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
