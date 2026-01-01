import React, { useState, useContext, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Image,
  StyleSheet,
  Switch,
  ScrollView,
  StatusBar,
} from "react-native";

import { useNavigation } from "@react-navigation/native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import AuthContext from "../context/AuthContext";
export default function SignUpScreen() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    phone: "",
    address: "",
    // role: "",
  });
  const [secure, setSecure] = useState(true);
  const [isParent, setIsParent] = useState();
  const navigation = useNavigation();
  const { signupUser } = useContext(AuthContext);
  const [role, setRole] = useState();
  useEffect(() => {
    if (isParent === true) {
      setRole("parent");
    } else {
      setRole("student");
    }
  }, [isParent]);

  useEffect(() => {
    console.log("role updated:", role);
  }, [role]);

  const handleSubmit = async () => {
    // e.preventDefault();
    //console.log("Signup form submitted with:", form);
    // setLoading(true);

    //setAlert({ type: "", message: "" });

    signupUser(form.name, form.email, form.password, form.phone, role)
      .then(() => {
        setAlert({ type: "success", message: "تم تسجيل الدخول بنجاح ✅" });
      })
      .catch((err) => {
        setAlert({
          type: "error",
          message: err || "اسم المستخدم أو كلمة المرور غير صحيحة",
        });
      })
      .finally(() => setLoading(false));
  };

  const handleChange = (key, value) => {
    setForm({ ...form, [key]: value });
  };

  return (
    <LinearGradient colors={["#F9FAFB", "#E8F0FA"]} style={styles.container}>
      <StatusBar barStyle="dark-content" />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Logo */}
        <View style={styles.logoContainer}>
          <Image
            source={require("../assets/logo.png")} // ضع شعارك هنا
            style={styles.logo}
            resizeMode="contain"
          />
          <Text style={styles.title}>Create Your Account</Text>
          <Text style={styles.subtitle}>Join Apex Learning Today</Text>
        </View>

        {/* Form */}
        <View style={styles.form}>
          <Text style={styles.label}>Full Name</Text>
          <TextInput
            style={styles.input}
            placeholder="Enter your name"
            placeholderTextColor="#A0AEC0"
            value={form.name}
            onChangeText={(v) => handleChange("name", v)}
          />

          <Text style={styles.label}>Email</Text>
          <TextInput
            style={styles.input}
            placeholder="Enter your email"
            placeholderTextColor="#A0AEC0"
            keyboardType="email-address"
            value={form.email}
            onChangeText={(v) => handleChange("email", v)}
          />

          <Text style={styles.label}>Password</Text>
          <View style={styles.passwordContainer}>
            <TextInput
              style={[styles.input, { flex: 1 }]}
              placeholder="Enter your password"
              placeholderTextColor="#A0AEC0"
              secureTextEntry={secure}
              value={form.password}
              onChangeText={(v) => handleChange("password", v)}
            />
            <TouchableOpacity onPress={() => setSecure(!secure)}>
              <Ionicons
                name={secure ? "eye-off" : "eye"}
                size={22}
                color="#4A5568"
              />
            </TouchableOpacity>
          </View>

          <Text style={styles.label}>Phone</Text>
          <TextInput
            style={styles.input}
            placeholder="Enter your phone number"
            placeholderTextColor="#A0AEC0"
            keyboardType="phone-pad"
            value={form.phone}
            onChangeText={(v) => handleChange("phone", v)}
          />

          {/* Switch */}
          <View style={styles.switchContainer}>
            <Text style={styles.switchLabel}>Are you a Parent?</Text>
            <Switch
              value={isParent}
              onValueChange={setIsParent}
              trackColor={{ false: "#CBD5E1", true: "#00A1FF" }}
              thumbColor={isParent ? "#0078D7" : "#f4f3f4"}
            />
          </View>

          {/* Button */}
          <TouchableOpacity style={styles.button} onPress={handleSubmit}>
            <LinearGradient
              colors={["#0078D7", "#00A1FF"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.gradientBtn}
            >
              <Text style={styles.buttonText}>Create Account</Text>
            </LinearGradient>
          </TouchableOpacity>

          {/* Footer */}
          <View style={styles.footer}>
            <Text style={styles.footerText}>Already have an account?</Text>
            <TouchableOpacity onPress={() => navigation.navigate("login")}>
              <Text style={styles.link}> Login</Text>
            </TouchableOpacity>
          </View>
        </View>
        <View style={{ height: 40 }} />
      </ScrollView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: "center",
    paddingVertical: 40,
  },
  logoContainer: {
    alignItems: "center",
    marginBottom: 20,
  },
  logo: {
    width: 110,
    height: 110,
  },
  title: {
    fontSize: 26,
    fontWeight: "700",
    color: "#1E293B",
    marginTop: 10,
  },
  subtitle: {
    color: "#64748B",
    fontSize: 15,
    marginTop: 4,
  },
  form: {
    marginHorizontal: 25,
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 20,
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 5,
  },
  label: {
    color: "#1E293B",
    fontSize: 14,
    marginBottom: 5,
    marginTop: 10,
  },
  input: {
    backgroundColor: "#F1F5F9",
    borderRadius: 10,
    padding: 12,
    fontSize: 15,
    color: "#1E293B",
  },
  passwordContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F1F5F9",
    borderRadius: 10,
    paddingHorizontal: 12,
  },
  switchContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 20,
  },
  switchLabel: {
    fontSize: 15,
    color: "#1E293B",
    fontWeight: "500",
  },
  button: {
    marginTop: 25,
  },
  gradientBtn: {
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
  },
  buttonText: {
    color: "#FFF",
    fontSize: 17,
    fontWeight: "600",
  },
  footer: {
    flexDirection: "row",
    justifyContent: "center",
    marginTop: 20,
  },
  footerText: {
    color: "#475569",
  },
  link: {
    color: "#0078D7",
    fontWeight: "600",
  },
});
