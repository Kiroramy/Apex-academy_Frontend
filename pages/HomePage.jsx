import React, { useContext, useState, useEffect } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Image,
  StyleSheet,
  Dimensions,
  Platform,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import AuthContext from "../context/AuthContext";
import axios from "axios";
import { useNavigation } from "@react-navigation/native";
import Header from "../components/Header";
import { Ionicons } from "@expo/vector-icons"; // تأكد من تثبيت expo/vector-icons
import { MaterialCommunityIcons, FontAwesome5 } from "@expo/vector-icons"; // لتوفير أيقونات جذابة

// --- تعريف الألوان لسهولة التعديل لتناسب الشعار ---
const COLORS = {
  primary: "#0078D7", // الأزرق الأساسي
  secondary: "#F4A300", // الذهبي/البرتقالي
  backgroundLight: "#F8F9FA",
  backgroundDark: "#E9ECEF",
  textDark: "#1A202C",
  textGray: "#718096",
  white: "#FFFFFF",
  cardShadow: "#000000",
  shadowColor: "#000",
  background: "#F0F4F8", // خلفية فاتحة
  cardBackground: "#FFFFFF",
};

const { width } = Dimensions.get("window");

export default function HomeScreen() {
  // بيانات الـ State
  const [userData, setUserData] = useState(null);
  const [userProfile, setUserProfile] = useState(null);
  const { authTokens } = useContext(AuthContext);

  // إصلاح تكرار تعريف lessons وحالة البيانات
  const [subjects, setSubjects] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [lessons, setLessons] = useState([]);

  const navigation = useNavigation();

  // بيانات الباقات (ثابتة كما في الكود الأصلي)
  const packages = [
    {
      id: 1,
      name: "Math Mastery",
      price: "$29",
      color: ["#4c669f", "#3b5998"],
    },
    {
      id: 2,
      name: "Science Starter",
      price: "$19",
      color: ["#11998e", "#38ef7d"],
    },
    {
      id: 3,
      name: "All Access VIP",
      price: "$49",
      color: ["#f12711", "#f5af19"],
    },
  ];

  // التحقق من التوكن
  useEffect(() => {
    if (!authTokens) {
      navigation.navigate("login");
    }
  }, []);

  // جلب البيانات العامة
  useEffect(() => {
    async function fetchPageData() {
      try {
        const [resSubjects, resTeachers, resLessons] = await Promise.all([
          axios.get("http://192.168.1.127:8000/api/all-subjects"),
          axios.get("http://192.168.1.127:8000/api/all-teachers"),
          axios.get("http://192.168.1.127:8000/api/all-lessons"),
        ]);

        // دالة مساعدة للتعامل مع البيانات سواء كانت مصفوفة أو كائن
        const normalizeData = (data, key) => {
          if (Array.isArray(data[key])) return data[key];
          if (data[key]) return [data[key]];
          return [];
        };

        setSubjects(normalizeData(resSubjects.data, "subjects"));
        setTeachers(normalizeData(resTeachers.data, "teachers"));
        setLessons(normalizeData(resLessons.data, "lessons"));
      } catch (error) {
        console.log("Error fetching page data:", error);
      }
    }
    fetchPageData();
  }, []);

  // جلب بيانات المستخدم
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
        setUserData(response.data.user);
        setUserProfile(response.data.user_profile);
      } catch (error) {
        if (error.response && error.response.status === 401) {
          navigation.navigate("login");
        }
      }
    }
    fetchUserData();
  }, []);

  return (
    <View style={styles.container}>
      {/* خلفية متدرجة لكامل الشاشة */}
      <LinearGradient
        colors={[COLORS.backgroundLight, "#DDEBF7"]}
        style={StyleSheet.absoluteFillObject}
      />

      <Header />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 50, paddingTop: 10 }}
      >
        {/* --- Section: Subjects (تصميم أيقونات نظيف) --- */}
        <Section
          title="Explore Subjects"
          onViewAll={() => navigation.navigate("allSubjects")}
        >
          {subjects.map((item) => (
            <TouchableOpacity
              key={item.id}
              style={styles.subjectCard}
              activeOpacity={0.8}
            >
              <View style={styles.subjectIconContainer}>
                <Image
                  source={{ uri: item.subject_img_url }}
                  style={styles.subjectImage}
                  resizeMode="contain"
                />
              </View>
              <Text style={styles.subjectText} numberOfLines={1}>
                {item.name}
              </Text>
            </TouchableOpacity>
          ))}
        </Section>

        {/* --- Section: Teachers (تصميم بطاقات عريض) --- */}
        <Section
          title="Top Teachers"
          onViewAll={() => navigation.navigate("allteachers")}
        >
          {teachers.map((item) => (
            <TouchableOpacity
              key={item.id}
              style={styles.teacherCard}
              activeOpacity={0.9}
            >
              <Image
                source={{
                  uri:
                    item?.profile_picture_url ||
                    "https://via.placeholder.com/100",
                }}
                style={styles.teacherImage}
              />
              <View style={styles.teacherInfo}>
                <Text style={styles.teacherName} numberOfLines={1}>
                  {item?.user?.name ?? "Teacher"}
                </Text>
                <Text style={styles.teacherSub}>
                  {item?.subject?.name ?? "General"}
                </Text>
                <View style={styles.ratingContainer}>
                  <Ionicons name="star" size={12} color="#F4A300" />
                  <Text style={styles.ratingText}>4.8</Text>
                </View>
              </View>
              <View style={styles.arrowBtn}>
                <Ionicons
                  name="chevron-forward"
                  size={20}
                  color={COLORS.primary}
                />
              </View>
            </TouchableOpacity>
          ))}
        </Section>

        {/* --- Section: Lessons (تصميم بوسترات جذابة) --- */}
        {/* --- Section: Lessons (تم إضافة السعر والمستوى) --- */}
        <Section
          title="Popular Lessons"
          onViewAll={() => navigation.navigate("alllessons")}
        >
          {lessons.map((item) => (
            <TouchableOpacity
              key={item.id}
              style={styles.lessonCard}
              activeOpacity={0.9}
              onPress={() =>
                navigation.navigate("lessonDetails", { lessonId: item.id })
              }
            >
              {/* صورة الدرس مع المدة */}
              <View style={styles.lessonImageContainer}>
                <Image
                  source={{ uri: item.lesson_img_url }}
                  style={styles.lessonImage}
                />
                <View style={styles.durationBadge}>
                  <Ionicons
                    name="time-outline"
                    size={10}
                    color="#FFF"
                    style={{ marginRight: 2 }}
                  />
                  <Text style={styles.durationText}>{item.duration} min</Text>
                </View>
              </View>

              <View style={styles.lessonContent}>
                {/* اسم المدرس */}
                <Text style={styles.lessonCategory}>
                  {item.teacher?.user?.name}
                </Text>

                {/* عنوان الدرس */}
                <Text style={styles.lessonTitle} numberOfLines={2}>
                  {item.title}
                </Text>

                {/* --- الجديد: صف يحتوي على المستوى والسعر --- */}
                <View style={styles.metaRow}>
                  {/* المستوى (Badge) */}
                  <View style={styles.infoPill}>
                    <MaterialCommunityIcons
                      name="trophy-outline"
                      size={18}
                      color={COLORS.primary}
                    />
                    <Text style={styles.infoText}>{item.level.name}</Text>
                  </View>
                  {/* السعر */}
                  <View style={styles.infoPill}>
                    <FontAwesome5
                      name="tags"
                      size={16}
                      color={COLORS.primary}
                    />
                    <Text style={styles.infoText}>{item.price} ج.م</Text>
                  </View>
                </View>

                {/* زر التشغيل والوصف المختصر */}
                <View style={styles.separator} />
                <View style={styles.lessonFooter}>
                  <Text style={styles.lessonDesc} numberOfLines={1}>
                    {item.description || "Watch now to learn more..."}
                  </Text>
                  <Ionicons
                    name="play-circle"
                    size={26}
                    color={COLORS.primary}
                  />
                </View>
              </View>
            </TouchableOpacity>
          ))}
        </Section>
        {/* --- Section: Packages (تصميم ملون ومميز) --- */}
        <Section
          title="Premium Packages"
          onViewAll={() => navigation.navigate("Packages")}
        >
          {packages.map((item) => (
            <TouchableOpacity key={item.id} activeOpacity={0.9}>
              <LinearGradient
                // نستخدم ألوان عشوائية أو ثابتة لتمييز الباقات
                colors={item.color || [COLORS.primary, "#0056b3"]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.packageCard}
              >
                <View style={styles.packageIconBg}>
                  <Ionicons
                    name="gift-outline"
                    size={20}
                    color={COLORS.white}
                  />
                </View>
                <Text style={styles.packageName}>{item.name}</Text>
                <Text style={styles.packagePrice}>{item.price}</Text>
                <Text style={styles.packageSub}>/ Monthly</Text>
              </LinearGradient>
            </TouchableOpacity>
          ))}
        </Section>
      </ScrollView>
    </View>
  );
}

/* ---------- Reusable Section Component ---------- */
const Section = ({ title, children, onViewAll }) => (
  <View style={styles.sectionContainer}>
    <View style={styles.sectionHeader}>
      <Text style={styles.sectionTitle}>{title}</Text>
      <TouchableOpacity onPress={onViewAll} style={styles.viewAllBtn}>
        <Text style={styles.viewAllText}>See All</Text>
        <Ionicons name="arrow-forward" size={14} color={COLORS.primary} />
      </TouchableOpacity>
    </View>
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 10 }}
    >
      {children}
    </ScrollView>
  </View>
);

/* ---------- Styles (Modern & Clean) ---------- */
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.backgroundLight,
  },

  // Section Headers
  sectionContainer: {
    marginBottom: 25,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    marginBottom: 15,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "800",
    color: COLORS.textDark,
    letterSpacing: 0.5,
  },
  viewAllBtn: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#EBF5FF",
    paddingVertical: 5,
    paddingHorizontal: 10,
    borderRadius: 15,
  },
  viewAllText: {
    color: COLORS.primary,
    fontSize: 12,
    fontWeight: "700",
    marginRight: 4,
  },

  // Subjects Styles
  subjectCard: {
    alignItems: "center",
    marginRight: 15,
    width: 80,
  },
  subjectIconContainer: {
    width: 85,
    height: 85,
    borderRadius: 22,
    backgroundColor: COLORS.white,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: COLORS.cardShadow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 4,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: "#F0F0F0",
  },
  subjectImage: {
    width: 45,
    height: 45,
  },
  subjectText: {
    fontSize: 15,
    fontWeight: "600",
    color: COLORS.textDark,
    textAlign: "center",
  },

  // Teachers Styles
  teacherCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.white,
    padding: 12,
    borderRadius: 20,
    marginRight: 15,
    width: 265,
    shadowColor: COLORS.cardShadow,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
    height: 120,
  },
  teacherImage: {
    width: 95,
    height: 95,
    borderRadius: 18,
    backgroundColor: "#eee",
  },
  teacherInfo: {
    flex: 1,
    marginLeft: 12,
    justifyContent: "center",
  },
  teacherName: {
    fontSize: 16,
    fontWeight: "700",
    color: COLORS.textDark,
    marginBottom: 2,
  },
  teacherSub: {
    fontSize: 12,
    color: COLORS.textGray,
    marginBottom: 4,
  },
  ratingContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFF8E1",
    alignSelf: "flex-start",
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  ratingText: {
    fontSize: 10,
    fontWeight: "bold",
    color: "#F4A300",
    marginLeft: 3,
  },
  arrowBtn: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: "#F0F7FF",
    justifyContent: "center",
    alignItems: "center",
  },

  // Lessons Styles
  lessonCard: {
    backgroundColor: COLORS.white,
    width: 250,
    borderRadius: 20,
    marginRight: 15,
    shadowColor: COLORS.cardShadow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 5,
    overflow: "hidden", // لضمان قص الصورة مع الحواف
  },
  lessonImageContainer: {
    width: "100%",
    height: 145,
  },
  lessonImage: {
    width: "100%",
    height: "100%",
    resizeMode: "cover",
  },
  durationBadge: {
    position: "absolute",
    bottom: 10,
    right: 10,
    backgroundColor: "rgba(0,0,0,0.6)",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  durationText: {
    color: COLORS.white,
    fontSize: 10,
    fontWeight: "bold",
  },
  lessonContent: {
    padding: 12,
  },
  lessonCategory: {
    fontSize: 11,
    color: COLORS.primary,
    fontWeight: "700",
    textTransform: "uppercase",
    marginBottom: 4,
  },
  lessonTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: COLORS.textDark,
    marginBottom: 8,
    lineHeight: 22,
  },
  lessonFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  lessonDesc: {
    fontSize: 12,
    color: COLORS.textGray,
    flex: 1,
    marginRight: 10,
  },

  // Packages Styles
  packageCard: {
    width: 150,
    height: 170,
    borderRadius: 24,
    padding: 15,
    marginRight: 15,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  packageIconBg: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(255,255,255,0.2)",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 15,
  },
  packageName: {
    fontSize: 14,
    fontWeight: "600",
    color: COLORS.white,
    textAlign: "center",
    marginBottom: 5,
    opacity: 0.9,
  },
  packagePrice: {
    fontSize: 26,
    fontWeight: "800",
    color: COLORS.white,
  },
  packageSub: {
    fontSize: 10,
    color: COLORS.white,
    opacity: 0.7,
  },
  // ... التنسيقات السابقة ...

  // --- تحديثات بطاقة الدرس ---
  metaRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
    marginTop: 5,
  },
  levelBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F1F5F9", // خلفية رمادية فاتحة جداً
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  levelText: {
    fontSize: 11,
    color: "#64748B", // لون رمادي للنص
    fontWeight: "600",
    marginLeft: 4,
  },
  priceText: {
    fontSize: 16,
    fontWeight: "800", // خط عريض
    color: "#F4A300", // اللون الذهبي (نفس لون الشعار الثانوي)
  },
  separator: {
    height: 1,
    backgroundColor: "#F1F5F9",
    marginBottom: 8,
  },
  // تحديث بسيط للـ durationBadge ليكون أجمل
  durationBadge: {
    position: "absolute",
    bottom: 8,
    right: 8,
    backgroundColor: "rgba(0,0,0,0.65)", // خلفية شفافة داكنة
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    flexDirection: "row",
    alignItems: "center",
  },
  infoPill: {
    flexDirection: "row-reverse",
    alignItems: "center",
    backgroundColor: COLORS.cardBackground,
    paddingVertical: 7,
    paddingHorizontal: 12,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.background,
    shadowColor: COLORS.shadowColor,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  },
  infoText: {
    fontSize: 13,
    color: COLORS.textDark,
    fontWeight: "600",
    marginRight: 6,
  },
  // ... باقي التنسيقات
});
