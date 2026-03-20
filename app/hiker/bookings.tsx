import { Feather } from "@expo/vector-icons";
import { onAuthStateChanged } from "firebase/auth";
import { collection, onSnapshot, query, where } from "firebase/firestore";
import { useEffect, useState } from "react";
import {
    ActivityIndicator,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from "react-native";
import { auth, db } from "../../firebaseConfig";

export default function BookingsScreen() {
  const [bookings, setBookings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let stopBookingsListener: null | (() => void) = null;

    const stopAuthListener = onAuthStateChanged(auth, (user) => {
      if (stopBookingsListener) {
        stopBookingsListener();
        stopBookingsListener = null;
      }

      if (!user) {
        setBookings([]);
        setLoading(false);
        return;
      }

      const bookingsQuery = query(
        collection(db, "bookings"),
        where("hikerId", "==", user.uid),
      );

      stopBookingsListener = onSnapshot(
        bookingsQuery,
        (snapshot) => {
          const list = snapshot.docs.map((doc) => ({
            id: doc.id,
            ...doc.data(),
          }));
          setBookings(list);
          setLoading(false);
        },
        (error) => {
          console.error("Error listening to bookings:", error);
          setLoading(false);
        },
      );
    });

    return () => {
      stopAuthListener();
      if (stopBookingsListener) {
        stopBookingsListener();
      }
    };
  }, []);

  const getStatusColor = (status: string) => {
    if (status === "confirmed") return "#2d6a4f";
    if (status === "declined") return "#e76f51";
    return "#f4a261";
  };

  const getStatusIcon = (status: string) => {
    if (status === "confirmed") return "check-circle";
    if (status === "declined") return "x-circle";
    return "clock";
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>My Bookings</Text>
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
          <Text style={styles.emptySubtitle}>Book a trip to see it here!</Text>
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
                  <Feather
                    name={getStatusIcon(booking.status) as any}
                    size={12}
                    color={getStatusColor(booking.status)}
                  />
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
                <Feather name="map-pin" size={14} color="#888" />
                <Text style={styles.location}>{booking.location}</Text>
              </View>
              <View style={styles.row}>
                <Feather name="calendar" size={14} color="#888" />
                <Text style={styles.date}>{booking.selectedDate}</Text>
              </View>
              <View style={styles.cardFooter}>
                <Text style={styles.price}>₱{booking.price}</Text>
                <Text style={styles.downpayment}>
                  Down payment: ₱{booking.downpayment}
                </Text>
              </View>
              {booking.status === "pending" && (
                <View style={styles.paymentReminder}>
                  <Feather name="info" size={14} color="#e76f51" />
                  <Text style={styles.paymentReminderText}>
                    Send ₱{booking.downpayment} to GCash: {booking.gcash}
                  </Text>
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
  mountain: { fontSize: 18, fontWeight: "bold", color: "#2d6a4f" },
  statusBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 20,
  },
  statusText: { fontSize: 12, fontWeight: "600" },
  row: { flexDirection: "row", alignItems: "center", gap: 5 },
  location: { fontSize: 13, color: "#888" },
  date: { fontSize: 13, color: "#888" },
  cardFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 5,
  },
  price: { fontSize: 18, fontWeight: "bold", color: "#2d6a4f" },
  downpayment: { fontSize: 13, color: "#888" },
  paymentReminder: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: "#fff3f0",
    padding: 10,
    borderRadius: 8,
  },
  paymentReminderText: { fontSize: 12, color: "#e76f51", flex: 1 },
});
