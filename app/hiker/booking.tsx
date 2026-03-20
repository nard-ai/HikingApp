import { Feather } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import {
    addDoc,
    collection,
    doc,
    getDoc,
    increment,
    updateDoc,
} from "firebase/firestore";
import { useEffect, useState } from "react";
import {
    ActivityIndicator,
    Alert,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { auth, db } from "../../firebaseConfig";

export default function BookingScreen() {
  const router = useRouter();
  const { tripId } = useLocalSearchParams();
  const [trip, setTrip] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [booking, setBooking] = useState(false);
  const [selectedDate, setSelectedDate] = useState("");

  const dates = ["Mar 15, 2026", "Mar 22, 2026", "Apr 5, 2026"];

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
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleBooking = async () => {
    if (!selectedDate) {
      Alert.alert("Error", "Please select a date");
      return;
    }

    const currentUser = auth.currentUser;
    if (!currentUser) {
      Alert.alert(
        "Session expired",
        "Please log in again to continue booking.",
      );
      router.replace("/auth/login");
      return;
    }

    try {
      setBooking(true);
      await addDoc(collection(db, "bookings"), {
        tripId,
        hikerId: currentUser.uid,
        tripName: trip.mountain,
        location: trip.location,
        price: trip.price,
        downpayment: trip.downpayment,
        gcash: trip.gcash,
        bank: trip.bank,
        selectedDate,
        status: "pending",
        createdAt: new Date(),
      });
      await updateDoc(doc(db, "trips", tripId as string), {
        slots: increment(-1),
      });
      Alert.alert(
        "Booking Submitted! 🎉",
        `Your booking for ${trip.mountain} on ${selectedDate} has been submitted!\n\nPlease send your down payment of ₱${trip.downpayment} to:\nGCash: ${trip.gcash}\n\nWait for organizer confirmation.`,
      );
      router.push("/hiker/bookings");
    } catch (error: any) {
      Alert.alert("Error", error.message);
    } finally {
      setBooking(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#2d6a4f" />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Feather name="arrow-left" size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Book a Trip</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Trip Summary</Text>
        <Text style={styles.mountain}>🏔️ {trip?.mountain}</Text>
        <Text style={styles.organizer}>{trip?.location}</Text>
        <View style={styles.row}>
          <Feather name="users" size={14} color="#2d6a4f" />
          <Text style={styles.infoText}>{trip?.slots} slots remaining</Text>
        </View>
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Select a Date</Text>
        {dates.map((date) => (
          <TouchableOpacity
            key={date}
            style={[
              styles.dateBtn,
              selectedDate === date && styles.dateBtnActive,
            ]}
            onPress={() => setSelectedDate(date)}
          >
            <Feather
              name="calendar"
              size={16}
              color={selectedDate === date ? "#fff" : "#2d6a4f"}
            />
            <Text
              style={[
                styles.dateText,
                selectedDate === date && styles.dateTextActive,
              ]}
            >
              {date}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Payment Instructions</Text>
        <Text style={styles.paymentNote}>
          Send your down payment directly to the organizer to reserve your slot.
        </Text>
        {trip?.gcash && (
          <View style={styles.paymentRow}>
            <Feather name="smartphone" size={16} color="#2d6a4f" />
            <Text style={styles.paymentText}>GCash: {trip.gcash}</Text>
          </View>
        )}
        {trip?.bank && (
          <View style={styles.paymentRow}>
            <Feather name="credit-card" size={16} color="#2d6a4f" />
            <Text style={styles.paymentText}>Bank: {trip.bank}</Text>
          </View>
        )}
        <View style={styles.alertBox}>
          <Feather name="info" size={14} color="#e76f51" />
          <Text style={styles.alertText}>
            Down payment: ₱{trip?.downpayment} to reserve your slot
          </Text>
        </View>
      </View>

      <TouchableOpacity
        style={[
          styles.confirmBtn,
          (!selectedDate || booking) && styles.confirmBtnDisabled,
        ]}
        onPress={handleBooking}
        disabled={!selectedDate || booking}
      >
        <Feather name="check-circle" size={20} color="#fff" />
        <Text style={styles.confirmBtnText}>
          {booking ? "Submitting..." : "Confirm Booking"}
        </Text>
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
  sectionTitle: { fontSize: 16, fontWeight: "bold", color: "#333" },
  mountain: { fontSize: 22, fontWeight: "bold", color: "#2d6a4f" },
  organizer: { fontSize: 14, color: "#888" },
  row: { flexDirection: "row", alignItems: "center", gap: 5 },
  infoText: { fontSize: 14, color: "#555" },
  dateBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#2d6a4f",
  },
  dateBtnActive: { backgroundColor: "#2d6a4f" },
  dateText: { fontSize: 14, color: "#2d6a4f", fontWeight: "600" },
  dateTextActive: { color: "#fff" },
  paymentNote: { fontSize: 13, color: "#888" },
  paymentRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: "#f0faf4",
    padding: 10,
    borderRadius: 8,
  },
  paymentText: { fontSize: 14, color: "#333" },
  alertBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: "#fff3f0",
    padding: 10,
    borderRadius: 8,
  },
  alertText: { fontSize: 13, color: "#e76f51" },
  confirmBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#2d6a4f",
    margin: 15,
    padding: 18,
    borderRadius: 12,
    gap: 10,
  },
  confirmBtnDisabled: { backgroundColor: "#ccc" },
  confirmBtnText: { color: "#fff", fontSize: 18, fontWeight: "bold" },
});
