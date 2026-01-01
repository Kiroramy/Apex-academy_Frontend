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
import AuthContext from "../context/AuthContext";
import axios from "axios";
import { useNavigation } from "@react-navigation/native";
import Ionicons from "@expo/vector-icons/Ionicons";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { SafeAreaView } from "react-native-safe-area-context";

export default function Header({ sendBack }) {
  const [userData, setUserData] = useState(null);
  const [userProfile, setUserProfile] = useState(null);
  const { authTokens, getUserData } = useContext(AuthContext);
  const [notifications, setNotifications] = useState([]);
  const navigation = useNavigation();

  useEffect(() => {
    if (!authTokens) {
      navigation.navigate("login");
    } else if (authTokens?.access_token) {
      getUserData();
    }
  }, []);

  useEffect(() => {
    async function fetchUserData() {
      try {
        const response = await axios.get(
          "http://192.168.1.127:8000/api/all-users",
          {
            headers: {
              Authorization: `Bearer ${authTokens.access_token}`,
            },
          }
        );
        // setUserData(response.data.user);
        //  setUserProfile(response.data.user_profile);
        // console.log("user :", response.data);
        //console.log("user profile : ", response.data.user_profile);
        setUserData(response.data.user);
        setUserProfile(response.data.user_profile);
        console.log(userData);

        console.log(userProfile);
        if (sendBack) {
          sendBack(response.data.user_profile, response.data.user);
        }
      } catch (error) {
        console.error(error);
        if (error.response.status === 401) {
          navigation.navigate("login");
        }
      }
    }
    fetchUserData();
  }, []);
  return (
    // {/* Header */}
    <SafeAreaView>
      <View style={styles.header}>
        <Image
          source={require("../assets/logo.png")}
          style={styles.logo}
          resizeMode="contain"
        />
        <View>
          <Text style={styles.welcome}>Welcome Back 👋</Text>
          <Text
            style={styles.username}
            onPress={() => navigation.navigate("login")}
          >
            {userData?.name || "Student"}
          </Text>
        </View>
        {notifications.length > 0 ? (
          <MaterialIcons
            name="notifications-active"
            size={29}
            color="black"
            style={{ marginLeft: "auto" }}
          />
        ) : (
          <Ionicons
            name="notifications"
            size={28}
            color="black"
            style={{ marginLeft: "auto" }}
          />
        )}

        <Ionicons
          name="person"
          size={28}
          color="black"
          style={{ marginLeft: "auto", marginRight: 3 }}
          onPress={() => navigation.navigate("profile")}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingTop: 0,
    paddingBottom: 0,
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

  itemWrapper: {
    marginLeft: 15,
  },
});
