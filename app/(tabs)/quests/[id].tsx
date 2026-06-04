import { useLocalSearchParams } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";

export default function QuestDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();

  return (
    <View style={styles.container}>
      <Text style={styles.label}>Quest detail</Text>
      <Text style={styles.title}>Misión #{id}</Text>
      <Text style={styles.description}>
        Esta pantalla ya se resuelve como ruta dinámica dentro del stack de
        quests.
      </Text>

      <Pressable style={styles.button}>
        <Text style={styles.buttonText}>Acción temporal</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#020617",
    justifyContent: "center",
    padding: 24,
  },
  label: {
    color: "#38bdf8",
    textTransform: "uppercase",
    letterSpacing: 1.4,
    marginBottom: 8,
  },
  title: {
    color: "#f8fafc",
    fontSize: 30,
    fontWeight: "700",
    marginBottom: 12,
  },
  description: {
    color: "#cbd5e1",
    lineHeight: 22,
    marginBottom: 24,
  },
  button: {
    backgroundColor: "#38bdf8",
    paddingVertical: 14,
    paddingHorizontal: 18,
    borderRadius: 999,
    alignSelf: "flex-start",
  },
  buttonText: {
    color: "#082f49",
    fontWeight: "700",
  },
});
