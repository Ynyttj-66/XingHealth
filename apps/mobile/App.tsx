import { useEffect } from "react";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { NavigationContainer } from "@react-navigation/native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { Text } from "react-native";

// ---- Store ----
import { useAuthStore } from "./src/stores/authStore";

// ---- Auth 屏幕 ----
import { LoginScreen } from "./src/screens/LoginScreen";
import { RegisterScreen } from "./src/screens/RegisterScreen";

// ---- 主屏屏幕组件 ----
import { DashboardScreen } from "./src/screens/DashboardScreen";
import { WorkoutScreen } from "./src/screens/WorkoutScreen";
import { WorkoutHistoryScreen } from "./src/screens/WorkoutHistoryScreen";
import { DietScreen } from "./src/screens/DietScreen";
import { SleepScreen } from "./src/screens/SleepScreen";
import { SleepAnalysisScreen } from "./src/screens/SleepAnalysisScreen";
import { ProfileScreen } from "./src/screens/ProfileScreen";

// ---- Stack 导航（嵌套在 Tab 内） ----

const SleepStack = createNativeStackNavigator();

function SleepStackScreen() {
  return (
    <SleepStack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: "#0F172A" },
        headerTintColor: "#F8FAFC",
        headerTitleStyle: { fontWeight: "700" },
      }}
    >
      <SleepStack.Screen
        name="SleepMain"
        component={SleepScreen}
        options={{ title: "睡眠记录" }}
      />
      <SleepStack.Screen
        name="SleepAnalysis"
        component={SleepAnalysisScreen}
        options={{ title: "睡眠分析" }}
      />
    </SleepStack.Navigator>
  );
}

const WorkoutStack = createNativeStackNavigator();

function WorkoutStackScreen() {
  return (
    <WorkoutStack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: "#0F172A" },
        headerTintColor: "#F8FAFC",
        headerTitleStyle: { fontWeight: "700" },
      }}
    >
      <WorkoutStack.Screen
        name="WorkoutMain"
        component={WorkoutScreen}
        options={{ title: "运动记录" }}
      />
      <WorkoutStack.Screen
        name="WorkoutHistory"
        component={WorkoutHistoryScreen}
        options={{ title: "运动历史" }}
      />
    </WorkoutStack.Navigator>
  );
}

// ---- Tab 导航 ----

const Tab = createBottomTabNavigator();

function MainTabNavigator() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: "#0F172A" },
        headerTintColor: "#F8FAFC",
        headerTitleStyle: { fontWeight: "700" },
        tabBarStyle: {
          backgroundColor: "#0F172A",
          borderTopColor: "#1E293B",
          height: 60,
          paddingBottom: 8,
          paddingTop: 4,
        },
        tabBarActiveTintColor: "#38BDF8",
        tabBarInactiveTintColor: "#64748B",
        tabBarLabelStyle: { fontSize: 11, fontWeight: "600" },
      }}
    >
      <Tab.Screen
        name="Dashboard"
        component={DashboardScreen}
        options={{
          title: "首页",
          headerTitle: "XingHealth",
          tabBarIcon: ({ color }) => <Text style={{ fontSize: 20 }}>🏠</Text>,
        }}
      />
      <Tab.Screen
        name="Workout"
        component={WorkoutStackScreen}
        options={{
          title: "运动",
          headerShown: false,
          tabBarIcon: ({ color }) => <Text style={{ fontSize: 20 }}>🏃</Text>,
        }}
      />
      <Tab.Screen
        name="Diet"
        component={DietScreen}
        options={{
          title: "饮食",
          tabBarIcon: ({ color }) => <Text style={{ fontSize: 20 }}>🥗</Text>,
        }}
      />
      <Tab.Screen
        name="Sleep"
        component={SleepStackScreen}
        options={{
          title: "睡眠",
          headerShown: false,
          tabBarIcon: ({ color }) => <Text style={{ fontSize: 20 }}>😴</Text>,
        }}
      />
      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{
          title: "我的",
          tabBarIcon: ({ color }) => <Text style={{ fontSize: 20 }}>👤</Text>,
        }}
      />
    </Tab.Navigator>
  );
}

// ---- Auth Stack ----

const AuthStack = createNativeStackNavigator();

// ============================================================
// 根组件
// ============================================================

export default function App() {
  const { isAuthenticated, restoreSession } = useAuthStore();

  useEffect(() => {
    void restoreSession();
  }, [restoreSession]);

  // 未认证 → 显示 Auth Stack
  if (!isAuthenticated) {
    return (
      <SafeAreaProvider>
        <NavigationContainer>
          <AuthStack.Navigator
            screenOptions={{
              headerStyle: { backgroundColor: "#0F172A" },
              headerTintColor: "#F8FAFC",
              headerTitleStyle: { fontWeight: "700" },
            }}
          >
            <AuthStack.Screen
              name="Login"
              options={{ headerShown: false }}
            >
              {(props) => (
                <LoginScreen
                  onNavigateToRegister={() =>
                    props.navigation.navigate("Register")
                  }
                />
              )}
            </AuthStack.Screen>
            <AuthStack.Screen
              name="Register"
              options={{ title: "注册" }}
            >
              {(props) => (
                <RegisterScreen
                  onNavigateToLogin={() =>
                    props.navigation.goBack()
                  }
                />
              )}
            </AuthStack.Screen>
          </AuthStack.Navigator>
        </NavigationContainer>
        <StatusBar style="light" />
      </SafeAreaProvider>
    );
  }

  // 已认证 → 显示主界面
  return (
    <SafeAreaProvider>
      <NavigationContainer>
        <MainTabNavigator />
      </NavigationContainer>
      <StatusBar style="light" />
    </SafeAreaProvider>
  );
}
