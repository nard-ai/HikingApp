import { Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { onAuthStateChanged } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { useEffect } from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { auth, db } from "../firebaseConfig";

export default function WelcomeScreen() {
  const router = useRouter();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        // May naka-login na — redirect agad sa tamang dashboard
        const docSnap = await getDoc(doc(db, "users", user.uid));
        const role = docSnap.data()?.role;
        if (role === "organizer") {
          router.replace("/organizer/home");
        } else {
          router.replace("/hiker/home");
        }
      }
      // Kung walang naka-login, ipakita lang yung welcome screen
    });
    return () => unsubscribe();
  }, []);

  return (
    <View style={styles.container}>
      <Feather name="triangle" size={60} color="#2d6a4f" />
      <Text style={styles.title}>HikeUp</Text>
      <Text style={styles.subtitle}>Your hiking adventure starts here</Text>

      <TouchableOpacity
        style={styles.hikerBtn}
        onPress={() => router.push("/auth/login?role=hiker")}
      >
        <Feather name="user" size={20} color="#fff" />
        <Text style={styles.btnText}>I'm a Hiker</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.organizerBtn}
        onPress={() => router.push("/auth/login?role=organizer")}
      >
        <Feather name="compass" size={20} color="#fff" />
        <Text style={styles.btnText}>I'm an Organizer</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#f5f5f5",
    padding: 20,
    gap: 15,
  },
  title: { fontSize: 40, fontWeight: "bold", color: "#2d6a4f" },
  subtitle: {
    fontSize: 16,
    color: "#555",
    marginBottom: 20,
    textAlign: "center",
  },
  hikerBtn: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#2d6a4f",
    padding: 15,
    borderRadius: 10,
    width: "100%",
    justifyContent: "center",
    gap: 10,
  },
  organizerBtn: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#52b788",
    padding: 15,
    borderRadius: 10,
    width: "100%",
    justifyContent: "center",
    gap: 10,
  },
  btnText: { color: "#fff", fontSize: 16, fontWeight: "bold" },
});
