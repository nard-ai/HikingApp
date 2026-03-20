import { Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { collection, onSnapshot, query, where } from "firebase/firestore";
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

export default function OrganizerHomeScreen() {
  const router = useRouter();
  const [loadingStats, setLoadingStats] = useState(true);
  const [totalBookings, setTotalBookings] = useState(0);
  const [activeTrips, setActiveTrips] = useState(0);
  const [trustScore, setTrustScore] = useState("0.0");

  useEffect(() => {
    const organizerId = auth.currentUser?.uid;

    if (!organizerId) {
      setLoadingStats(false);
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
        const tripIds = tripsSnapshot.docs.map((trip) => trip.id);
        const tripIdSet = new Set(tripIds);

        if (stopBookingsListener) {
          stopBookingsListener();
          stopBookingsListener = null;
        }

        if (tripIds.length === 0) {
          setTotalBookings(0);
          setActiveTrips(0);
          setTrustScore("0.0");
          setLoadingStats(false);
          return;
        }

        stopBookingsListener = onSnapshot(
          collection(db, "bookings"),
          (bookingsSnapshot) => {
            const bookings = bookingsSnapshot.docs
              .map((booking) => booking.data() as any)
              .filter((booking) => tripIdSet.has(booking.tripId));

            setTotalBookings(bookings.length);

            const confirmedCount = bookings.filter(
              (booking) => booking.status === "confirmed",
            ).length;
            setActiveTrips(confirmedCount);

            if (bookings.length === 0) {
              setActiveTrips(0);
              setTrustScore("0.0");
              setLoadingStats(false);
              return;
            }

            const pendingCount = bookings.filter(
              (booking) => booking.status === "pending",
            ).length;
            const weightedSuccess = confirmedCount + pendingCount * 0.5;
            const score = (weightedSuccess / bookings.length) * 5;
            setTrustScore(score.toFixed(1));
            setLoadingStats(false);
          },
          (error) => {
            console.error("Error listening to bookings:", error);
            setLoadingStats(false);
          },
        );
      },
      (error) => {
        console.error("Error listening to trips:", error);
        setLoadingStats(false);
      },
    );

    return () => {
      stopTripsListener();
      if (stopBookingsListener) {
        stopBookingsListener();
      }
    };
  }, []);

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.greeting}>Welcome back! 👋</Text>
        <Text style={styles.title}>Organizer Dashboard</Text>
      </View>

      {/* Stats */}
      <View style={styles.statsContainer}>
        <View style={styles.statCard}>
          <Feather name="users" size={24} color="#2d6a4f" />
          <Text style={styles.statNumber}>
            {loadingStats ? "-" : totalBookings}
          </Text>
          <Text style={styles.statLabel}>Total Bookings</Text>
        </View>
        <View style={styles.statCard}>
          <Feather name="map" size={24} color="#2d6a4f" />
          <Text style={styles.statNumber}>
            {loadingStats ? "-" : activeTrips}
          </Text>
          <Text style={styles.statLabel}>Confirmed Bookings</Text>
        </View>
        <View style={styles.statCard}>
          <Feather name="star" size={24} color="#2d6a4f" />
          <Text style={styles.statNumber}>
            {loadingStats ? "-" : trustScore}
          </Text>
          <Text style={styles.statLabel}>Trust Score</Text>
        </View>
      </View>

      {loadingStats ? (
        <ActivityIndicator size="small" color="#2d6a4f" style={styles.loader} />
      ) : null}

      {/* Quick Actions */}
      <Text style={styles.sectionTitle}>Quick Actions</Text>
      <TouchableOpacity
        style={styles.actionBtn}
        onPress={() => router.push("/organizer/add-trip")}
      >
        <Feather name="plus-circle" size={20} color="#fff" />
        <Text style={styles.actionText}>Add New Trip</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[styles.actionBtn, styles.actionBtnOutline]}
        onPress={() => router.push("/organizer/bookings")}
      >
        <Feather name="calendar" size={20} color="#2d6a4f" />
        <Text style={styles.actionTextOutline}>View Bookings</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[styles.actionBtn, styles.emergencyBtn]}
        onPress={() => router.push("/organizer/emergency")}
      >
        <Feather name="alert-triangle" size={20} color="#fff" />
        <Text style={styles.actionText}>Emergency Queue</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f5f5f5" },
  header: { backgroundColor: "#2d6a4f", padding: 25, paddingTop: 50 },
  greeting: { color: "#b7e4c7", fontSize: 14 },
  title: { color: "#fff", fontSize: 24, fontWeight: "bold", marginTop: 5 },
  statsContainer: { flexDirection: "row", margin: 15, gap: 10 },
  statCard: {
    flex: 1,
    backgroundColor: "#fff",
    padding: 15,
    borderRadius: 12,
    alignItems: "center",
    gap: 5,
    elevation: 2,
  },
  statNumber: { fontSize: 22, fontWeight: "bold", color: "#2d6a4f" },
  statLabel: { fontSize: 11, color: "#888", textAlign: "center" },
  loader: { marginTop: -4, marginBottom: 8 },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
    marginHorizontal: 15,
    marginBottom: 10,
  },
  actionBtn: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#2d6a4f",
    margin: 15,
    marginBottom: 10,
    padding: 15,
    borderRadius: 10,
    gap: 10,
  },
  actionText: { color: "#fff", fontSize: 16, fontWeight: "bold" },
  actionBtnOutline: {
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#2d6a4f",
  },
  emergencyBtn: { backgroundColor: "#e76f51" },
  actionTextOutline: { color: "#2d6a4f", fontSize: 16, fontWeight: "bold" },
});
