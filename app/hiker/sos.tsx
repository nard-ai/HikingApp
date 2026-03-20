import { Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import { useState } from "react";
import {
    ActivityIndicator,
    Alert,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";
import { auth, db } from "../../firebaseConfig";

export default function HikerSosScreen() {
  const router = useRouter();
  const [location, setLocation] = useState("");
  const [notes, setNotes] = useState("");
  const [sending, setSending] = useState(false);

  const triggerEmergency = async () => {
    const currentUser = auth.currentUser;

    if (!currentUser) {
      Alert.alert("Error", "Please log in again.");
      router.replace("/auth/login");
      return;
    }

    setSending(true);

    try {
      await addDoc(collection(db, "emergency_alerts"), {
        hikerId: currentUser.uid,
        hikerEmail: currentUser.email || "",
        location: location.trim() || "Unknown location",
        notes: notes.trim() || "No additional notes",
        status: "active",
        createdAt: serverTimestamp(),
      });

      Alert.alert(
        "Emergency Sent",
        "Your SOS request was sent successfully. An organizer/admin can now see your alert.",
      );

      setLocation("");
      setNotes("");
      router.back();
    } catch (error) {
      console.error("Error sending SOS:", error);
      Alert.alert("Error", "Failed to send emergency alert. Please try again.");
    } finally {
      setSending(false);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <Feather name="arrow-left" size={22} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.title}>Emergency SOS</Text>
        <Text style={styles.subtitle}>
          Use this only during urgent situations while on trail.
        </Text>
      </View>

      <View style={styles.card}>
        <View style={styles.warningBox}>
          <Feather name="alert-triangle" size={18} color="#902c14" />
          <Text style={styles.warningText}>
            This sends a live emergency alert to your app
            administrators/organizers.
          </Text>
        </View>

        <Text style={styles.label}>Current location or landmark</Text>
        <TextInput
          style={styles.input}
          placeholder="Example: Mt. Pulag, camp 2"
          value={location}
          onChangeText={setLocation}
          autoCapitalize="words"
        />

        <Text style={styles.label}>What happened? (optional)</Text>
        <TextInput
          style={[styles.input, styles.notesInput]}
          placeholder="Injury, lost trail, weather issue, etc."
          value={notes}
          onChangeText={setNotes}
          multiline
          textAlignVertical="top"
        />

        <TouchableOpacity
          style={[styles.sosBtn, sending && styles.disabledBtn]}
          onPress={triggerEmergency}
          disabled={sending}
        >
          {sending ? (
            <ActivityIndicator size="small" color="#fff" />
          ) : (
            <Feather name="phone-call" size={18} color="#fff" />
          )}
          <Text style={styles.sosBtnText}>
            {sending ? "Sending SOS..." : "Trigger Emergency SOS"}
          </Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f5f5f5" },
  header: {
    backgroundColor: "#902c14",
    padding: 25,
    paddingTop: 50,
  },
  backBtn: { marginBottom: 12, alignSelf: "flex-start" },
  title: { color: "#fff", fontSize: 24, fontWeight: "bold" },
  subtitle: { color: "#f6cbc0", fontSize: 13, marginTop: 6 },
  card: {
    backgroundColor: "#fff",
    margin: 15,
    borderRadius: 12,
    padding: 15,
    elevation: 2,
  },
  warningBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: "#fcece9",
    borderRadius: 10,
    padding: 10,
    marginBottom: 14,
  },
  warningText: { flex: 1, color: "#902c14", fontSize: 13, lineHeight: 18 },
  label: {
    fontSize: 13,
    fontWeight: "700",
    color: "#333",
    marginBottom: 6,
    marginTop: 6,
  },
  input: {
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
  },
  notesInput: { minHeight: 110 },
  sosBtn: {
    marginTop: 16,
    backgroundColor: "#e76f51",
    borderRadius: 10,
    padding: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  disabledBtn: { opacity: 0.65 },
  sosBtnText: { color: "#fff", fontSize: 15, fontWeight: "700" },
});
