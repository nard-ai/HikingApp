import { Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { doc, setDoc } from "firebase/firestore";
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

export default function RegisterScreen() {
  const router = useRouter();
  const [role, setRole] = useState("hiker");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleRegister = async () => {
    if (!name || !email || !phone || !password || !confirmPassword) {
      Alert.alert("Error", "Please fill in all fields");
      return;
    }
    if (password !== confirmPassword) {
      Alert.alert("Error", "Passwords do not match");
      return;
    }
    try {
      setLoading(true);
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        email,
        password,
      );
      await setDoc(doc(db, "users", userCredential.user.uid), {
        name,
        email,
        phone,
        role,
        createdAt: new Date(),
      });
      Alert.alert("Success", "Account created!");
      if (role === "hiker") {
        router.push("/hiker/home");
      } else {
        router.push("/organizer/home");
      }
    } catch (error: any) {
      Alert.alert("Error", error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Feather name="triangle" size={50} color="#2d6a4f" />
      <Text style={styles.title}>HikeUp</Text>
      <Text style={styles.subtitle}>Create your account</Text>

      <Text style={styles.label}>I am a...</Text>
      <View style={styles.roleContainer}>
        <TouchableOpacity
          style={[styles.roleBtn, role === "hiker" && styles.roleBtnActive]}
          onPress={() => setRole("hiker")}
        >
          <Feather name="user" size={28} color="#fff" />
          <Text style={styles.roleText}>Hiker</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.roleBtn, role === "organizer" && styles.roleBtnActive]}
          onPress={() => setRole("organizer")}
        >
          <Feather name="compass" size={28} color="#fff" />
          <Text style={styles.roleText}>Organizer</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.inputContainer}>
        <Feather name="user" size={18} color="#888" />
        <TextInput
          style={styles.input}
          placeholder="Full Name"
          value={name}
          onChangeText={setName}
        />
      </View>

      <View style={styles.inputContainer}>
        <Feather name="mail" size={18} color="#888" />
        <TextInput
          style={styles.input}
          placeholder="Email"
          keyboardType="email-address"
          value={email}
          onChangeText={setEmail}
        />
      </View>

      <View style={styles.inputContainer}>
        <Feather name="phone" size={18} color="#888" />
        <TextInput
          style={styles.input}
          placeholder="Phone Number"
          keyboardType="phone-pad"
          value={phone}
          onChangeText={setPhone}
        />
      </View>

      <View style={styles.inputContainer}>
        <Feather name="lock" size={18} color="#888" />
        <TextInput
          style={styles.input}
          placeholder="Password"
          secureTextEntry
          value={password}
          onChangeText={setPassword}
        />
      </View>

      <View style={styles.inputContainer}>
        <Feather name="lock" size={18} color="#888" />
        <TextInput
          style={styles.input}
          placeholder="Confirm Password"
          secureTextEntry
          value={confirmPassword}
          onChangeText={setConfirmPassword}
        />
      </View>

      <TouchableOpacity
        style={styles.registerBtn}
        onPress={handleRegister}
        disabled={loading}
      >
        <Text style={styles.btnText}>
          {loading
            ? "Creating account..."
            : `Create Account as ${role === "hiker" ? "Hiker" : "Organizer"}`}
        </Text>
      </TouchableOpacity>

      <Text style={styles.loginText}>
        Already have an account?{" "}
        <Text style={styles.link} onPress={() => router.push("/auth/login")}>
          Login
        </Text>
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    alignItems: "center",
    backgroundColor: "#f5f5f5",
    padding: 20,
    paddingTop: 60,
  },
  title: {
    fontSize: 40,
    fontWeight: "bold",
    color: "#2d6a4f",
    marginBottom: 5,
    marginTop: 10,
  },
  subtitle: { fontSize: 16, color: "#555", marginBottom: 30 },
  label: {
    fontSize: 16,
    color: "#333",
    fontWeight: "bold",
    alignSelf: "flex-start",
    marginBottom: 10,
  },
  roleContainer: {
    flexDirection: "row",
    gap: 15,
    marginBottom: 20,
    width: "100%",
  },
  roleBtn: {
    flex: 1,
    backgroundColor: "#ccc",
    padding: 15,
    borderRadius: 10,
    alignItems: "center",
    gap: 5,
  },
  roleBtnActive: { backgroundColor: "#2d6a4f" },
  roleText: { color: "#fff", fontWeight: "bold", marginTop: 5 },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    width: "100%",
    padding: 15,
    borderRadius: 10,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: "#ddd",
    gap: 10,
  },
  input: { flex: 1, fontSize: 14 },
  registerBtn: {
    backgroundColor: "#2d6a4f",
    padding: 15,
    borderRadius: 10,
    width: "100%",
    alignItems: "center",
    marginBottom: 15,
  },
  btnText: { color: "#fff", fontSize: 16, fontWeight: "bold" },
  loginText: { color: "#555" },
  link: { color: "#2d6a4f", fontWeight: "bold" },
});
