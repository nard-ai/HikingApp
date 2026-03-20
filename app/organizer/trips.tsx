import { Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { onAuthStateChanged } from "firebase/auth";
import {
    collection,
    deleteDoc,
    doc,
    onSnapshot,
    query,
    updateDoc,
    where,
} from "firebase/firestore";
import { useEffect, useState } from "react";
import {
    ActivityIndicator,
    Alert,
    Modal,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";
import { auth, db } from "../../firebaseConfig";

type TripItem = {
  id: string;
  mountain?: string;
  location?: string;
  difficulty?: string;
  duration?: string;
  description?: string;
  slots?: number;
  price?: number;
  downpayment?: number;
  gcash?: string;
  bank?: string;
  createdAt?: any;
};

const initialForm = {
  mountain: "",
  location: "",
  difficulty: "",
  duration: "",
  description: "",
  slots: "",
  price: "",
  downpayment: "",
  gcash: "",
  bank: "",
};

export default function OrganizerTripsScreen() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [trips, setTrips] = useState<TripItem[]>([]);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [editingTripId, setEditingTripId] = useState<string | null>(null);
  const [form, setForm] = useState(initialForm);

  useEffect(() => {
    let stopTripsListener: null | (() => void) = null;

    const stopAuthListener = onAuthStateChanged(auth, (user) => {
      if (stopTripsListener) {
        stopTripsListener();
        stopTripsListener = null;
      }

      if (!user) {
        setTrips([]);
        setLoading(false);
        return;
      }

      const tripsQuery = query(
        collection(db, "trips"),
        where("organizerId", "==", user.uid),
      );

      stopTripsListener = onSnapshot(
        tripsQuery,
        (snapshot) => {
          const list = snapshot.docs.map((tripDoc) => ({
            id: tripDoc.id,
            ...(tripDoc.data() as Omit<TripItem, "id">),
          }));

          list.sort((a, b) => {
            const aTime = a.createdAt?.toMillis?.() ?? 0;
            const bTime = b.createdAt?.toMillis?.() ?? 0;
            return bTime - aTime;
          });

          setTrips(list);
          setLoading(false);
        },
        (error) => {
          console.error("Error listening to trips:", error);
          setLoading(false);
        },
      );
    });

    return () => {
      stopAuthListener();
      if (stopTripsListener) {
        stopTripsListener();
      }
    };
  }, []);

  const openEditModal = (trip: TripItem) => {
    setEditingTripId(trip.id);
    setForm({
      mountain: trip.mountain ?? "",
      location: trip.location ?? "",
      difficulty: trip.difficulty ?? "",
      duration: trip.duration ?? "",
      description: trip.description ?? "",
      slots: String(trip.slots ?? ""),
      price: String(trip.price ?? ""),
      downpayment: String(trip.downpayment ?? ""),
      gcash: trip.gcash ?? "",
      bank: trip.bank ?? "",
    });
    setIsEditOpen(true);
  };

  const closeEditModal = () => {
    if (isSaving) return;
    setIsEditOpen(false);
    setEditingTripId(null);
    setForm(initialForm);
  };

  const handleSaveEdit = async () => {
    if (!editingTripId) return;

    if (
      !form.mountain ||
      !form.location ||
      !form.difficulty ||
      !form.slots ||
      !form.price
    ) {
      Alert.alert("Error", "Please fill in all required fields");
      return;
    }

    try {
      setIsSaving(true);
      await updateDoc(doc(db, "trips", editingTripId), {
        mountain: form.mountain.trim(),
        location: form.location.trim(),
        description: form.description.trim(),
        difficulty: form.difficulty,
        duration: form.duration.trim(),
        slots: Number(form.slots) || 0,
        price: Number(form.price) || 0,
        downpayment: Number(form.downpayment) || 0,
        gcash: form.gcash.trim(),
        bank: form.bank.trim(),
      });
      closeEditModal();
    } catch (error: any) {
      Alert.alert("Error", error.message ?? "Failed to update trip");
      setIsSaving(false);
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteTrip = (tripId: string, mountainName?: string) => {
    Alert.alert(
      "Delete Trip",
      `Are you sure you want to delete ${mountainName ?? "this trip"}?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            try {
              await deleteDoc(doc(db, "trips", tripId));
            } catch (error: any) {
              Alert.alert("Error", error.message ?? "Failed to delete trip");
            }
          },
        },
      ],
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.subtitle}>Manage and update your listings</Text>
        <Text style={styles.title}>My Trips</Text>
      </View>

      {loading ? (
        <View style={styles.centeredState}>
          <ActivityIndicator size="large" color="#2d6a4f" />
        </View>
      ) : trips.length === 0 ? (
        <View style={styles.centeredState}>
          <Feather name="map" size={48} color="#bbb" />
          <Text style={styles.emptyTitle}>No trips posted yet</Text>
          <Text style={styles.emptySubtitle}>
            Create your first trip to start receiving bookings.
          </Text>
          <TouchableOpacity
            style={styles.primaryBtn}
            onPress={() => router.push("/organizer/add-trip")}
          >
            <Feather name="plus-circle" size={18} color="#fff" />
            <Text style={styles.primaryBtnText}>Add New Trip</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <ScrollView
          style={styles.list}
          contentContainerStyle={styles.listContent}
        >
          {trips.map((trip) => (
            <View key={trip.id} style={styles.card}>
              <View style={styles.cardHeader}>
                <View style={styles.titleWrap}>
                  <Text style={styles.mountain}>🏔️ {trip.mountain}</Text>
                  <View style={styles.row}>
                    <Feather name="map-pin" size={14} color="#888" />
                    <Text style={styles.location}>{trip.location}</Text>
                  </View>
                </View>
                <View style={styles.actionsInline}>
                  <TouchableOpacity
                    style={styles.iconBtn}
                    onPress={() => openEditModal(trip)}
                  >
                    <Feather name="edit-2" size={16} color="#2d6a4f" />
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.iconBtn, styles.deleteIconBtn]}
                    onPress={() => handleDeleteTrip(trip.id, trip.mountain)}
                  >
                    <Feather name="trash-2" size={16} color="#e76f51" />
                  </TouchableOpacity>
                </View>
              </View>

              <View style={styles.infoGrid}>
                <View style={styles.infoItem}>
                  <Feather name="bar-chart-2" size={14} color="#2d6a4f" />
                  <Text style={styles.infoText}>
                    {trip.difficulty || "N/A"}
                  </Text>
                </View>
                <View style={styles.infoItem}>
                  <Feather name="clock" size={14} color="#2d6a4f" />
                  <Text style={styles.infoText}>{trip.duration || "N/A"}</Text>
                </View>
                <View style={styles.infoItem}>
                  <Feather name="users" size={14} color="#2d6a4f" />
                  <Text style={styles.infoText}>{trip.slots ?? 0} slots</Text>
                </View>
                <View style={styles.infoItem}>
                  <Feather name="tag" size={14} color="#2d6a4f" />
                  <Text style={styles.infoText}>P{trip.price ?? 0}</Text>
                </View>
              </View>
            </View>
          ))}
        </ScrollView>
      )}

      <Modal
        visible={isEditOpen}
        animationType="slide"
        transparent
        onRequestClose={closeEditModal}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Edit Trip</Text>

            <ScrollView showsVerticalScrollIndicator={false}>
              <Text style={styles.label}>Mountain Name *</Text>
              <TextInput
                style={styles.input}
                value={form.mountain}
                onChangeText={(value) =>
                  setForm((prev) => ({ ...prev, mountain: value }))
                }
                placeholder="e.g. Mt. Pulag"
              />

              <Text style={styles.label}>Location *</Text>
              <TextInput
                style={styles.input}
                value={form.location}
                onChangeText={(value) =>
                  setForm((prev) => ({ ...prev, location: value }))
                }
                placeholder="e.g. Benguet, Philippines"
              />

              <Text style={styles.label}>Difficulty *</Text>
              <View style={styles.difficultyContainer}>
                {["Easy", "Moderate", "Hard"].map((level) => (
                  <TouchableOpacity
                    key={level}
                    style={[
                      styles.difficultyBtn,
                      form.difficulty === level && styles.difficultyBtnActive,
                    ]}
                    onPress={() =>
                      setForm((prev) => ({ ...prev, difficulty: level }))
                    }
                  >
                    <Text
                      style={[
                        styles.difficultyText,
                        form.difficulty === level &&
                          styles.difficultyTextActive,
                      ]}
                    >
                      {level}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <Text style={styles.label}>Duration</Text>
              <TextInput
                style={styles.input}
                value={form.duration}
                onChangeText={(value) =>
                  setForm((prev) => ({ ...prev, duration: value }))
                }
                placeholder="e.g. 2 Days / 1 Night"
              />

              <Text style={styles.label}>Slots *</Text>
              <TextInput
                style={styles.input}
                value={form.slots}
                onChangeText={(value) =>
                  setForm((prev) => ({ ...prev, slots: value }))
                }
                keyboardType="number-pad"
                placeholder="e.g. 15"
              />

              <Text style={styles.label}>Price *</Text>
              <TextInput
                style={styles.input}
                value={form.price}
                onChangeText={(value) =>
                  setForm((prev) => ({ ...prev, price: value }))
                }
                keyboardType="number-pad"
                placeholder="e.g. 2500"
              />

              <Text style={styles.label}>Down Payment</Text>
              <TextInput
                style={styles.input}
                value={form.downpayment}
                onChangeText={(value) =>
                  setForm((prev) => ({ ...prev, downpayment: value }))
                }
                keyboardType="number-pad"
                placeholder="e.g. 500"
              />

              <Text style={styles.label}>GCash Number</Text>
              <TextInput
                style={styles.input}
                value={form.gcash}
                onChangeText={(value) =>
                  setForm((prev) => ({ ...prev, gcash: value }))
                }
                placeholder="e.g. 09XX-XXX-XXXX"
              />

              <Text style={styles.label}>Bank / Account Number</Text>
              <TextInput
                style={styles.input}
                value={form.bank}
                onChangeText={(value) =>
                  setForm((prev) => ({ ...prev, bank: value }))
                }
                placeholder="e.g. BDO 1234-5678-9012"
              />

              <Text style={styles.label}>Description</Text>
              <TextInput
                style={[styles.input, styles.inputTextArea]}
                multiline
                value={form.description}
                onChangeText={(value) =>
                  setForm((prev) => ({ ...prev, description: value }))
                }
                placeholder="Describe your trip"
              />
            </ScrollView>

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={styles.cancelBtn}
                onPress={closeEditModal}
                disabled={isSaving}
              >
                <Text style={styles.cancelBtnText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.saveBtn}
                onPress={handleSaveEdit}
                disabled={isSaving}
              >
                <Text style={styles.saveBtnText}>
                  {isSaving ? "Saving..." : "Save"}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f5f5f5" },
  header: {
    backgroundColor: "#2d6a4f",
    paddingHorizontal: 20,
    paddingTop: 50,
    paddingBottom: 18,
  },
  subtitle: { color: "#b7e4c7", fontSize: 13 },
  title: { color: "#fff", fontSize: 24, fontWeight: "bold", marginTop: 2 },
  centeredState: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 24,
  },
  emptyTitle: { fontSize: 20, fontWeight: "bold", color: "#999" },
  emptySubtitle: { fontSize: 13, color: "#aaa", textAlign: "center" },
  primaryBtn: {
    marginTop: 8,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: "#2d6a4f",
    borderRadius: 12,
    paddingHorizontal: 18,
    paddingVertical: 12,
  },
  primaryBtnText: { color: "#fff", fontWeight: "bold", fontSize: 15 },
  list: { flex: 1 },
  listContent: { padding: 15, gap: 12, paddingBottom: 22 },
  card: {
    backgroundColor: "#fff",
    borderRadius: 14,
    padding: 14,
    elevation: 2,
    gap: 10,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  titleWrap: { flex: 1, marginRight: 12, gap: 3 },
  mountain: { fontSize: 17, fontWeight: "bold", color: "#2d6a4f" },
  row: { flexDirection: "row", alignItems: "center", gap: 5 },
  location: { fontSize: 13, color: "#777" },
  actionsInline: { flexDirection: "row", alignItems: "center", gap: 8 },
  iconBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#edf7f3",
  },
  deleteIconBtn: { backgroundColor: "#fcece9" },
  infoGrid: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  infoItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: "#f8f9fa",
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 6,
  },
  infoText: { fontSize: 12, color: "#555" },

  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.45)",
    justifyContent: "center",
    padding: 16,
  },
  modalCard: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 14,
    maxHeight: "90%",
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#2d6a4f",
    marginBottom: 8,
  },
  label: {
    fontSize: 13,
    color: "#555",
    fontWeight: "600",
    marginTop: 10,
    marginBottom: 6,
  },
  input: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 10,
    fontSize: 14,
    backgroundColor: "#fafafa",
  },
  inputTextArea: { minHeight: 85, textAlignVertical: "top" },
  difficultyContainer: { flexDirection: "row", gap: 8 },
  difficultyBtn: {
    flex: 1,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: "#2d6a4f",
    borderRadius: 10,
    alignItems: "center",
  },
  difficultyBtnActive: { backgroundColor: "#2d6a4f" },
  difficultyText: { color: "#2d6a4f", fontSize: 13, fontWeight: "600" },
  difficultyTextActive: { color: "#fff" },
  modalActions: { flexDirection: "row", gap: 10, marginTop: 12 },
  cancelBtn: {
    flex: 1,
    borderWidth: 1,
    borderColor: "#2d6a4f",
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 12,
  },
  cancelBtnText: { color: "#2d6a4f", fontWeight: "bold" },
  saveBtn: {
    flex: 1,
    backgroundColor: "#2d6a4f",
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 12,
  },
  saveBtnText: { color: "#fff", fontWeight: "bold" },
});
