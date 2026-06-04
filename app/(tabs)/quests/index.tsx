import { Link } from "expo-router";
import { FlatList, Pressable, StyleSheet, Text, View } from "react-native";

const quests = [
  { id: "1", title: "Recorrido inicial" },
  { id: "2", title: "Misión del centro" },
  { id: "3", title: "Ruta panorámica" },
];

export default function QuestsScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Quests</Text>
      <FlatList
        data={quests}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <Link href={`/(tabs)/quests/${item.id}`} asChild>
            <Pressable style={styles.card}>
              <Text style={styles.cardTitle}>{item.title}</Text>
              <Text style={styles.cardSubtitle}>Abrir detalle</Text>
            </Pressable>
          </Link>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0f172a",
    paddingTop: 72,
    paddingHorizontal: 20,
  },
  title: {
    color: "#f8fafc",
    fontSize: 32,
    fontWeight: "700",
    marginBottom: 18,
  },
  list: {
    gap: 12,
    paddingBottom: 24,
  },
  card: {
    backgroundColor: "#1e293b",
    borderRadius: 20,
    padding: 18,
    borderWidth: 1,
    borderColor: "#334155",
  },
  cardTitle: {
    color: "#e2e8f0",
    fontSize: 18,
    fontWeight: "600",
  },
  cardSubtitle: {
    color: "#94a3b8",
    marginTop: 6,
  },
});
