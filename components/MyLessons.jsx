import React, { useEffect, useState, useContext } from "react";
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
import AuthContext from "../context/AuthContext";

import { useNavigation } from "@react-navigation/native";
export default function MyLessons() {
  const [lessons, setLessons] = useState([]);
  const navigation = useNavigation();
  const { authTokens } = useContext(AuthContext);

  useEffect(() => {
    async function fetchData() {
      try {
        const res = await axios.get(
          "http://192.168.1.127:8000/api/user-lessons",
          {
            headers: {
              Authorization: `Bearer ${authTokens.access_token}`,
            },
          }
        );
        setLessons(res.data || []);
        console.log(res.data);
      } catch (error) {
        console.log("Error fetching teachers:", error);
      }
    }
    fetchData();
  }, []);

  return (
    <View style={styles.container}>
      {/* Header */}
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Teachers */}
        <Section
          title="الحصص"
          data={lessons}
          renderItem={(item) => (
            <TouchableOpacity style={styles.subjectCard}>
              <Image
                source={{ uri: item.lesson.lesson_img_url }}
                style={styles.subjectImg}
                resizeMode="contain"
              />
              <Text numberOfLines={1} style={styles.subjectName}>
                {item.lesson.teacher?.user?.name}{" "}
              </Text>
              <Text numberOfLines={2} style={styles.subjectDesc}>
                {item.lesson.level?.name}
              </Text>
              <Text numberOfLines={2} style={styles.subjectDesc}>
                {item.lesson.description}
              </Text>
              <Text numberOfLines={2} style={styles.subjectDesc}>
                {item.lesson.subject?.name}
              </Text>
            </TouchableOpacity>
          )}
        />

        <View style={{ height: 60 }} />
      </ScrollView>
    </View>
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

  subjectCard: {
    width: 275,
    height: 250,
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    padding: 12,
    shadowColor: "#000",
    shadowOpacity: 0.07,
    shadowRadius: 6,
    elevation: 4,
  },

  subjectImg: { width: "99%", height: 125, borderRadius: 12, marginBottom: 8 },
  subjectName: { fontSize: 17, fontWeight: "700", color: "#0E2A47" },
  subjectDesc: { fontSize: 15, color: "#607D8B", marginTop: 3 },
});
