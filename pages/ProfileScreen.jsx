import React, { useState, useEffect, useContext } from "react";
import {
  View,
  Text,
  Image,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  ScrollView,
  Modal,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator, // أضفنا مؤشر تحميل
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import PagerView from "react-native-pager-view";

import {
  Ionicons,
  MaterialCommunityIcons,
  FontAwesome5,
} from "@expo/vector-icons";
import axios from "axios";
import AuthContext from "../context/AuthContext";
import { useNavigation } from "@react-navigation/native";
import MyLessons from "../components/MyLessons";
const { width, height } = Dimensions.get("window");

const COLORS = {
  primary: "#102A43",
  secondary: "#219BE0",
  accent: "#FDB927",
  background: "#F8F9FA",
  white: "#FFFFFF",
  textMuted: "#64748B",
  danger: "#EF4444",
};

export default function ProfileScreen() {
  const [isModalVisible, setModalVisible] = useState(false);
  const [userData, setUserData] = useState(null);
  const [userProfile, setUserProfile] = useState(null);
  const [loading, setLoading] = useState(true); // حالة التحميل
  const [code, setCode] = useState("");
  const { authTokens } = useContext(AuthContext);
  const navigation = useNavigation();
  const [redeemLoading, setRedeemLoading] = useState(false);

  useEffect(() => {
    async function fetchUserData() {
      try {
        const response = await axios.get(
          "http://192.168.1.127:8000/api/all-users",
          {
            headers: {
              Authorization: `Bearer ${authTokens?.access_token}`,
            },
          }
        );

        // بناءً على الـ Log الخاص بك:
        // response.data.user يحتوي على الاسم والإيميل
        // response.data.user_profile يحتوي على الرصيد والصورة
        setUserData(response.data.user);
        setUserProfile(response.data.user_profile);
      } catch (error) {
        console.error(error);
        if (error.response?.status === 401) {
          navigation.navigate("login");
        }
      } finally {
        setLoading(false);
      }
    }
    fetchUserData();
  }, []);

  const handleTopUp = () => {
    if (!code || redeemLoading) return;
    redeemCode();
  };

  async function redeemCode() {
    try {
      setRedeemLoading(true);

      const response = await axios.post(
        "http://192.168.1.127:8000/api/redeem-code",
        { code_text: code },
        {
          headers: {
            Authorization: `Bearer ${authTokens?.access_token}`,
          },
        }
      );
      const newBalance = response.data.wallet_balance;

      setUserProfile((prev) => ({
        ...prev,
        wallet_balance: newBalance,
      }));
      alert("تم شحن الرصيد بنجاح");
      setModalVisible(false);
      setCode("");
      // يفضل إعادة استدعاء fetchUserData هنا لتحديث الرصيد فوراً
    } catch (error) {
      console.error(error);
      alert("فشل في عملية الشحن");
    } finally {
      setRedeemLoading(false);
    }
  }

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* --- 1. القسم العلوي --- */}
      <View style={styles.topSection}>
        <LinearGradient
          colors={[COLORS.primary, COLORS.secondary]}
          style={styles.headerGradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          <View style={styles.topBar}>
            <TouchableOpacity>
              <Ionicons
                name="settings-outline"
                size={24}
                color={COLORS.white}
              />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>حسابي</Text>
            <TouchableOpacity>
              <Ionicons name="log-out-outline" size={24} color={COLORS.white} />
            </TouchableOpacity>
          </View>

          <View style={styles.profileInfo}>
            <View style={styles.imageWrapper}>
              <Image
                source={{
                  uri:
                    userProfile?.profile_picture_url ||
                    "https://via.placeholder.com/150",
                }}
                style={styles.profileImage}
              />
              <View style={styles.activeStatus} />
            </View>
            {/* التعديل هنا: الوصول المباشر لـ userData.name */}
            <Text style={styles.userName}>{userData?.name}</Text>
            <Text style={styles.userEmail}>{userData?.email}</Text>
          </View>
        </LinearGradient>

        {/* كارت البيانات العائم */}
        <View style={styles.statsCard}>
          {/* الرصيد */}
          <View style={styles.statItem}>
            <FontAwesome5 name="wallet" size={18} color={COLORS.accent} />
            <Text style={styles.statValue}>
              {userProfile?.wallet_balance || "0.00"} ج.م
            </Text>
            <TouchableOpacity
              style={styles.topUpButton}
              onPress={() => setModalVisible(true)}
            >
              <Text style={styles.topUpText}>شحن رصيد</Text>
            </TouchableOpacity>
          </View>

          {/* المستوى */}
          <View style={[styles.statItem, styles.borderLateral]}>
            <MaterialCommunityIcons
              name="medal"
              size={20}
              color={COLORS.secondary}
            />
            <Text style={styles.statValue}>مستوى {userProfile?.level_id}</Text>
            <Text style={styles.statLabel}>المرحلة </Text>
          </View>

          {/* الموقع */}
          <View style={styles.statItem}>
            <Ionicons name="location" size={20} color={COLORS.danger} />
            <Text style={styles.statValue}>{userProfile?.city}</Text>
            <Text style={styles.statLabel}>الموقع</Text>
          </View>
        </View>
      </View>

      {/* --- 2. القسم السفلي --- */}
      <View style={styles.bottomSection}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>مشترياتي الأخيرة</Text>
          <MaterialCommunityIcons
            name="history"
            size={22}
            color={COLORS.primary}
          />
        </View>
        <ScrollView contentContainerStyle={styles.scrollArea}>
          <View style={styles.placeholderContainer}>
            <PagerView
              style={{ height: "100%", width: "100%" }}
              initialPage={0}
            >
              <View key="1" style={styles.page}>
                <MyLessons />
              </View>
              <View key="2" style={styles.page}>
                <Ionicons name="receipt-outline" size={60} color="#CBD5E1" />
                <Ionicons name="receipt-outline" size={60} color="#CBD5E1" />
              </View>
              <View key="3" style={styles.page}>
                <Ionicons name="receipt-outline" size={60} color="#CBD5E1" />
              </View>
            </PagerView>
          </View>
        </ScrollView>
      </View>

      {/* --- 3. Modal شحن الرصيد --- */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={isModalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          style={styles.modalOverlay}
        >
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>شحن المحفظة</Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <Ionicons
                  name="close-circle"
                  size={28}
                  color={COLORS.textMuted}
                />
              </TouchableOpacity>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>أدخل كود الشحن</Text>
              <View style={styles.inputWrapper}>
                <FontAwesome5
                  name="ticket-alt"
                  size={18}
                  color={COLORS.secondary}
                />
                <TextInput
                  style={styles.textInput}
                  placeholder="أدخل الكود هنا"
                  value={code}
                  onChangeText={setCode}
                  autoCapitalize="characters"
                />
              </View>
            </View>

            <TouchableOpacity
              style={[
                styles.confirmButton,
                redeemLoading && { opacity: 0.6 }, // شكل Disabled
              ]}
              onPress={handleTopUp}
              disabled={redeemLoading}
            >
              <LinearGradient
                colors={[COLORS.secondary, COLORS.primary]}
                style={styles.confirmGradient}
              >
                {redeemLoading ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text style={styles.confirmText}>تأكيد الكود</Text>
                )}
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },

  // العلوي
  topSection: { height: height * 0.45, position: "relative" },
  headerGradient: {
    height: "85%",
    borderBottomLeftRadius: 40,
    borderBottomRightRadius: 40,
    paddingTop: 50,
    alignItems: "center",
  },
  topBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    width: "90%",
    alignItems: "center",
  },
  headerTitle: { color: COLORS.white, fontSize: 18, fontWeight: "800" },
  profileInfo: { alignItems: "center", marginTop: 15 },
  imageWrapper: { position: "relative" },
  profileImage: {
    width: 90,
    height: 90,
    borderRadius: 45,
    borderWidth: 3,
    borderColor: "rgba(255,255,255,0.4)",
  },
  activeStatus: {
    position: "absolute",
    bottom: 5,
    right: 5,
    width: 15,
    height: 15,
    borderRadius: 7.5,
    backgroundColor: "#4ADE80",
    borderWidth: 2,
    borderColor: COLORS.white,
  },
  userName: {
    color: COLORS.white,
    fontSize: 20,
    fontWeight: "900",
    marginTop: 8,
  },
  userEmail: { color: "rgba(255,255,255,0.7)", fontSize: 13 },

  // الكارت العائم
  statsCard: {
    position: "absolute",
    bottom: 5,
    flexDirection: "row-reverse",
    backgroundColor: COLORS.white,
    width: "90%",
    alignSelf: "center",
    borderRadius: 25,
    paddingVertical: 15,
    elevation: 12,
    shadowColor: "#000",
    shadowOpacity: 0.15,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 6 },
  },
  statItem: { flex: 1, alignItems: "center", justifyContent: "center" },
  borderLateral: {
    borderLeftWidth: 1,
    borderRightWidth: 1,
    borderColor: "#F1F5F9",
  },
  statValue: {
    fontSize: 14,
    fontWeight: "800",
    color: COLORS.primary,
    marginTop: 4,
  },
  statLabel: { fontSize: 11, color: COLORS.textMuted },
  topUpButton: {
    backgroundColor: COLORS.accent,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    marginTop: 5,
  },
  topUpText: { fontSize: 10, fontWeight: "800", color: COLORS.primary },

  // السفلي
  bottomSection: { flex: 1, paddingHorizontal: 20, marginTop: 20 },
  sectionHeader: {
    flexDirection: "row-reverse",
    justifyContent: "space-between",
    alignItems: "center",
    paddingBottom: 10,
  },
  sectionTitle: { fontSize: 18, fontWeight: "800", color: COLORS.primary },
  scrollArea: { flexGrow: 1, justifyContent: "center" },
  placeholderContainer: { alignItems: "center" },
  placeholderText: {
    color: COLORS.textMuted,
    marginTop: 10,
    fontWeight: "600",
  },

  // الـ Modal
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.6)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalContent: {
    width: "85%",
    backgroundColor: COLORS.white,
    borderRadius: 30,
    padding: 25,
  },
  modalHeader: {
    flexDirection: "row-reverse",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  modalTitle: { fontSize: 20, fontWeight: "900", color: COLORS.primary },
  inputGroup: { marginBottom: 25 },
  inputLabel: {
    textAlign: "right",
    marginBottom: 10,
    color: COLORS.primary,
    fontWeight: "700",
  },
  inputWrapper: {
    flexDirection: "row-reverse",
    alignItems: "center",
    backgroundColor: "#F1F5F9",
    borderRadius: 15,
    paddingHorizontal: 15,
    height: 55,
  },
  textInput: {
    flex: 1,
    textAlign: "right",
    fontSize: 16,
    color: COLORS.primary,
    paddingRight: 10,
  },
  confirmButton: { height: 55, borderRadius: 15, overflow: "hidden" },
  confirmGradient: { flex: 1, justifyContent: "center", alignItems: "center" },
  confirmText: { color: COLORS.white, fontSize: 16, fontWeight: "800" },
});
