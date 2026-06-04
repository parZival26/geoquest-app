import { useQuestStore } from "@/stores/quest.store";
import { Link } from "expo-router";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from "react-native";

export default function QuestsScreen() {
  const {
    quests,
    isLoading,
    total,
    page,
    lastPage,
    error,
    fetchQuests,
    fetchNextPage,
  } = useQuestStore();

  const [refreshing, setRefreshing] = useState(false);
  const [onlyIncomplete, setOnlyIncomplete] = useState(false);

  // Initial load + re-fetch when filter changes
  useEffect(() => {
    fetchQuests({ onlyIncomplete });
  }, [fetchQuests, onlyIncomplete]);

  async function handleRefresh() {
    setRefreshing(true);
    await fetchQuests({ onlyIncomplete });
    setRefreshing(false);
  }

  function handleLoadMore() {
    if (!isLoading && page < lastPage) {
      fetchNextPage();
    }
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Quests</Text>

      {/* ── Filter toggle ── */}
      <Pressable
        style={[styles.filterChip, onlyIncomplete && styles.filterChipActive]}
        onPress={() => setOnlyIncomplete((v) => !v)}
      >
        <Text
          style={[
            styles.filterChipText,
            onlyIncomplete && styles.filterChipTextActive,
          ]}
        >
          Solo incompletas
        </Text>
      </Pressable>

      {/* ── Error ── */}
      {error && !isLoading && <Text style={styles.errorText}>{error}</Text>}

      {/* ── List ── */}
      <FlatList
        data={quests}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <Link href={`/(tabs)/quests/${item.id}`} asChild>
            <Pressable
              style={({ pressed }) => [
                styles.card,
                pressed && styles.cardPressed,
              ]}
            >
              <View style={styles.cardHeader}>
                <Text style={styles.cardTitle}>{item.title}</Text>
                <View style={styles.pointsBadge}>
                  <Text style={styles.pointsText}>+{item.points} pts</Text>
                </View>
              </View>
              <Text style={styles.cardDescription} numberOfLines={2}>
                {item.description}
              </Text>
              <Text style={styles.cardSubtitle}>Abrir detalle →</Text>
            </Pressable>
          </Link>
        )}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor="#38bdf8"
            colors={["#38bdf8"]}
          />
        }
        onEndReached={handleLoadMore}
        onEndReachedThreshold={0.4}
        ListFooterComponent={
          isLoading && !refreshing ? (
            <ActivityIndicator color="#38bdf8" style={styles.footerLoader} />
          ) : null
        }
        ListEmptyComponent={
          !isLoading ? (
            <Text style={styles.emptyText}>
              {onlyIncomplete
                ? "¡No tienes misiones pendientes!"
                : "No hay misiones disponibles."}
            </Text>
          ) : null
        }
      />

      {/* ── Total count ── */}
      {total > 0 && (
        <Text style={styles.totalText}>{total} misiones en total</Text>
      )}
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
    marginBottom: 14,
  },
  filterChip: {
    alignSelf: "flex-start",
    borderWidth: 1,
    borderColor: "#334155",
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 6,
    marginBottom: 16,
  },
  filterChipActive: {
    backgroundColor: "#38bdf8",
    borderColor: "#38bdf8",
  },
  filterChipText: {
    color: "#94a3b8",
    fontSize: 13,
    fontWeight: "600",
  },
  filterChipTextActive: {
    color: "#082f49",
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
  cardPressed: {
    opacity: 0.75,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 6,
  },
  cardTitle: {
    color: "#e2e8f0",
    fontSize: 18,
    fontWeight: "600",
    flex: 1,
    marginRight: 8,
  },
  pointsBadge: {
    backgroundColor: "#0f3460",
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 3,
  },
  pointsText: {
    color: "#38bdf8",
    fontSize: 12,
    fontWeight: "700",
  },
  cardDescription: {
    color: "#64748b",
    fontSize: 14,
    marginBottom: 10,
    lineHeight: 20,
  },
  cardSubtitle: {
    color: "#38bdf8",
    fontSize: 13,
    fontWeight: "600",
  },
  errorText: {
    color: "#f87171",
    fontSize: 13,
    marginBottom: 12,
  },
  emptyText: {
    color: "#475569",
    textAlign: "center",
    marginTop: 48,
    fontSize: 15,
  },
  footerLoader: {
    paddingVertical: 16,
  },
  totalText: {
    color: "#475569",
    fontSize: 12,
    textAlign: "center",
    paddingVertical: 8,
  },
});
