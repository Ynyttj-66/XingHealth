// XingHealth Mobile — 首页仪表盘

import { Box, VStack, HStack, Text, Heading, Icon, ScrollView } from "native-base";
import { MaterialIcons } from "@expo/vector-icons";
import { format } from "date-fns";
import { zhCN } from "date-fns/locale";

export function DashboardScreen(): JSX.Element {
  const today = new Date();

  return (
    <ScrollView flex={1} bg="coolGray.900" _contentContainerStyle={{ pb: 8 }}>
      <VStack space={6} p={4}>
        <Heading color="white" size="lg">
          你好 👋
        </Heading>
        <Text color="coolGray.400" fontSize="sm">
          {format(today, "yyyy年MM月dd日 EEEE", { locale: zhCN })}
        </Text>

        {/* 快捷入口 */}
        <HStack space={3} flexWrap="wrap">
          {([
            { label: "运动", icon: "directions-run" as const, color: "#38BDF8" },
            { label: "饮食", icon: "restaurant" as const, color: "#34D399" },
            { label: "睡眠", icon: "bedtime" as const, color: "#A78BFA" },
          ]).map((item) => (
            <Box
              key={item.label}
              bg="coolGray.800"
              borderRadius="2xl"
              p={4}
              flex={1}
              minW="100px"
              alignItems="center"
            >
              <Box
                borderRadius="full"
                p={3}
                mb={2}
                bg={`${item.color}:alpha.20`}
              >
                <Icon as={MaterialIcons} name={item.icon} size="lg" color={item.color} />
              </Box>
              <Text color="white" fontWeight="bold" fontSize="sm">
                {item.label}
              </Text>
            </Box>
          ))}
        </HStack>

        <Box bg="coolGray.800" borderRadius="2xl" p={5} alignItems="center">
          <Icon as={MaterialIcons} name="health-and-safety" size="4xl" color="coolGray.600" mb={3} />
          <Text color="coolGray.400" fontSize="md" textAlign="center">
            开始记录你的健康数据
          </Text>
          <Text color="coolGray.500" fontSize="sm" textAlign="center" mt={1}>
            运动、饮食、睡眠 — 全方位追踪
          </Text>
        </Box>
      </VStack>
    </ScrollView>
  );
}

export default DashboardScreen;
