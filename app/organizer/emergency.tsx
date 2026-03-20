import { Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import {
    collection,
    doc,
    getDoc,
    getDocs,
    orderBy,
    query,
    serverTimestamp,
    updateDoc,
} from "firebase/firestore";
import { useEffect, useState } from "react";
import {
    ActivityIndicator,
    Alert,
    RefreshControl,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { auth, db } from "../../firebaseConfig";

type EmergencyAlert = {
  id: string;
  hikerId?: string;
  hikerEmail?: string;
  location?: string;
  notes?: string;
  status?: "active" | "resolved";
};

export default function OrganizerEmergencyScreen() {
  const router = useRouter();
  const [alerts, setAlerts] = useState<EmergencyAlert[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [isAuthorized, setIsAuthorized] = useState(false);

  useEffect(() => {
    validateUserAndFetch();
  }, []);

  const validateUserAndFetch = async () => {
    try {
      const currentUser = auth.currentUser;

      if (!currentUser) {
        router.replace("/auth/login");
        return;
      }

      const userDoc = await getDoc(doc(db, "users", currentUser.uid));
      const role = userDoc.exists() ? userDoc.data()?.role : null;

      if (role !== "organizer") {
        setIsAuthorized(false);
        return;
      }

      setIsAuthorized(true);

      await fetchEmergencyAlerts();
    } catch (error) {
      console.error("Error validating user role:", error);
      setIsAuthorized(false);
    } finally {
      setLoading(false);
    }
  };

  const fetchEmergencyAlerts = async () => {
    try {
      const q = query(
        collection(db, "emergency_alerts"),
        orderBy("createdAt", "desc"),
      );

      const snap = await getDocs(q);
      const list = snap.docs
        .map((item) => ({ id: item.id, ...item.data() }))
        .map((item: any) => ({
          id: item.id,
          hikerId: item.hikerId,
          hikerEmail: item.hikerEmail,
          location: item.location,
          notes: item.notes,
          status: item.status || "active",
        }));

      setAlerts(list);
    } catch (error) {
      console.error("Error fetching emergency alerts:", error);
    } finally {
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchEmergencyAlerts();
  };

  const resolveAlert = async (alertId: string) => {
    try {
      await updateDoc(doc(db, "emergency_alerts", alertId), {
        status: "resolved",
        resolvedBy: auth.currentUser?.uid || null,
        resolvedAt: serverTimestamp(),
      });

      setAlerts((prev) =>
        prev.map((item) =>
          item.id === alertId ? { ...item, status: "resolved" } : item,
        ),
      );
    } catch (error) {
      console.error("Error resolving emergency alert:", error);
      Alert.alert("Error", "Failed to mark alert as resolved.");
    }
  };

  const confirmResolve = (alertId: string) => {
    Alert.alert("Resolve Alert", "Mark this emergency alert as resolved?", [
      { text: "Cancel", style: "cancel" },
      { text: "Resolve", onPress: () => resolveAlert(alertId) },
    ]);
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#2d6a4f" />
      </View>
    );
  }

  if (!isAuthorized) {
    return (
      <View style={styles.loadingContainer}>
        <Feather name="shield" size={32} color="#902c14" />
        <Text style={styles.unauthorizedTitle}>Access denied</Text>
        <Text style={styles.unauthorizedText}>
          Only organizers can view the emergency queue.
        </Text>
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
        <Text style={styles.title}>Emergency Queue</Text>
        <Text style={styles.subtitle}>
          Review and resolve incoming SOS alerts
        </Text>
      </View>

      {alerts.length === 0 ? (
        <View style={styles.emptyCard}>
          <Feather name="check-circle" size={30} color="#2d6a4f" />
          <Text style={styles.emptyTitle}>No emergency alerts</Text>
          <Text style={styles.emptyText}>
            New SOS requests from hikers will appear here.
          </Text>
        </View>
      ) : (
        alerts.map((alert) => {
          const isResolved = alert.status === "resolved";
          return (
            <View key={alert.id} style={styles.card}>
              <View style={styles.cardTop}>
                <View
                  style={[
                    styles.statusBadge,
                    isResolved ? styles.resolvedBadge : styles.activeBadge,
                  ]}
                >
                  <Feather
                    name={isResolved ? "check-circle" : "alert-triangle"}
                    size={13}
                    color={isResolved ? "#2d6a4f" : "#902c14"}
                  />
                  <Text
                    style={[
                      styles.statusText,
                      { color: isResolved ? "#2d6a4f" : "#902c14" },
                    ]}
                  >
                    {isResolved ? "Resolved" : "Active"}
                  </Text>
                </View>
                <Text style={styles.idText}>#{alert.id.slice(0, 6)}</Text>
              </View>

              <View style={styles.row}>
                <Feather name="mail" size={14} color="#2d6a4f" />
                <Text style={styles.rowText}>
                  {alert.hikerEmail || "Unknown user"}
                </Text>
              </View>

              <View style={styles.row}>
                <Feather name="map-pin" size={14} color="#2d6a4f" />
                <Text style={styles.rowText}>
                  {alert.location || "Unknown location"}
                </Text>
              </View>

              <View style={styles.notesBox}>
                <Text style={styles.notesLabel}>Notes</Text>
                <Text style={styles.notesText}>
                  {alert.notes || "No notes"}
                </Text>
              </View>

              {!isResolved ? (
                <TouchableOpacity
                  style={styles.resolveBtn}
                  onPress={() => confirmResolve(alert.id)}
                >
                  <Feather name="check" size={16} color="#fff" />
                  <Text style={styles.resolveText}>Mark Resolved</Text>
                </TouchableOpacity>
              ) : null}
            </View>
          );
        })
      )}

      <TouchableOpacity style={styles.refreshBtn} onPress={onRefresh}>
        <Feather name="refresh-cw" size={16} color="#fff" />
        <Text style={styles.refreshText}>Refresh Queue</Text>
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
  emptyCard: {
    backgroundColor: "#fff",
    margin: 15,
    borderRadius: 12,
    padding: 20,
    alignItems: "center",
    gap: 8,
    elevation: 2,
  },
  emptyTitle: { fontSize: 16, color: "#2d6a4f", fontWeight: "700" },
  emptyText: { fontSize: 13, color: "#666", textAlign: "center" },
  card: {
    backgroundColor: "#fff",
    marginHorizontal: 15,
    marginTop: 15,
    borderRadius: 12,
    padding: 14,
    gap: 10,
    elevation: 2,
  },
  cardTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  statusBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  activeBadge: { backgroundColor: "#fcece9" },
  resolvedBadge: { backgroundColor: "#edf7f3" },
  statusText: { fontSize: 12, fontWeight: "700" },
  idText: { fontSize: 12, color: "#888" },
  row: { flexDirection: "row", alignItems: "center", gap: 6 },
  rowText: { fontSize: 14, color: "#444", flex: 1 },
  notesBox: {
    backgroundColor: "#f9f9f9",
    borderRadius: 8,
    padding: 10,
    borderWidth: 1,
    borderColor: "#eee",
  },
  notesLabel: { fontSize: 12, fontWeight: "700", color: "#666" },
  notesText: { fontSize: 13, color: "#555", marginTop: 4 },
  resolveBtn: {
    backgroundColor: "#2d6a4f",
    borderRadius: 10,
    padding: 12,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 8,
  },
  resolveText: { color: "#fff", fontSize: 14, fontWeight: "700" },
  refreshBtn: {
    margin: 15,
    marginTop: 18,
    backgroundColor: "#2d6a4f",
    borderRadius: 10,
    padding: 14,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 8,
  },
  refreshText: { color: "#fff", fontSize: 15, fontWeight: "700" },
  unauthorizedTitle: {
    marginTop: 12,
    color: "#902c14",
    fontSize: 18,
    fontWeight: "700",
  },
  unauthorizedText: {
    marginTop: 6,
    color: "#666",
    fontSize: 14,
  },
});
