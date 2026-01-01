import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Image,
  StyleSheet,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import axios from "axios";
import Header from "../components/Header";

export default function AllSubjects({ navigation }) {
  const [subjects, setSubjects] = useState([]);

  useEffect(() => {
    async function fetchData() {
      try {
        const res = await axios.get(
          "http://192.168.1.127:8000/api/all-subjects"
        );
        setSubjects(res.data.subjects || []);
      } catch (error) {
        console.log("Error fetching subjects:", error);
      }
    }
    fetchData();
  }, []);

  return (
    <LinearGradient colors={["#E3F2FD", "#FFFFFF"]} style={styles.container}>
      {/* Header */}
      <Header />
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Subjects */}
        <Section
          title="📚 المواد الدراسية"
          data={subjects}
          renderItem={(item) => (
            <TouchableOpacity style={styles.subjectCard}>
              <Image
                source={{ uri: item.subject_img_url }}
                style={styles.subjectImg}
                resizeMode="contain"
              />
              <Text numberOfLines={1} style={styles.subjectName}>
                {item.name}
              </Text>
              <Text numberOfLines={2} style={styles.subjectDesc}>
                {item.description}
              </Text>
            </TouchableOpacity>
          )}
        />

        <View style={{ height: 60 }} />
      </ScrollView>
    </LinearGradient>
  );
}

/* Reusable Section Component */
const Section = ({ title, data, renderItem }) => (
  <View style={styles.section}>
    <View style={styles.row}>
      <Text style={styles.sectionTitle}>{title}</Text>
    </View>

    <ScrollView
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{ alignItems: "center" }}
    >
      {data.map((item) => (
        <View key={item.id} style={{ marginBottom: 18 }}>
          {renderItem(item)}
        </View>
      ))}
    </ScrollView>
  </View>
);

/*=================== Styles ===================*/
const styles = StyleSheet.create({
  container: { flex: 1, paddingTop: 0 },

  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 22,
    marginBottom: 25,
  },

  hello: { fontSize: 15, color: "#607D8B" },
  username: { fontSize: 25, fontWeight: "700", color: "#0E2A47" },

  avatar: { width: 55, height: 55, borderRadius: 15 },

  section: { marginTop: 10 },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    marginBottom: 12,
  },

  sectionTitle: { fontSize: 20, fontWeight: "700", color: "#0E2A47" },
  viewAll: { fontSize: 14, color: "#0078FF", fontWeight: "500" },

  subjectCard: {
    width: 250,
    height: 200,
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    padding: 12,
    shadowColor: "#000",
    shadowOpacity: 0.07,
    shadowRadius: 6,
    elevation: 4,
  },

  subjectImg: { width: "99%", height: 120, borderRadius: 12, marginBottom: 8 },
  subjectName: { fontSize: 17, fontWeight: "700", color: "#0E2A47" },
  subjectDesc: { fontSize: 12, color: "#607D8B", marginTop: 3 },
});
