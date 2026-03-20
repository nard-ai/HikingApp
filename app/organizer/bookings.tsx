import { Feather } from "@expo/vector-icons";
import {
    collection,
    doc,
    onSnapshot,
    query,
    updateDoc,
    where
} from "firebase/firestore";
import { useEffect, useState } from "react";
import {
    ActivityIndicator,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { auth, db } from "../../firebaseConfig";

export default function OrganizerBookingsScreen() {
  const [bookings, setBookings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const organizerId = auth.currentUser?.uid;
    if (!organizerId) {
      setLoading(false);
      return;
    }

    let stopBookingsListener: null | (() => void) = null;

    const tripsQuery = query(
      collection(db, "trips"),
      where("organizerId", "==", organizerId),
    );

    const stopTripsListener = onSnapshot(
      tripsQuery,
      (tripsSnapshot) => {
        const tripIds = tripsSnapshot.docs.map((doc) => doc.id);
        const tripIdSet = new Set(tripIds);

        if (stopBookingsListener) {
          stopBookingsListener();
          stopBookingsListener = null;
        }

        if (tripIds.length === 0) {
          setBookings([]);
          setLoading(false);
          return;
        }

        stopBookingsListener = onSnapshot(
          collection(db, "bookings"),
          (bookingsSnapshot) => {
            const list = bookingsSnapshot.docs
              .map((doc) => ({
                id: doc.id,
                ...doc.data(),
              }))
              .filter((booking: any) => tripIdSet.has(booking.tripId));
            setBookings(list);
            setLoading(false);
          },
          (error) => {
            console.error("Error listening to bookings:", error);
            setLoading(false);
          },
        );
      },
      (error) => {
        console.error("Error listening to trips:", error);
        setLoading(false);
      },
    );

    return () => {
      stopTripsListener();
      if (stopBookingsListener) {
        stopBookingsListener();
      }
    };
  }, []);

  const updateStatus = async (bookingId: string, status: string) => {
    try {
      await updateDoc(doc(db, "bookings", bookingId), { status });
      setBookings((prev) =>
        prev.map((b) => (b.id === bookingId ? { ...b, status } : b)),
      );
    } catch (error) {
      console.error(error);
    }
  };

  const getStatusColor = (status: string) => {
    if (status === "confirmed") return "#2d6a4f";
    if (status === "declined") return "#e76f51";
    return "#f4a261";
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Incoming Bookings</Text>
      </View>

      {loading ? (
        <ActivityIndicator
          size="large"
          color="#2d6a4f"
          style={{ marginTop: 30 }}
        />
      ) : bookings.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Feather name="calendar" size={50} color="#ccc" />
          <Text style={styles.emptyTitle}>No bookings yet</Text>
          <Text style={styles.emptySubtitle}>Bookings will appear here</Text>
        </View>
      ) : (
        <View style={styles.list}>
          {bookings.map((booking) => (
            <View key={booking.id} style={styles.card}>
              <View style={styles.cardHeader}>
                <Text style={styles.mountain}>🏔️ {booking.tripName}</Text>
                <View
                  style={[
                    styles.statusBadge,
                    { backgroundColor: getStatusColor(booking.status) + "20" },
                  ]}
                >
                  <Text
                    style={[
                      styles.statusText,
                      { color: getStatusColor(booking.status) },
                    ]}
                  >
                    {booking.status.charAt(0).toUpperCase() +
                      booking.status.slice(1)}
                  </Text>
                </View>
              </View>

              <View style={styles.row}>
                <Feather name="calendar" size={14} color="#888" />
                <Text style={styles.info}>Date: {booking.selectedDate}</Text>
              </View>
              <View style={styles.row}>
                <Feather name="tag" size={14} color="#888" />
                <Text style={styles.info}>Price: ₱{booking.price}</Text>
              </View>
              <View style={styles.row}>
                <Feather name="credit-card" size={14} color="#888" />
                <Text style={styles.info}>
                  Down payment: ₱{booking.downpayment}
                </Text>
              </View>

              {booking.status === "pending" && (
                <View style={styles.actions}>
                  <TouchableOpacity
                    style={styles.confirmBtn}
                    onPress={() => updateStatus(booking.id, "confirmed")}
                  >
                    <Feather name="check" size={16} color="#fff" />
                    <Text style={styles.confirmText}>Confirm</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.declineBtn}
                    onPress={() => updateStatus(booking.id, "declined")}
                  >
                    <Feather name="x" size={16} color="#fff" />
                    <Text style={styles.declineText}>Decline</Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>
          ))}
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f5f5f5" },
  header: { backgroundColor: "#2d6a4f", padding: 25, paddingTop: 50 },
  title: { color: "#fff", fontSize: 24, fontWeight: "bold" },
  emptyContainer: { alignItems: "center", marginTop: 80, gap: 10 },
  emptyTitle: { fontSize: 18, fontWeight: "bold", color: "#aaa" },
  emptySubtitle: { fontSize: 14, color: "#ccc" },
  list: { padding: 15, gap: 15 },
  card: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 15,
    gap: 8,
    elevation: 2,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  mountain: { fontSize: 16, fontWeight: "bold", color: "#2d6a4f" },
  statusBadge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 20 },
  statusText: { fontSize: 12, fontWeight: "600" },
  row: { flexDirection: "row", alignItems: "center", gap: 5 },
  info: { fontSize: 13, color: "#555" },
  actions: { flexDirection: "row", gap: 10, marginTop: 5 },
  confirmBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#2d6a4f",
    padding: 10,
    borderRadius: 8,
    gap: 5,
  },
  confirmText: { color: "#fff", fontWeight: "bold" },
  declineBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#e76f51",
    padding: 10,
    borderRadius: 8,
    gap: 5,
  },
  declineText: { color: "#fff", fontWeight: "bold" },
});
