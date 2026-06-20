import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { NavigationContainer } from "@react-navigation/native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { Text } from "react-native";

// ---- 实际屏幕组件 ----
import { DashboardScreen } from "./src/screens/DashboardScreen";
import { WorkoutScreen } from "./src/screens/WorkoutScreen";
import { DietScreen } from "./src/screens/DietScreen";
import { SleepScreen } from "./src/screens/SleepScreen";
import { ProfileScreen } from "./src/screens/ProfileScreen";

// ---- 导航配置 ----

const Tab = createBottomTabNavigator();

export default function App() {
  return (
    <SafeAreaProvider>
      <NavigationContainer>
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
            component={WorkoutScreen}
            options={{
              title: "运动",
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
            component={SleepScreen}
            options={{
              title: "睡眠",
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
      </NavigationContainer>
      <StatusBar style="light" />
    </SafeAreaProvider>
  );
}
