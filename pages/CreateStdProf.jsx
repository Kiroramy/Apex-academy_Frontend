import React, { useState, useContext, useEffect } from "react";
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
  // استيراد المكون الضروري
  KeyboardAvoidingView,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import { Picker } from "@react-native-picker/picker";
import AuthContext from "../context/AuthContext";
import axios from "axios";
import { MaterialIcons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";

// === ألوان الشعار المعتمدة ===
const PRIMARY_BLUE = "#2563EB";
const SECONDARY_ORANGE = "#F5A31E";
const TEXT_DARK = "#1B3A5A";
const BG_LIGHT = "#F4F7F9";
const INPUT_BORDER = "#D9E3F0";

const CreateStdProfileScreen = () => {
  // ... (باقي حالات useState و useEffect تبقى كما هي)
  const { authTokens } = useContext(AuthContext);
  const [profilePicture, setProfilePicture] = useState(null);
  const [dateOfBirth, setDateOfBirth] = useState("");
  const [gender, setGender] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [phone, setPhone] = useState("");
  const [parentPhone, setParentPhone] = useState("");
  const [levelId, setLevelId] = useState("");
  const [levels, setLevels] = useState([]);
  const [focusedInput, setFocusedInput] = useState(null);
  const navigation = useNavigation();

  useEffect(() => {
    console.log("Auth Tokens:", authTokens.access_token);
  }, [authTokens]);
  useEffect(() => {
    async function fetchLevels() {
      try {
        const response = await axios.get(
          "http://192.168.1.127:8000/api/all-levels"
        );
        setLevels(response.data.levels);
        console.log("Levels fetched successfully:", response.data.levels);
      } catch (error) {
        console.error("Error fetching levels:", error);
      }
    }
    fetchLevels();
  }, []);

  const handleChoosePhoto = async () => {
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.7,
    });

    if (!result.canceled) {
      setProfilePicture(result.assets[0].uri);
    }
  };

  // ... (دالة handleSubmit تبقى كما هي)
  const handleSubmit = async () => {
    if (!dateOfBirth || !gender || !phone || !levelId) {
      Alert.alert("تنبيه", "يرجى ملء جميع الحقول المطلوبة");
      return;
    }

    const formData = new FormData();

    if (profilePicture) {
      const uriParts = profilePicture.split(".");
      const fileType = uriParts[uriParts.length - 1];
      const fileName = `profile.${fileType}`;

      formData.append("profile_picture", {
        uri:
          Platform.OS === "android"
            ? profilePicture
            : profilePicture.replace("file://", ""),
        name: fileName,
        type: `image/${fileType}`,
      });
    }

    formData.append("date_of_birth", dateOfBirth);
    formData.append("gender", gender);
    formData.append("address", address);
    formData.append("city", city);
    formData.append("phone", phone);
    formData.append("parent_phone", parentPhone);
    formData.append("level_id", levelId);

    try {
      const response = await axios.post(
        "http://192.168.1.127:8000/api/create-profile",
        formData,
        {
          headers: {
            Authorization: `Bearer ${authTokens?.access_token}`,
            "Content-Type": "multipart/form-data",
          },
          timeout: 30000,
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
      const errorMessage = error.response?.data
        ? JSON.stringify(error.response.data, null, 2)
        : "تعذر الاتصال بالخادم.";

      Alert.alert("خطأ في الخادم", errorMessage);
    }
  };

  return (
    // 1. استخدام KeyboardAvoidingView لحل مشكلة الكيبورد
    <KeyboardAvoidingView
      style={styles.container}
      // اختيار السلوك بناءً على نظام التشغيل
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 20} // ضبط الإزاحة
    >
      {/* 2. وضع ScrollView داخلها لضمان التمرير */}
      <ScrollView
        contentContainerStyle={styles.contentContainer}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false} // إخفاء مؤشر التمرير لإضافة مظهر أنظف
      >
        <View style={styles.header}>
          <Image source={{ uri: "logo.jpg" }} style={styles.logo} />
          <Text style={styles.title}>{authTokens.access_token}</Text>
        </View>
        <TouchableOpacity
          onPress={handleChoosePhoto}
          style={styles.photoWrapper}
        >
          {profilePicture ? (
            <Image source={{ uri: profilePicture }} style={styles.photo} />
          ) : (
            <View style={styles.photoPlaceholder}>
              <MaterialIcons name="camera-alt" size={40} color={TEXT_DARK} />
              <Text style={styles.photoPlaceholderText}>اختر صورة</Text>
            </View>
          )}
          <View style={styles.editIcon}>
            <MaterialIcons name="edit" size={18} color="#fff" />
          </View>
        </TouchableOpacity>
        {/* حقول الإدخال تبقى كما هي */}
        <TextInput
          placeholder="تاريخ الميلاد (YYYY-MM-DD)"
          value={dateOfBirth}
          onChangeText={setDateOfBirth}
          style={[styles.input, focusedInput === "dob" && styles.inputFocused]}
          placeholderTextColor="#6B7280"
          onFocus={() => setFocusedInput("dob")}
          onBlur={() => setFocusedInput(null)}
        />
        <View
          style={[
            styles.pickerWrapper,
            focusedInput === "gender" && styles.inputFocused,
          ]}
        >
          <Picker
            selectedValue={gender}
            onValueChange={setGender}
            onFocus={() => setFocusedInput("gender")}
            onBlur={() => setFocusedInput(null)}
          >
            <Picker.Item
              label="* اختر الجنس"
              value=""
              style={{ color: "#9CA3AF" }}
            />
            <Picker.Item label="ذكر" value="male" />
            <Picker.Item label="أنثى" value="female" />
          </Picker>
        </View>
        <TextInput
          placeholder="العنوان"
          value={address}
          onChangeText={setAddress}
          style={[
            styles.input,
            focusedInput === "address" && styles.inputFocused,
          ]}
          placeholderTextColor="#6B7280"
          onFocus={() => setFocusedInput("address")}
          onBlur={() => setFocusedInput(null)}
        />
        <TextInput
          placeholder="المدينة"
          value={city}
          onChangeText={setCity}
          style={[styles.input, focusedInput === "city" && styles.inputFocused]}
          placeholderTextColor="#6B7280"
          onFocus={() => setFocusedInput("city")}
          onBlur={() => setFocusedInput(null)}
        />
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
          placeholder="رقم ولي الأمر"
          value={parentPhone}
          onChangeText={setParentPhone}
          keyboardType="phone-pad"
          style={[
            styles.input,
            focusedInput === "parentPhone" && styles.inputFocused,
          ]}
          placeholderTextColor="#6B7280"
          onFocus={() => setFocusedInput("parentPhone")}
          onBlur={() => setFocusedInput(null)}
        />
        // ... (داخل دالة render)
        <View
          style={[
            styles.pickerWrapper,
            focusedInput === "level" && styles.inputFocused,
          ]}
        >
          <Picker
            selectedValue={levelId}
            onValueChange={setLevelId}
            onFocus={() => setFocusedInput("level")}
            onBlur={() => setFocusedInput(null)}
          >
            <Picker.Item
              label="* اختر المستوى الدراسي"
              value=""
              style={{ color: "#9CA3AF" }}
            />

            {/* التحقق قبل استخدام map */}
            {levels &&
              levels.length > 0 &&
              levels.map((level) => (
                <Picker.Item
                  key={level.id}
                  label={level.name}
                  value={level.id}
                />
              ))}
          </Picker>
        </View>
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
    marginBottom: 25,
  },
  logo: {
    width: 150,
    height: 50,
    resizeMode: "contain",
    marginBottom: 10,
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

export default CreateStdProfileScreen;
