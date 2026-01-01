import React, { useContext, useState, useEffect } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Image,
  StyleSheet,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import AuthContext from "../context/AuthContext";
import axios from "axios";
export default function ParentHomePage({ navigation }) {
  // بيانات تجريبية — يمكنك لاحقاً جلبها من الـ API
  const [userData, setUserData] = useState(null);
  const [userProfile, setUserProfile] = useState(null);
  const { authTokens } = useContext(AuthContext);
  const [lessons, setLessons] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [teachers, setTeachers] = useState([]);

  {
    /*
    const lessons = [
    { id: 1, title: "Algebra Basics", duration: "45 min" },
    { id: 2, title: "Cell Structure", duration: "40 min" },
    { id: 3, title: "World War II", duration: "50 min" },
  ];
  const subjects = [
    { id: 1, name: "Mathematics", icon: "ios-calculator-outline" },
    { id: 2, name: "Biology", icon: "leaf-outline" },
    { id: 3, name: "History", icon: "book-outline" },
  ];

  const teachers = [
    { id: 1, name: "Mr. John Smith", subject: "Math" },
    { id: 2, name: "Ms. Laura Green", subject: "Science" },
    { id: 3, name: "Dr. Adam White", subject: "History" },
  ];

  */
  }

  useEffect(() => {
    console.log(authTokens);
  }, [authTokens]);
  const packages = [
    { id: 1, name: "Math Mastery Pack", price: "$29" },
    { id: 2, name: "Science Starter Pack", price: "$19" },
    { id: 3, name: "All Subjects Access", price: "$49" },
  ];

  useEffect(() => {
    async function fetchPageData() {
      const response = await axios.get("http://127.0.0.1:8000/api/lessons");
      const response2 = await axios.get(
        "http://127.0.0.1:8000/api/all-subjects"
      );
      const response3 = await axios.get(
        "http://127.0.0.1:8000/api/all-teachers"
      );
      setLessons(response.data);
      setSubjects(response2.data);
      setTeachers(response3.data);
    }
    fetchPageData();
  }, []);
  useEffect(() => {
    async function fetchUserData() {
      try {
        const response = await axios.get(
          "http://127.0.0.1:8000/api/all-users",
          {
            headers: {
              Authorization: `Bearer ${authTokens.access_token}`,
            },
          }
        );
        setUserData(response.data.user);
        setUserProfile(response.data.user_profile);
      } catch (error) {
        console.error(error);
      }
    }

    fetchUserData();
  }, []);
  return (
    <LinearGradient colors={["#F9FAFB", "#E8F0FA"]} style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <Image
            source={require("../assets/logo.png")}
            style={styles.logo}
            resizeMode="contain"
          />
          <View>
            <Text style={styles.welcome}>Welcome Back 👋</Text>
            <Text style={styles.username}>Student</Text>
          </View>
        </View>

        {/* Section: Subjects */}

        <View style={{ height: 40 }} />
      </ScrollView>
    </LinearGradient>
  );
}

/* ---------- Reusable Section Component ---------- */

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingTop: 50,
    paddingBottom: 20,
  },
  logo: {
    width: 60,
    height: 60,
    marginRight: 10,
  },
  welcome: {
    color: "#64748B",
    fontSize: 15,
  },
  username: {
    color: "#1E293B",
    fontSize: 22,
    fontWeight: "700",
  },
  section: {
    marginTop: 10,
    marginBottom: 10,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    marginBottom: 8,
    alignItems: "center",
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#1E293B",
  },
  viewAll: {
    color: "#0078D7",
    fontSize: 14,
    fontWeight: "500",
  },
  itemWrapper: {
    marginLeft: 15,
  },
  card: {
    backgroundColor: "#FFFFFF",
    width: 120,
    height: 120,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 5,
    elevation: 3,
  },
  cardText: {
    marginTop: 8,
    fontSize: 15,
    color: "#1E293B",
    fontWeight: "500",
  },
  teacherCard: {
    backgroundColor: "#FFFFFF",
    width: 220,
    height: 80,
    borderRadius: 15,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 15,
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 3,
  },
  teacherName: {
    color: "#1E293B",
    fontWeight: "600",
    fontSize: 16,
  },
  teacherSub: {
    color: "#64748B",
    fontSize: 13,
  },
  lessonCard: {
    backgroundColor: "#FFFFFF",
    width: 220,
    height: 80,
    borderRadius: 15,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 15,
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 3,
  },
  lessonTitle: {
    color: "#1E293B",
    fontSize: 15,
    fontWeight: "600",
  },
  lessonTime: {
    color: "#64748B",
    fontSize: 13,
  },
  packageCard: {
    backgroundColor: "#0078D7",
    width: 160,
    height: 100,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 10,
  },
  packageName: {
    color: "#FFF",
    fontSize: 16,
    fontWeight: "700",
    textAlign: "center",
    marginBottom: 5,
  },
  packagePrice: {
    color: "#F4A300",
    fontSize: 15,
    fontWeight: "600",
  },
});
