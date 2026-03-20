import { Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { addDoc, collection } from "firebase/firestore";
import { useState } from "react";
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { auth, db } from "../../firebaseConfig";

export default function AddTripScreen() {
  const router = useRouter();
  const [difficulty, setDifficulty] = useState("");
  const [mountain, setMountain] = useState("");
  const [location, setLocation] = useState("");
  const [description, setDescription] = useState("");
  const [duration, setDuration] = useState("");
  const [slots, setSlots] = useState("");
  const [price, setPrice] = useState("");
  const [downpayment, setDownpayment] = useState("");
  const [gcash, setGcash] = useState("");
  const [bank, setBank] = useState("");
  const [loading, setLoading] = useState(false);

  const handleAddTrip = async () => {
    if (!mountain || !location || !difficulty || !slots || !price) {
      Alert.alert("Error", "Please fill in all required fields");
      return;
    }
    try {
      setLoading(true);
      await addDoc(collection(db, "trips"), {
        mountain,
        location,
        description,
        difficulty,
        duration,
        slots: Number(slots),
        price: Number(price),
        downpayment: Number(downpayment),
        gcash,
        bank,
        organizerId: auth.currentUser?.uid,
        rating: 0,
        createdAt: new Date(),
      });
      Alert.alert("Success", "Trip posted successfully!");
      router.back();
    } catch (error: any) {
      Alert.alert("Error", error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Feather name="arrow-left" size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Add New Trip</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Mountain Info</Text>

        <Text style={styles.label}>Mountain Name *</Text>
        <View style={styles.inputContainer}>
          <Feather name="triangle" size={16} color="#888" />
          <TextInput
            style={styles.input}
            placeholder="e.g. Mt. Pulag"
            value={mountain}
            onChangeText={setMountain}
          />
        </View>

        <Text style={styles.label}>Location *</Text>
        <View style={styles.inputContainer}>
          <Feather name="map-pin" size={16} color="#888" />
          <TextInput
            style={styles.input}
            placeholder="e.g. Benguet, Philippines"
            value={location}
            onChangeText={setLocation}
          />
        </View>

        <Text style={styles.label}>Description</Text>
        <View style={[styles.inputContainer, styles.textAreaContainer]}>
          <TextInput
            style={styles.textArea}
            placeholder="Describe the trip..."
            multiline
            numberOfLines={4}
            value={description}
            onChangeText={setDescription}
          />
        </View>
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Trip Details</Text>

        <Text style={styles.label}>Difficulty *</Text>
        <View style={styles.difficultyContainer}>
          {["Easy", "Moderate", "Hard"].map((level) => (
            <TouchableOpacity
              key={level}
              style={[
                styles.difficultyBtn,
                difficulty === level && styles.difficultyBtnActive,
              ]}
              onPress={() => setDifficulty(level)}
            >
              <Text
                style={[
                  styles.difficultyText,
                  difficulty === level && styles.difficultyTextActive,
                ]}
              >
                {level}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.label}>Duration</Text>
        <View style={styles.inputContainer}>
          <Feather name="clock" size={16} color="#888" />
          <TextInput
            style={styles.input}
            placeholder="e.g. 2 Days / 1 Night"
            value={duration}
            onChangeText={setDuration}
          />
        </View>

        <Text style={styles.label}>Total Slots *</Text>
        <View style={styles.inputContainer}>
          <Feather name="users" size={16} color="#888" />
          <TextInput
            style={styles.input}
            placeholder="e.g. 15"
            keyboardType="number-pad"
            value={slots}
            onChangeText={setSlots}
          />
        </View>

        <Text style={styles.label}>Price per Person *</Text>
        <View style={styles.inputContainer}>
          <Feather name="tag" size={16} color="#888" />
          <TextInput
            style={styles.input}
            placeholder="e.g. 2500"
            keyboardType="number-pad"
            value={price}
            onChangeText={setPrice}
          />
        </View>

        <Text style={styles.label}>Down Payment</Text>
        <View style={styles.inputContainer}>
          <Feather name="credit-card" size={16} color="#888" />
          <TextInput
            style={styles.input}
            placeholder="e.g. 500"
            keyboardType="number-pad"
            value={downpayment}
            onChangeText={setDownpayment}
          />
        </View>
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Your Payment Details</Text>
        <Text style={styles.paymentNote}>
          Hikers will pay directly to you using these details.
        </Text>

        <Text style={styles.label}>GCash Number</Text>
        <View style={styles.inputContainer}>
          <Feather name="smartphone" size={16} color="#888" />
          <TextInput
            style={styles.input}
            placeholder="e.g. 09XX-XXX-XXXX"
            keyboardType="phone-pad"
            value={gcash}
            onChangeText={setGcash}
          />
        </View>

        <Text style={styles.label}>Bank / Account Number</Text>
        <View style={styles.inputContainer}>
          <Feather name="credit-card" size={16} color="#888" />
          <TextInput
            style={styles.input}
            placeholder="e.g. BDO 1234-5678-9012"
            value={bank}
            onChangeText={setBank}
          />
        </View>
      </View>

      <TouchableOpacity
        style={[styles.submitBtn, loading && styles.submitBtnDisabled]}
        onPress={handleAddTrip}
        disabled={loading}
      >
        <Feather name="check-circle" size={20} color="#fff" />
        <Text style={styles.submitBtnText}>
          {loading ? "Posting..." : "Post Trip"}
        </Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f5f5f5" },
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
  sectionTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 5,
  },
  label: { fontSize: 14, color: "#555", fontWeight: "600" },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f9f9f9",
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#ddd",
    gap: 10,
  },
  input: { flex: 1, fontSize: 14 },
  textAreaContainer: { alignItems: "flex-start" },
  textArea: { flex: 1, fontSize: 14, minHeight: 80 },
  difficultyContainer: { flexDirection: "row", gap: 10 },
  difficultyBtn: {
    flex: 1,
    padding: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#2d6a4f",
    alignItems: "center",
  },
  difficultyBtnActive: { backgroundColor: "#2d6a4f" },
  difficultyText: { color: "#2d6a4f", fontWeight: "600" },
  difficultyTextActive: { color: "#fff" },
  paymentNote: { fontSize: 13, color: "#888" },
  submitBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#2d6a4f",
    margin: 15,
    padding: 18,
    borderRadius: 12,
    gap: 10,
  },
  submitBtnDisabled: { backgroundColor: "#ccc" },
  submitBtnText: { color: "#fff", fontSize: 18, fontWeight: "bold" },
});
