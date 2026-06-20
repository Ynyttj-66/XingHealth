// XingHealth Mobile — 个人档案

import { Box, VStack, HStack, Text, Heading, Icon, ScrollView, Divider } from "native-base";
import { MaterialIcons } from "@expo/vector-icons";

export function ProfileScreen(): JSX.Element {
  return (
    <ScrollView flex={1} bg="coolGray.900" _contentContainerStyle={{ pb: 8 }}>
      <VStack space={6} p={4}>
        <Heading color="white" size="lg">
          我的
        </Heading>

        {/* 头像区 */}
        <Box bg="coolGray.800" borderRadius="2xl" p={6} alignItems="center">
          <Box
            borderRadius="full"
            bg="coolGray.700"
            p={5}
            mb={3}
          >
            <Icon as={MaterialIcons} name="person" size="3xl" color="coolGray.400" />
          </Box>
          <Text color="white" fontSize="lg" fontWeight="bold">
            健康用户
          </Text>
          <Text color="coolGray.400" fontSize="sm">
            设置你的个人档案以获得个性化建议
          </Text>
        </Box>

        <Divider bg="coolGray.700" />

        {/* 设置列表 */}
        {([
          { icon: "person" as const, label: "个人资料" },
          { icon: "notifications" as const, label: "通知设置" },
          { icon: "security" as const, label: "隐私与安全" },
          { icon: "info" as const, label: "关于 XingHealth" },
        ]).map((item) => (
          <HStack
            key={item.label}
            bg="coolGray.800"
            borderRadius="xl"
            px={4}
            py={3}
            alignItems="center"
            justifyContent="space-between"
          >
            <HStack alignItems="center" space={3}>
              <Icon as={MaterialIcons} name={item.icon} size="sm" color="coolGray.400" />
              <Text color="white" fontSize="sm">
                {item.label}
              </Text>
            </HStack>
            <Icon as={MaterialIcons} name="chevron-right" size="sm" color="coolGray.600" />
          </HStack>
        ))}
      </VStack>
    </ScrollView>
  );
}

export default ProfileScreen;
