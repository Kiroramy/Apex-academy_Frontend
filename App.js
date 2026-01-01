import * as React from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import LoginScreen from "./pages/LoginScreen";
import SignUpScreen from "./pages/SignUpScreen";
import HomeScreen from "./pages/HomePage";
import CreateStdProf from "./pages/CreateStdProf";
import CreateParentProf from "./pages/CreateParentProf";
import ParentHomePage from "./pages/ParentHomePage";
import AllSubjects from "./pages/SubjectsPage";
import TeachersPage from "./pages/TeachersPage";
import LessonsPage from "./pages/LessonsPage";
import LessonDetails from "./pages/LessonDetails";
import CodeModal from "./components/CodeModal";
import { AuthProvider } from "./context/AuthContext";
import ProfileScreen from "./pages/ProfileScreen";
const Stack = createNativeStackNavigator();

export default function App() {
  return (
    <NavigationContainer>
      <AuthProvider>
        <Stack.Navigator
          initialRouteName="home"
          screenOptions={{
            headerShown: false,
            headerStyle: { backgroundColor: "#007AFF" },
            headerTintColor: "#fff",
            headerTitleStyle: { fontWeight: "bold" },
          }}
        >
          <Stack.Screen
            name="login"
            component={LoginScreen}
            // options={{ title: "تسجيل الدخول" }}
          />
          <Stack.Screen
            name="signup"
            component={SignUpScreen}
            // options={{ title: "إنشاء حساب" }}
          />
          <Stack.Screen
            name="home"
            component={HomeScreen}
            // options={{ title: "إنشاء حساب" }}
          />
          <Stack.Screen
            name="createStdProf"
            component={CreateStdProf}
            // options={{ title: "إنشاء حساب" }}
          />
          <Stack.Screen
            name="createParentProf"
            component={CreateParentProf}
            // options={{ title: "إنشاء حساب" }}
          />

          <Stack.Screen
            name="parentHome"
            component={ParentHomePage}
            // options={{ title: "إنشاء حساب" }}
          />

          <Stack.Screen
            name="allSubjects"
            component={AllSubjects}
            // options={{ title: "إنشاء حساب" }}
          />

          <Stack.Screen
            name="allteachers"
            component={TeachersPage}
            // options={{ title: "إنشاء حساب" }}
          />

          <Stack.Screen
            name="alllessons"
            component={LessonsPage}
            // options={{ title: "إنشاء حساب" }}
          />
          <Stack.Screen
            name="lessonDetails"
            component={LessonDetails}
            options={{ presentation: "modal" }}
          />

          <Stack.Screen
            name="codeModal"
            component={CodeModal}
            // options={{ title: "إنشاء حساب" }}
          />

          <Stack.Screen
            name="profile"
            component={ProfileScreen}
            // options={{ title: "إنشاء حساب" }}
          />
        </Stack.Navigator>
      </AuthProvider>
    </NavigationContainer>
  );
}
