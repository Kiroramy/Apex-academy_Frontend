import React, { createContext, useState, useEffect } from "react";
import { jwtDecode } from "jwt-decode";
import { useNavigation } from "@react-navigation/native";
import axios from "axios";
import AsyncStorage from "@react-native-async-storage/async-storage";

const AuthContext = createContext();
export default AuthContext;

export const AuthProvider = ({ children }) => {
  const [authTokens, setAuthTokens] = useState(null);
  const [user, setUser] = useState(null); // بيانات التسجيل من jwt فقط
  const [userData, setUserData] = useState(null); // بيانات الحساب من API
  const [loading, setLoading] = useState(true);

  const navigation = useNavigation();

  /* ============ 📌 load tokens + user profile on app open ============ */
  useEffect(() => {
    const loadStored = async () => {
      const tokens = await AsyncStorage.getItem("authTokens");
      if (tokens) {
        const parsed = JSON.parse(tokens);
        setAuthTokens(parsed);
        setUser(jwtDecode(parsed.access)); // load jwt user

        // تحميل بيانات المستخدم المخزنة
        const storedUser = await AsyncStorage.getItem("userData");
        if (storedUser) setUserData(JSON.parse(storedUser));
      }

      setLoading(false);
    };
    loadStored();
  }, []);

  /* ============ 🔥 Login ============ */
  const loginUser = async (email, password) => {
    try {
      let response = await axios.post("http://192.168.1.127:8000/api/login/", {
        email,
        password,
      });

      if (response.status === 200) {
        const data = response.data;
        console.log(data);
        setAuthTokens(data);
        setUser(jwtDecode(data.access_token));

        await AsyncStorage.setItem("authTokens", JSON.stringify(data));

        // 👇 يجلب بيانات المستخدم من API تلقائيًا بعد تسجيل الدخول
        await getUserData();

        navigation.navigate("home");
      }
    } catch (error) {
      alert("Email or password is incorrect");
      console.log(error);
    }
  };

  /* ============ 🟢 Signup ============ */
  const signupUser = async (name, email, password, phone, role) => {
    try {
      let response = await axios.post(
        "http://192.168.1.127:8000/api/register/",
        {
          name,
          email,
          password,
          phone,
          role,
        }
      );

      if (response.status === 201) {
        setAuthTokens(response.data.token);
        setUser(jwtDecode(response.data.token.access));

        await AsyncStorage.setItem(
          "authTokens",
          JSON.stringify(response.data.token)
        );

        if (response.data.user.role == "student")
          navigation.navigate("createStdProf");
        else if (response.data.user.role == "parent")
          navigation.navigate("createParentProf");
        else navigation.navigate("login");
      }
    } catch (error) {
      console.error("signup error", error);
    }
  };

  /* ============ 🔥 Fetch User Profile from API ============ */
  const getUserData = async () => {
    try {
      let res = await axios.get("http://192.168.1.127:8000/api/all-users", {
        headers: { Authorization: `Bearer ${authTokens?.access}` },
      });

      if (res.status === 200) {
        setUserData(res.data);
        await AsyncStorage.setItem("userData", JSON.stringify(res.data));
        console.log("User profile Loaded & Saved");
      }
    } catch (err) {
      console.log("Failed to load profile", err);
    }
  };

  /* ============ 🔥 Auto Token Refresh ============ */
  const updateToken = async () => {
    if (!authTokens?.refresh) return;

    try {
      let response = await axios.post("http://192.168.1.3:8000/api/refresh/", {
        refresh: authTokens.refresh,
      });

      if (response.status === 200) {
        setAuthTokens(response.data);
        setUser(jwtDecode(response.data.access));
        await AsyncStorage.setItem("authTokens", JSON.stringify(response.data));
      }
    } catch {
      logoutUser();
    }
  };

  useEffect(() => {
    if (loading) updateToken();

    const interval = setInterval(() => {
      if (authTokens) updateToken();
    }, 1000 * 60 * 4);

    return () => clearInterval(interval);
  }, [authTokens, loading]);

  /* ============ 🚪 Logout ============ */
  const logoutUser = async () => {
    setAuthTokens(null);
    setUser(null);
    setUserData(null);
    await AsyncStorage.multiRemove(["authTokens", "userData"]);
    navigation.navigate("Login");
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        userData, // ← بيانات API هنا
        authTokens,
        getUserData,
        loginUser,
        signupUser,
        logoutUser,
      }}
    >
      {loading ? null : children}
    </AuthContext.Provider>
  );
};
