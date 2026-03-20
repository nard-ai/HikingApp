import { Feather } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { doc, getDoc } from "firebase/firestore";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { db } from "../../firebaseConfig";

export default function TripDetailsScreen() {
  const router = useRouter();
  const { tripId } = useLocalSearchParams();
  const [trip, setTrip] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTrip();
  }, []);

  const fetchTrip = async () => {
    try {
      const docRef = doc(db, "trips", tripId as string);
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        setTrip({ id: docSnap.id, ...docSnap.data() });
      }
    } catch (error) {
      console.error("Error fetching trip:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#2d6a4f" />
      </View>
    );
  }

  if (!trip) {
    return (
      <View style={styles.loadingContainer}>
        <Text>Trip not found</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Feather name="arrow-left" size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Trip Details</Text>
      </View>

      {/* Main Info */}
      <View style={styles.card}>
        <Text style={styles.mountain}>🏔️ {trip.mountain}</Text>
        <View style={styles.row}>
          <Feather name="map-pin" size={14} color="#2d6a4f" />
          <Text style={styles.location}>{trip.location}</Text>
        </View>
        <View style={styles.row}>
          <Feather name="star" size={14} color="#f4a261" />
          <Text style={styles.rating}>{trip.rating} rating</Text>
        </View>
        <Text style={styles.description}>{trip.description}</Text>
      </View>

      {/* Organizer Info */}
      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Organizer</Text>
        <View style={styles.organizerRow}>
          <View style={styles.avatar}>
            <Feather name="user" size={24} color="#fff" />
          </View>
          <View>
            <Text style={styles.organizerName}>
              {trip.organizer || "Verified Organizer"}
            </Text>
            <View style={styles.row}>
              <Feather name="shield" size={12} color="#2d6a4f" />
              <Text style={styles.verified}>Verified Organizer</Text>
            </View>
          </View>
        </View>

        <Text style={styles.sectionTitle}>Payment Details</Text>
        {trip.gcash && (
          <View style={styles.paymentRow}>
            <Feather name="smartphone" size={16} color="#2d6a4f" />
            <Text style={styles.paymentText}>GCash: {trip.gcash}</Text>
          </View>
        )}
        {trip.bank && (
          <View style={styles.paymentRow}>
            <Feather name="credit-card" size={16} color="#2d6a4f" />
            <Text style={styles.paymentText}>Bank: {trip.bank}</Text>
          </View>
        )}
      </View>

      {/* Trip Info */}
      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Trip Info</Text>
        <View style={styles.infoRow}>
          <Feather name="bar-chart-2" size={16} color="#2d6a4f" />
          <Text style={styles.infoText}>Difficulty: {trip.difficulty}</Text>
        </View>
        <View style={styles.infoRow}>
          <Feather name="clock" size={16} color="#2d6a4f" />
          <Text style={styles.infoText}>Duration: {trip.duration}</Text>
        </View>
        <View style={styles.infoRow}>
          <Feather name="users" size={16} color="#2d6a4f" />
          <Text style={styles.infoText}>Slots Available: {trip.slots}</Text>
        </View>
      </View>

      {/* Price */}
      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Price</Text>
        <Text style={styles.price}>₱{trip.price} / person</Text>
        {trip.downpayment > 0 && (
          <Text style={styles.downpayment}>
            Down payment: ₱{trip.downpayment} to reserve slot
          </Text>
        )}
      </View>

      {/* Book Button */}
      <TouchableOpacity
        style={styles.bookBtn}
        onPress={() =>
          router.push({
            pathname: "/hiker/booking",
            params: { tripId: trip.id },
          })
        }
      >
        <Feather name="check-circle" size={20} color="#fff" />
        <Text style={styles.bookBtnText}>Book This Trip</Text>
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
    flexDirection: "row",
    alignItems: "center",
    gap: 15,
  },
  backBtn: { padding: 5 },
  headerTitle: { color: "#fff", fontSize: 20, fontWeight: "bold" },
  card: {
    backgroundColor: "#fff",
    margin: 15,
    marginBottom: 0,
    borderRadius: 12,
    padding: 15,
    gap: 10,
    elevation: 2,
  },
  mountain: { fontSize: 24, fontWeight: "bold", color: "#2d6a4f" },
  row: { flexDirection: "row", alignItems: "center", gap: 5 },
  location: { fontSize: 14, color: "#555" },
  rating: { fontSize: 14, color: "#555" },
  description: { fontSize: 14, color: "#666", lineHeight: 20 },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#333",
    marginTop: 5,
  },
  organizerRow: { flexDirection: "row", alignItems: "center", gap: 15 },
  avatar: {
    backgroundColor: "#2d6a4f",
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: "center",
    alignItems: "center",
  },
  organizerName: { fontSize: 16, fontWeight: "bold", color: "#333" },
  verified: { fontSize: 12, color: "#2d6a4f" },
  paymentRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: "#f0faf4",
    padding: 10,
    borderRadius: 8,
  },
  paymentText: { fontSize: 14, color: "#333" },
  infoRow: { flexDirection: "row", alignItems: "center", gap: 10 },
  infoText: { fontSize: 14, color: "#555" },
  price: { fontSize: 28, fontWeight: "bold", color: "#2d6a4f" },
  downpayment: { fontSize: 13, color: "#888" },
  bookBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#2d6a4f",
    margin: 15,
    padding: 18,
    borderRadius: 12,
    gap: 10,
  },
  bookBtnText: { color: "#fff", fontSize: 18, fontWeight: "bold" },
});
