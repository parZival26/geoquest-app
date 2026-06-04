import { Pressable, StyleSheet, Text, View } from "react-native";

export default function ProfileScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Profile</Text>
      <Text style={styles.description}>
        La pantalla de perfil también está registrada como ruta por defecto.
      </Text>

      <Pressable style={styles.button}>
        <Text style={styles.buttonText}>Editar perfil</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0f172a",
    justifyContent: "center",
    padding: 24,
  },
  title: {
    color: "#f8fafc",
    fontSize: 32,
    fontWeight: "700",
    marginBottom: 12,
  },
  description: {
    color: "#cbd5e1",
    lineHeight: 22,
    marginBottom: 24,
  },
  button: {
    backgroundColor: "#e2e8f0",
    paddingVertical: 14,
    paddingHorizontal: 18,
    borderRadius: 999,
    alignSelf: "flex-start",
  },
  buttonText: {
    color: "#0f172a",
    fontWeight: "700",
  },
});
