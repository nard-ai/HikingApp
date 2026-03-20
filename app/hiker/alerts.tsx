import { Feather } from "@expo/vector-icons";
import { collection, getDocs, orderBy, query } from "firebase/firestore";
import { useEffect, useState } from "react";
import {
    ActivityIndicator,
    RefreshControl,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { db } from "../../firebaseConfig";

type SafetyAlert = {
  id: string;
  title: string;
  message: string;
  severity: "low" | "medium" | "high";
  region?: string;
  active?: boolean;
  createdAt?: any;
};

export default function HikerAlertsScreen() {
  const [alerts, setAlerts] = useState<SafetyAlert[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    fetchAlerts();
  }, []);

  const fetchAlerts = async () => {
    try {
      const q = query(
        collection(db, "safety_alerts"),
        orderBy("createdAt", "desc"),
      );
      const snap = await getDocs(q);

      const list = snap.docs
        .map((doc) => ({ id: doc.id, ...doc.data() }))
        .filter((item: any) => item.active !== false)
        .map((item: any) => ({
          id: item.id,
          title: item.title || "Safety advisory",
          message: item.message || "Please keep safe during your hike.",
          severity: (item.severity || "low") as "low" | "medium" | "high",
          region: item.region,
          active: item.active,
          createdAt: item.createdAt,
        }));

      setAlerts(list);
    } catch (error) {
      console.error("Error fetching safety alerts:", error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchAlerts();
  };

  const getSeverityConfig = (severity: SafetyAlert["severity"]) => {
    if (severity === "high") {
      return {
        color: "#902c14",
        bg: "#fcece9",
        icon: "alert-octagon" as const,
        label: "High",
      };
    }

    if (severity === "medium") {
      return {
        color: "#9a6400",
        bg: "#fff4de",
        icon: "alert-triangle" as const,
        label: "Medium",
      };
    }

    return {
      color: "#2d6a4f",
      bg: "#edf7f3",
      icon: "shield" as const,
      label: "Low",
    };
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#2d6a4f" />
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    >
      <View style={styles.header}>
        <Text style={styles.title}>Safety Alerts</Text>
        <Text style={styles.subtitle}>
          Live advisories for safer hiking trips
        </Text>
      </View>

      {alerts.length === 0 ? (
        <View style={styles.emptyCard}>
          <Feather name="check-circle" size={28} color="#2d6a4f" />
          <Text style={styles.emptyTitle}>No active alerts</Text>
          <Text style={styles.emptyText}>
            You are all clear right now. Pull down to refresh any updates.
          </Text>
        </View>
      ) : (
        alerts.map((alert) => {
          const severity = getSeverityConfig(alert.severity);
          return (
            <View key={alert.id} style={styles.alertCard}>
              <View
                style={[styles.severityBadge, { backgroundColor: severity.bg }]}
              >
                <Feather
                  name={severity.icon}
                  size={14}
                  color={severity.color}
                />
                <Text style={[styles.severityText, { color: severity.color }]}>
                  {severity.label}
                </Text>
              </View>

              <Text style={styles.alertTitle}>{alert.title}</Text>
              <Text style={styles.alertMessage}>{alert.message}</Text>

              {alert.region ? (
                <View style={styles.regionRow}>
                  <Feather name="map-pin" size={14} color="#2d6a4f" />
                  <Text style={styles.regionText}>{alert.region}</Text>
                </View>
              ) : null}
            </View>
          );
        })
      )}

      <TouchableOpacity style={styles.refreshBtn} onPress={onRefresh}>
        <Feather name="refresh-cw" size={16} color="#fff" />
        <Text style={styles.refreshText}>Refresh Alerts</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f5f5f5" },
  loadingContainer: { flex: 1, justifyContent: "center", alignItems: "center" },
  header: {
    backgroundColor: "#2d6a4f",
    padding: 25,
    paddingTop: 50,
  },
  title: { color: "#fff", fontSize: 24, fontWeight: "bold" },
  subtitle: { color: "#b7e4c7", marginTop: 6, fontSize: 13 },
  alertCard: {
    backgroundColor: "#fff",
    marginHorizontal: 15,
    marginTop: 15,
    borderRadius: 12,
    padding: 14,
    gap: 8,
    elevation: 2,
  },
  severityBadge: {
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  severityText: { fontSize: 12, fontWeight: "700" },
  alertTitle: { fontSize: 16, fontWeight: "700", color: "#333" },
  alertMessage: { fontSize: 14, color: "#555", lineHeight: 20 },
  regionRow: { flexDirection: "row", alignItems: "center", gap: 6 },
  regionText: { fontSize: 13, color: "#2d6a4f", fontWeight: "600" },
  emptyCard: {
    backgroundColor: "#fff",
    margin: 15,
    borderRadius: 12,
    padding: 20,
    alignItems: "center",
    gap: 8,
    elevation: 2,
  },
  emptyTitle: { fontSize: 16, fontWeight: "700", color: "#2d6a4f" },
  emptyText: { fontSize: 13, color: "#666", textAlign: "center" },
  refreshBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#2d6a4f",
    margin: 15,
    padding: 14,
    borderRadius: 10,
    gap: 8,
  },
  refreshText: { color: "#fff", fontSize: 15, fontWeight: "700" },
});
