import React, { useContext, useState, useEffect } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Image,
  StyleSheet,
  Dimensions,
  Button,
  ActivityIndicator, // تمت إضافة هذا لعرض مؤشر التحميل
  Alert,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import AuthContext from "../context/AuthContext";
import axios from "axios";
import { useNavigation } from "@react-navigation/native";
import Header from "../components/Header";
import { MaterialCommunityIcons, FontAwesome5 } from "@expo/vector-icons";
import CodeModal from "../components/CodeModal";

const COLORS = {
  primary: "#4A90E2",
  secondary: "#19355E",
  textDark: "#333333",
  textLight: "#FFFFFF",
  background: "#F0F4F8",
  cardBackground: "#FFFFFF",
  shadowColor: "#000",
};

const { width } = Dimensions.get("window");
const CARD_HEIGHT = width * 0.6;

export default function LessonDetails({ route }) {
  const navigation = useNavigation();
  const { lessonId } = route.params;

  // States
  const [show, setShow] = useState(false);
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(true); // حالة تحميل البيانات
  const [lesson, setLesson] = useState(null);
  const [walletBalance, setWalletBalance] = useState(null);
  const [isOwned, setIsOwned] = useState(false);
  const [canPurchase, setCanPurchase] = useState(false);
  const [buttonState, setButtonState] = useState({
    text: "",
    icon: "",
    color: "",
    action: () => {},
  });

  const { authTokens } = useContext(AuthContext);

  useEffect(() => {
    if (isOwned) {
      setButtonState({
        text: "اذهب للمشاهدة",
        icon: "play-circle",
        color: "green",
        action: () => {
          Alert.alert("مشاهدة", "الانتقال إلى محتوى الدرس...");
        },
      });
      return;
    }

    if (canPurchase) {
      setButtonState({
        text: "شراء الدرس",
        icon: "cart",
        color: COLORS.primary,
        action: () => {
          //  setShow(true);
          makePurchase();
        },
      });
      return;
    }

    setButtonState({
      text: "اشحن الرصيد لتتمكن من الشراء",
      icon: "wallet",
      color: "orange",
      action: () => {
        Alert.alert("الرصيد", "الانتقال إلى صفحة شحن الرصيد");
        navigation.navigate("profile");
      },
    });
  }, [isOwned, canPurchase]);

  async function makePurchase() {
    try {
      setLoading(true);
      const response = await axios.post(
        `http://192.168.1.127:8000/api/purchase-lesson/${lessonId}`,
        {},
        {
          headers: {
            Authorization: `Bearer ${authTokens?.access_token}`, // استخدام Optional Chaining
          },
        }
      );

      console.log("API Response:", response.data);

      // تحديث البيانات بناءً على هيكلة الـ Response
      //  setLesson(response.data.lesson);
      setWalletBalance(response.data.wallet_balance);
      setIsOwned(response.data.is_owned);
      //setCanPurchase(response.data.can_purchase);
    } catch (error) {
      console.error("Error fetching lesson details:", error);
      Alert.alert("خطأ", "حدث خطأ أثناء تحميل بيانات الدرس");
    } finally {
      setLoading(false); // إيقاف التحميل سواء نجح الطلب أو فشل
    }
  }

  useEffect(() => {
    console.log(canPurchase);
    console.log(isOwned);
  }, [walletBalance, canPurchase]);

  // دالة جلب البيانات
  const getLessonDetails = async () => {
    try {
      setLoading(true);
      const response = await axios.get(
        `http://192.168.1.127:8000/api/lesson-status/${lessonId}`,
        {
          headers: {
            Authorization: `Bearer ${authTokens?.access_token}`, // استخدام Optional Chaining
          },
        }
      );

      console.log("API Response:", response.data);

      // تحديث البيانات بناءً على هيكلة الـ Response
      setLesson(response.data.lesson);
      setWalletBalance(response.data.wallet_balance);
      setIsOwned(response.data.is_owned);
      setCanPurchase(response.data.can_purchase);
    } catch (error) {
      console.error("Error fetching lesson details:", error);
      Alert.alert("خطأ", "حدث خطأ أثناء تحميل بيانات الدرس");
    } finally {
      setLoading(false); // إيقاف التحميل سواء نجح الطلب أو فشل
    }
  };

  useEffect(() => {
    getLessonDetails();
  }, []);

  const defaultImage =
    "https://via.placeholder.com/600x400.png?text=Lesson+Image";

  const handleSubmit = () => {
    // هنا يمكنك إضافة منطق الشراء (الخصم من المحفظة)
    if (parseFloat(walletBalance) >= parseFloat(lesson.price)) {
      setSuccess(true);
      setTimeout(() => {
        setShow(false);
        setSuccess(false);
        setIsOwned(true); // تحديث الحالة محلياً لتبدو وكأنه تم الشراء
      }, 1200);
    } else {
      Alert.alert("رصيد غير كافي", "يرجى شحن محفظتك للمتابعة.");
    }
  };

  // --- 1. عرض شاشة التحميل إذا لم تكن البيانات جاهزة ---
  if (loading || !lesson) {
    return (
      <View style={[styles.container, styles.center]}>
        <ActivityIndicator size="large" color={COLORS.primary} />
        <Text style={{ marginTop: 10, color: COLORS.secondary }}>
          جاري تحميل الدرس...
        </Text>
      </View>
    );
  }

  // --- 2. عرض المكون بعد اكتمال التحميل ---
  return (
    <View style={styles.container}>
      <Header />

      {/* المودال الخاص بتأكيد الشراء */}
      <CodeModal visible={show} onClose={() => setShow(false)}>
        {success ? (
          <View style={styles.center}>
            <Text style={styles.success}>✔ تم الاشتراك بنجاح!</Text>
          </View>
        ) : (
          <View style={{ width: "100%", alignItems: "center" }}>
            <Text style={styles.modalTitle}>تأكيد الشراء</Text>
            <Text style={styles.modalText}>سعر الدرس: {lesson.price} ج.م</Text>
            <Text style={styles.modalText}>
              رصيدك الحالي: {walletBalance} ج.م
            </Text>

            <View style={{ marginTop: 15, width: "100%" }}>
              <Button
                title="تأكيد الدفع"
                onPress={handleSubmit}
                color={COLORS.primary}
              />
            </View>
          </View>
        )}
      </CodeModal>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* --- Hero Card --- */}
        <View style={styles.heroCard}>
          <Image
            source={{ uri: lesson.lesson_img_url || defaultImage }}
            style={styles.lessonImage}
            resizeMode="cover"
          />
          <LinearGradient
            colors={["transparent", COLORS.secondary + "90", COLORS.secondary]}
            style={styles.overlay}
          >
            <Text style={styles.title}>{lesson.title}</Text>
          </LinearGradient>
        </View>

        {/* --- تفاصيل المعلم --- */}
        <View style={styles.sectionContainer}>
          <Text style={styles.sectionTitle}>👨‍🏫 المعلم</Text>
          <View style={styles.teacherCard}>
            <Image
              // استخدام Optional Chaining لتجنب الأخطاء إذا كانت البيانات ناقصة
              source={{
                uri: lesson.teacher?.profile_picture_url || defaultImage,
              }}
              style={styles.teacherImage}
            />
            <View style={styles.teacherInfo}>
              <Text style={styles.teacherName}>
                {lesson.teacher?.user?.name || "معلم غير معروف"}
              </Text>
              <View style={styles.experiencePill}>
                <Text style={styles.experienceText}>
                  {lesson.teacher?.years_of_experience || 0} سنوات خبرة
                </Text>
              </View>
            </View>
          </View>
        </View>

        {/* --- معلومات سريعة --- */}
        <View style={styles.quickInfoContainer}>
          <View style={styles.infoPill}>
            <MaterialCommunityIcons
              name="clock-outline"
              size={18}
              color={COLORS.primary}
            />
            <Text style={styles.infoText}>{lesson.duration} دقيقة</Text>
          </View>
          <View style={styles.infoPill}>
            <MaterialCommunityIcons
              name="trophy-outline"
              size={18}
              color={COLORS.primary}
            />
            <Text style={styles.infoText}>{lesson.level?.name}</Text>
          </View>
          <View style={styles.infoPill}>
            <FontAwesome5 name="tags" size={16} color={COLORS.primary} />
            <Text style={styles.infoText}>{lesson.price} ج.م</Text>
          </View>
        </View>

        {/* --- الوصف --- */}
        <View style={styles.sectionContainer}>
          <Text style={styles.sectionTitle}>📝 وصف الدرس</Text>
          <Text style={styles.descriptionText}>{lesson.description}</Text>
        </View>

        {/* --- المادة الدراسية --- */}
        <View style={styles.sectionContainer}>
          <Text style={styles.sectionTitle}>📚 المادة الدراسية</Text>
          <View style={styles.subjectCard}>
            <Image
              source={{ uri: lesson.subject?.subject_img || defaultImage }}
              style={styles.subjectImage}
            />
            <View style={styles.subjectInfo}>
              <Text style={styles.subjectName}>{lesson.subject?.name}</Text>
              <Text style={styles.subjectDescription} numberOfLines={2}>
                {lesson.subject?.description}
              </Text>
            </View>
          </View>
        </View>

        {/* --- زر الإجراء (يتغير بناءً على ما إذا كان الطالب يمتلك الدرس أم لا) --- */}
        <TouchableOpacity
          style={[
            styles.callToActionButton,
            { backgroundColor: buttonState.color },
          ]}
          onPress={buttonState.action}
        >
          <Text style={styles.callToActionText}>{buttonState.text}</Text>

          <MaterialCommunityIcons
            name={buttonState.icon}
            size={20}
            color={COLORS.textLight}
            style={{ marginLeft: 8 }}
          />
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  scrollContent: {
    paddingBottom: 40,
  },
  heroCard: {
    width: width,
    height: CARD_HEIGHT,
    marginBottom: 20,
    backgroundColor: COLORS.secondary,
  },
  lessonImage: {
    width: "100%",
    height: "100%",
    position: "absolute",
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: "flex-end",
    padding: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: "800",
    color: COLORS.textLight,
    textAlign: "right",
    marginBottom: 5,
  },
  sectionContainer: {
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: COLORS.secondary,
    marginBottom: 10,
    textAlign: "right",
  },
  teacherCard: {
    flexDirection: "row-reverse",
    alignItems: "center",
    backgroundColor: COLORS.cardBackground,
    padding: 15,
    borderRadius: 12,
    shadowColor: COLORS.shadowColor,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 5,
    elevation: 4,
  },
  teacherImage: {
    width: 60,
    height: 60,
    borderRadius: 30,
    borderWidth: 2,
    borderColor: COLORS.primary,
    marginLeft: 15, // تعديل المسافة
  },
  teacherInfo: {
    flex: 1,
    alignItems: "flex-end",
  },
  teacherName: {
    fontSize: 16,
    fontWeight: "700",
    color: COLORS.textDark,
    marginBottom: 4,
  },
  experiencePill: {
    backgroundColor: COLORS.primary + "20",
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 15,
  },
  experienceText: {
    fontSize: 12,
    color: COLORS.primary,
    fontWeight: "600",
  },
  quickInfoContainer: {
    flexDirection: "row-reverse",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  infoPill: {
    flexDirection: "row-reverse",
    alignItems: "center",
    backgroundColor: COLORS.cardBackground,
    paddingVertical: 10,
    paddingHorizontal: 15,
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
    fontSize: 14,
    color: COLORS.textDark,
    fontWeight: "600",
    marginRight: 6,
  },
  descriptionText: {
    fontSize: 16,
    color: COLORS.textDark,
    lineHeight: 24,
    textAlign: "right",
  },
  subjectCard: {
    flexDirection: "row-reverse",
    alignItems: "center",
    backgroundColor: COLORS.cardBackground,
    padding: 15,
    borderRadius: 12,
    shadowColor: COLORS.shadowColor,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 5,
    elevation: 4,
  },
  subjectImage: {
    width: 50,
    height: 50,
    borderRadius: 8,
    marginLeft: 15, // تعديل المسافة
  },
  subjectInfo: {
    flex: 1,
    alignItems: "flex-end",
  },
  subjectName: {
    fontSize: 16,
    fontWeight: "700",
    color: COLORS.primary,
    marginBottom: 4,
  },
  subjectDescription: {
    fontSize: 14,
    color: COLORS.textDark,
    textAlign: "right",
  },
  callToActionButton: {
    flexDirection: "row-reverse",
    backgroundColor: COLORS.primary,
    padding: 18,
    borderRadius: 30,
    marginHorizontal: 20,
    marginTop: 20,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 10,
  },
  callToActionText: {
    color: COLORS.textLight,
    fontSize: 18,
    fontWeight: "800",
  },
  success: { fontSize: 20, color: "green", fontWeight: "bold" },
  modalTitle: {
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 10,
    color: COLORS.secondary,
  },
  modalText: { fontSize: 16, marginBottom: 5, color: COLORS.textDark },
});
