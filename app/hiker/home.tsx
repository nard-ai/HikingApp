import { Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { collection, getDocs } from "firebase/firestore";
import { useEffect, useState } from "react";
import {
    ActivityIndicator,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";
import { db } from "../../firebaseConfig";

export default function HikerHomeScreen() {
  const router = useRouter();
  const [trips, setTrips] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    fetchTrips();
  }, []);

  const fetchTrips = async () => {
    try {
      const querySnapshot = await getDocs(collection(db, "trips"));
      const tripList = querySnapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      setTrips(tripList);
    } catch (error) {
      console.error("Error fetching trips:", error);
    } finally {
      setLoading(false);
    }
  };

  const filteredTrips = trips.filter(
    (trip) =>
      trip.mountain?.toLowerCase().includes(search.toLowerCase()) ||
      trip.organizer?.toLowerCase().includes(search.toLowerCase()) ||
      trip.location?.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.greeting}>Good morning! 👋</Text>
        <Text style={styles.title}>Find your next hike</Text>
        <TouchableOpacity
          style={styles.sosBtn}
          onPress={() => router.push("/hiker/sos")}
        >
          <Feather name="alert-triangle" color="#fff" size={16} />
          <Text style={styles.sosBtnText}>SOS</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.searchContainer}>
        <Feather name="search" color="#888" size={20} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search mountains or organizers..."
          value={search}
          onChangeText={setSearch}
        />
      </View>

      <Text style={styles.sectionTitle}>Available Trips</Text>

      {loading ? (
        <ActivityIndicator
          size="large"
          color="#2d6a4f"
          style={{ marginTop: 30 }}
        />
      ) : filteredTrips.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Feather name="inbox" size={40} color="#ccc" />
          <Text style={styles.emptyText}>No trips found</Text>
        </View>
      ) : (
        filteredTrips.map((trip) => (
          <TouchableOpacity
            key={trip.id}
            style={styles.card}
            onPress={() =>
              router.push({
                pathname: "/hiker/trip-details",
                params: { tripId: trip.id },
              })
            }
          >
            <View style={styles.cardBody}>
              <Text style={styles.mountain}>{trip.mountain}</Text>
              <Text style={styles.organizer}>{trip.organizer}</Text>
              <View style={styles.row}>
                <Feather name="map-pin" color="#2d6a4f" size={14} />
                <Text style={styles.location}>{trip.location}</Text>
              </View>
              <View style={styles.cardFooter}>
                <View style={styles.row}>
                  <Feather name="star" color="#f4a261" size={14} />
                  <Text style={styles.rating}>{trip.rating}</Text>
                </View>
                <Text style={styles.price}>₱{trip.price}</Text>
                <Feather name="chevron-right" color="#2d6a4f" size={20} />
              </View>
            </View>
          </TouchableOpacity>
        ))
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f5f5f5" },
  header: { backgroundColor: "#2d6a4f", padding: 25, paddingTop: 50 },
  greeting: { color: "#b7e4c7", fontSize: 14 },
  title: { color: "#fff", fontSize: 24, fontWeight: "bold", marginTop: 5 },
  sosBtn: {
    marginTop: 12,
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "#e76f51",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
  },
  sosBtnText: { color: "#fff", fontSize: 12, fontWeight: "700" },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    margin: 15,
    padding: 12,
    borderRadius: 10,
    gap: 10,
    borderWidth: 1,
    borderColor: "#ddd",
  },
  searchInput: { flex: 1, fontSize: 14 },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
    marginHorizontal: 15,
    marginBottom: 10,
  },
  card: {
    backgroundColor: "#fff",
    marginHorizontal: 15,
    marginBottom: 15,
    borderRadius: 12,
    padding: 15,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 5,
    elevation: 2,
  },
  cardBody: { gap: 5 },
  mountain: { fontSize: 18, fontWeight: "bold", color: "#2d6a4f" },
  organizer: { fontSize: 14, color: "#888" },
  row: { flexDirection: "row", alignItems: "center", gap: 4 },
  location: { fontSize: 13, color: "#555" },
  cardFooter: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 8,
  },
  rating: { fontSize: 13, color: "#555" },
  price: { fontSize: 16, fontWeight: "bold", color: "#2d6a4f" },
  emptyContainer: { alignItems: "center", marginTop: 50, gap: 10 },
  emptyText: { fontSize: 16, color: "#ccc" },
});
