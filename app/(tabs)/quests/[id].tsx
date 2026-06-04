import { useQuestStore } from "@/stores/quest.store";
import { CameraView, useCameraPermissions } from "expo-camera";
import * as Location from "expo-location";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";

type ScreenState = "idle" | "scanning" | "verifying" | "success";

export default function QuestDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { verifyQuest, isVerifying } = useQuestStore();

  const [screenState, setScreenState] = useState<ScreenState>("idle");
  const [cameraPermission, requestCameraPermission] = useCameraPermissions();

  const hasScanned = useRef(false);
  // Prefetched location — fetched eagerly on mount, refreshed on each scan
  const prefetchedLocation = useRef<Location.LocationObject | null>(null);
  const isFetchingLocation = useRef(false);

  // ─── Eagerly fetch location on mount ─────────────────────────────────────

  useEffect(() => {
    async function prefetchLocation() {
      isFetchingLocation.current = true;
      try {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== "granted") return;
        prefetchedLocation.current = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.Balanced,
        });
      } catch {
        // Silently fail — we'll retry when the QR is scanned
      } finally {
        isFetchingLocation.current = false;
      }
    }

    prefetchLocation();
  }, []);

  // ─── Open camera ──────────────────────────────────────────────────────────

  async function handleOpenScanner() {
    if (!cameraPermission?.granted) {
      const result = await requestCameraPermission();
      if (!result.granted) {
        Alert.alert(
          "Permiso requerido",
          "Necesitamos acceso a la cámara para escanear el QR.",
        );
        return;
      }
    }
    hasScanned.current = false;
    setScreenState("scanning");
  }

  // ─── QR scanned callback ──────────────────────────────────────────────────

  async function handleBarcodeScanned({
    data,
  }: {
    data: string;
    type: string;
  }) {
    if (hasScanned.current) return;
    hasScanned.current = true;

    setScreenState("verifying");

    // Use the prefetched location if available, otherwise fetch now
    let locationResult = prefetchedLocation.current;

    if (!locationResult) {
      try {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== "granted") {
          Alert.alert(
            "Permiso requerido",
            "Necesitamos tu ubicación para verificar la misión.",
            [{ text: "OK", onPress: () => setScreenState("scanning") }],
          );
          hasScanned.current = false;
          return;
        }
        locationResult = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.High,
        });
      } catch {
        Alert.alert("Error de ubicación", "No se pudo obtener tu ubicación.", [
          {
            text: "Reintentar",
            onPress: () => {
              hasScanned.current = false;
              setScreenState("scanning");
            },
          },
        ]);
        hasScanned.current = false;
        return;
      }
    }

    // Refresh prefetch for any subsequent retries with fresh coords
    prefetchedLocation.current = null;
    Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High })
      .then((loc) => {
        prefetchedLocation.current = loc;
      })
      .catch(() => {});

    try {
      await verifyQuest(id, {
        latitude: locationResult.coords.latitude,
        longitude: locationResult.coords.longitude,
        gpsTimestamp: locationResult.timestamp,
        qrHash: data,
      });
      setScreenState("success");
    } catch (e: any) {
      Alert.alert(
        "Verificación fallida",
        e?.message ?? "No se pudo verificar la misión.",
        [
          {
            text: "Reintentar",
            onPress: () => {
              hasScanned.current = false;
              setScreenState("scanning");
            },
          },
          { text: "Cancelar", onPress: () => setScreenState("idle") },
        ],
      );
    }
  }

  // ─── Render ───────────────────────────────────────────────────────────────

  if (screenState === "scanning") {
    return (
      <View style={styles.scannerContainer}>
        <CameraView
          style={StyleSheet.absoluteFill}
          facing="back"
          barcodeScannerSettings={{ barcodeTypes: ["qr"] }}
          onBarcodeScanned={handleBarcodeScanned}
        />
        <View style={styles.scannerOverlay}>
          <Text style={styles.scannerLabel}>Apunta al código QR</Text>
          <View style={styles.scannerFrame} />
          <Pressable
            style={styles.cancelButton}
            onPress={() => setScreenState("idle")}
          >
            <Text style={styles.cancelButtonText}>Cancelar</Text>
          </Pressable>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.label}>Quest detail</Text>
      <Text style={styles.title}>Misión #{id}</Text>

      {screenState === "success" ? (
        <View style={styles.successBox}>
          <Text style={styles.successIcon}>✓</Text>
          <Text style={styles.successTitle}>¡Misión completada!</Text>
          <Text style={styles.successSub}>
            Los puntos han sido añadidos a tu cuenta.
          </Text>
          <Pressable style={styles.button} onPress={() => router.back()}>
            <Text style={styles.buttonText}>Volver a misiones</Text>
          </Pressable>
        </View>
      ) : (
        <>
          <Text style={styles.description}>
            Escanea el código QR en el lugar de la misión para verificar tu
            presencia y reclamar tus puntos.
          </Text>
          <Pressable
            style={[styles.button, isVerifying && styles.buttonDisabled]}
            onPress={handleOpenScanner}
            disabled={isVerifying}
          >
            {isVerifying ? (
              <ActivityIndicator color="#082f49" />
            ) : (
              <Text style={styles.buttonText}>📷 Escanear QR</Text>
            )}
          </Pressable>
        </>
      )}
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
    fontSize: 12,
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
    marginBottom: 32,
    fontSize: 15,
  },
  button: {
    backgroundColor: "#38bdf8",
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 999,
    alignSelf: "flex-start",
    minWidth: 160,
    alignItems: "center",
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonText: {
    color: "#082f49",
    fontWeight: "700",
    fontSize: 15,
  },
  successBox: {
    alignItems: "center",
    paddingTop: 8,
  },
  successIcon: {
    fontSize: 56,
    marginBottom: 12,
  },
  successTitle: {
    color: "#f8fafc",
    fontSize: 24,
    fontWeight: "700",
    marginBottom: 8,
    textAlign: "center",
  },
  successSub: {
    color: "#94a3b8",
    fontSize: 14,
    textAlign: "center",
    marginBottom: 32,
    lineHeight: 20,
  },
  scannerContainer: {
    flex: 1,
    backgroundColor: "#000",
  },
  scannerOverlay: {
    flex: 1,
    alignItems: "center",
    justifyContent: "space-between",
    paddingTop: 80,
    paddingBottom: 60,
  },
  scannerLabel: {
    color: "#f8fafc",
    fontSize: 16,
    fontWeight: "600",
    backgroundColor: "rgba(0,0,0,0.5)",
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 999,
    overflow: "hidden",
  },
  scannerFrame: {
    width: 240,
    height: 240,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: "#38bdf8",
    backgroundColor: "transparent",
  },
  cancelButton: {
    borderWidth: 1,
    borderColor: "#334155",
    borderRadius: 999,
    paddingHorizontal: 28,
    paddingVertical: 12,
    backgroundColor: "rgba(15,23,42,0.8)",
  },
  cancelButtonText: {
    color: "#94a3b8",
    fontWeight: "600",
    fontSize: 14,
  },
});
