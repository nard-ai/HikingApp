import { Feather } from "@expo/vector-icons";
import { StyleSheet, Text, View } from "react-native";

export default function PassportScreen() {
  return (
    <View style={styles.container}>
      <Feather name="award" size={50} color="#2d6a4f" />
      <Text style={styles.title}>Digital Climb Passport</Text>
      <Text style={styles.subtitle}>Your completed hikes will appear here</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#f5f5f5",
  },
  title: { fontSize: 24, fontWeight: "bold", color: "#2d6a4f", marginTop: 15 },
  subtitle: { fontSize: 14, color: "#888", marginTop: 5 },
});
