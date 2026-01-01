import React, { useState, useContext } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Image,
  ScrollView,
  Alert,
  Platform,
  StyleSheet,
  KeyboardAvoidingView,
} from "react-native";
import AuthContext from "../context/AuthContext";
import axios from "axios";
import { useNavigation } from "@react-navigation/native";

// === ألوان الشعار ===
const PRIMARY_BLUE = "#2563EB";
const SECONDARY_ORANGE = "#F5A31E";
const TEXT_DARK = "#1B3A5A";
const BG_LIGHT = "#F4F7F9";
const INPUT_BORDER = "#D9E3F0";

const CreateParentProfileScreen = () => {
  const navigation = useNavigation();
  const { authTokens } = useContext(AuthContext);

  const [phone, setPhone] = useState("");
  const [student_id, setStudentId] = useState("");

  const [focusedInput, setFocusedInput] = useState(null); // ✅ إضافة state مفقودة

  const handleSubmit = async () => {
    console.log(authTokens);
    if (!phone || !student_id) {
      Alert.alert("تنبيه", "يرجى ملء رقم الهاتف ومعرف الطالب.");
      return;
    }

    try {
      const response = await axios.post(
        "http://192.168.1.127:8000/api/create-profile/",
        {
          phone: phone,
          student_slug: student_id,
        },
        {
          headers: {
            Authorization: `Bearer ${authTokens?.access_token}`,
            "Content-Type": "application/json",
          },
        }
      );

      if (response.status === 201 || response.status === 200) {
        Alert.alert("نجاح", "تم إنشاء البروفايل بنجاح!");
        navigation.navigate("login");
      } else {
        Alert.alert("خطأ", "حدث خطأ أثناء إنشاء البروفايل.");
      }
    } catch (error) {
      console.error(error.response?.data || error);
      Alert.alert(
        "خطأ",
        `تعذر الاتصال بالخادم. ${error.response?.data?.detail || ""}`
      );
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 20}
    >
      <ScrollView
        contentContainerStyle={styles.contentContainer}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.header}>
          <View style={styles.logoContainer}>
            <Image source={require("../assets/logo.png")} style={styles.logo} />
          </View>
        </View>

        <TextInput
          placeholder="* رقم الهاتف"
          value={phone}
          onChangeText={setPhone}
          keyboardType="phone-pad"
          style={[
            styles.input,
            focusedInput === "phone" && styles.inputFocused,
          ]}
          placeholderTextColor="#6B7280"
          onFocus={() => setFocusedInput("phone")}
          onBlur={() => setFocusedInput(null)}
        />

        <TextInput
          placeholder="* معرف الطالب"
          value={student_id}
          onChangeText={setStudentId}
          keyboardType="numeric"
          style={[
            styles.input,
            focusedInput === "student_id" && styles.inputFocused,
          ]}
          placeholderTextColor="#6B7280"
          onFocus={() => setFocusedInput("student_id")}
          onBlur={() => setFocusedInput(null)}
        />

        <Text style={styles.requiredFieldsText}>(*) الحقول مطلوبة</Text>

        <TouchableOpacity onPress={handleSubmit} style={styles.submitButton}>
          <Text style={styles.submitButtonText}>حفظ البروفايل</Text>
        </TouchableOpacity>
        <View style={{ height: 40 }} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

// ... (ملف الـ StyleSheet يبقى كما هو باستثناء 'container' و 'contentContainer')
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: BG_LIGHT, // خلفية ناعمة
  },
  contentContainer: {
    padding: 25,
    paddingBottom: 40,
  },
  header: {
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 35,
    marginTop: 40,
  },

  logo: {
    width: 180,
    height: 70,
    resizeMode: "contain",
  },

  logoContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: "rgba(37, 99, 235, 0.08)", // خلفية ناعمة حول الشعار
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 10,
    shadowColor: PRIMARY_BLUE,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
    elevation: 8,
  },

  title: {
    fontSize: 24,
    fontWeight: "700",
    textAlign: "center",
    color: TEXT_DARK,
  },
  photoWrapper: {
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 30,
  },
  photo: {
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 4,
    borderColor: PRIMARY_BLUE,
  },
  photoPlaceholder: {
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 2,
    borderColor: SECONDARY_ORANGE,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
  },
  photoPlaceholderText: {
    color: TEXT_DARK,
    fontWeight: "600",
    marginTop: 5,
    fontSize: 12,
  },
  editIcon: {
    position: "absolute",
    bottom: 5,
    right: 120,
    backgroundColor: SECONDARY_ORANGE,
    borderRadius: 15,
    padding: 6,
    borderWidth: 2,
    borderColor: "#fff",
  },
  input: {
    borderWidth: 1,
    borderColor: INPUT_BORDER,
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    padding: 16,
    marginBottom: 15,
    textAlign: "right",
    color: TEXT_DARK,
    fontSize: 16,
  },
  inputFocused: {
    borderColor: PRIMARY_BLUE,
    borderWidth: 2,
    shadowColor: PRIMARY_BLUE,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 5,
  },
  pickerWrapper: {
    borderWidth: 1,
    borderColor: INPUT_BORDER,
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    marginBottom: 20,
    overflow: "hidden",
  },
  submitButton: {
    backgroundColor: PRIMARY_BLUE,
    borderRadius: 12,
    paddingVertical: 16,
    marginTop: 20,
    shadowColor: PRIMARY_BLUE,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 10,
  },
  submitButtonText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "800",
    textAlign: "center",
  },
  requiredFieldsText: {
    textAlign: "right",
    color: TEXT_DARK,
    fontSize: 12,
    marginBottom: 10,
    opacity: 0.7,
  },
});

export default CreateParentProfileScreen;
