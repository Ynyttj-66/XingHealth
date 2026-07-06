// XingHealth Mobile — 注册屏幕

import { useState } from "react";
import {
  Box,
  VStack,
  HStack,
  Text,
  Heading,
  Input,
  Button,
  Icon,
  Pressable,
  Select,
  FormControl,
  ScrollView,
  useToast,
} from "native-base";
import { MaterialIcons } from "@expo/vector-icons";
import { useAuthStore } from "../stores/authStore";
import { Gender } from "@xing-health/shared";

// ============================================================
// 常量
// ============================================================

const GENDER_OPTIONS: { value: Gender; label: string; icon: keyof typeof MaterialIcons.glyphMap }[] = [
  { value: Gender.Male, label: "男", icon: "male" },
  { value: Gender.Female, label: "女", icon: "female" },
  { value: Gender.Other, label: "其他", icon: "person" },
];

// ============================================================
// 组件
// ============================================================

export function RegisterScreen({
  onNavigateToLogin,
}: {
  onNavigateToLogin: () => void;
}): JSX.Element {
  const { register, isLoading, error, clearError } = useAuthStore();
  const toast = useToast();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [name, setName] = useState("");
  const [age, setAge] = useState("");
  const [height, setHeight] = useState("");
  const [weight, setWeight] = useState("");
  const [gender, setGender] = useState<Gender>(Gender.Male);

  const handleSubmit = async (): Promise<void> => {
    // 基础校验
    if (!email.trim() || !password || !name.trim() || !age || !height || !weight) {
      toast.show({
        title: "请填写所有必填字段",
        status: "warning",
        placement: "top",
        duration: 2000,
      });
      return;
    }

    try {
      await register(
        email.trim(),
        password,
        name.trim(),
        parseInt(age, 10),
        parseFloat(height),
        parseFloat(weight),
        gender,
      );
      // 注册成功后由 App.tsx 的条件渲染自动切换到主界面
    } catch {
      // 错误已由 store 处理
    }
  };

  return (
    <ScrollView flex={1} bg="coolGray.900" _contentContainerStyle={{ pb: 12 }}>
      <Box px={6} py={8}>
        {/* 标题 */}
        <VStack alignItems="center" mb={8} space={1}>
          <Heading color="white" size="xl">
            创建账户
          </Heading>
          <Text color="coolGray.400" fontSize="sm">
            开始你的健康追踪之旅
          </Text>
        </VStack>

        {/* 表单 */}
        <Box bg="coolGray.800" borderRadius="2xl" p={6}>
          <VStack space={4}>
            {/* 错误提示 */}
            {error !== null && (
              <Box bg="red.500:alpha.10" borderRadius="lg" px={4} py={3} borderWidth={1} borderColor="red.500:alpha.20">
                <Text color="red.400" fontSize="sm">
                  {error}
                </Text>
              </Box>
            )}

            {/* 姓名 */}
            <FormControl>
              <FormControl.Label _text={{ color: "coolGray.300", fontSize: "sm" }}>
                姓名 *
              </FormControl.Label>
              <Input
                value={name}
                onChangeText={(text) => {
                  setName(text);
                  if (error) clearError();
                }}
                placeholder="你的姓名"
                placeholderTextColor="coolGray.500"
                bg="coolGray.700"
                color="white"
                borderColor="coolGray.600"
                borderRadius="xl"
                fontSize="md"
                py={3}
                InputLeftElement={
                  <Icon as={MaterialIcons} name="person" size="sm" color="coolGray.400" ml={3} />
                }
              />
            </FormControl>

            {/* 邮箱 */}
            <FormControl>
              <FormControl.Label _text={{ color: "coolGray.300", fontSize: "sm" }}>
                邮箱 *
              </FormControl.Label>
              <Input
                value={email}
                onChangeText={(text) => {
                  setEmail(text);
                  if (error) clearError();
                }}
                placeholder="your@email.com"
                placeholderTextColor="coolGray.500"
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                bg="coolGray.700"
                color="white"
                borderColor="coolGray.600"
                borderRadius="xl"
                fontSize="md"
                py={3}
                InputLeftElement={
                  <Icon as={MaterialIcons} name="email" size="sm" color="coolGray.400" ml={3} />
                }
              />
            </FormControl>

            {/* 密码 */}
            <FormControl>
              <FormControl.Label _text={{ color: "coolGray.300", fontSize: "sm" }}>
                密码 *（至少 8 位）
              </FormControl.Label>
              <Input
                value={password}
                onChangeText={(text) => {
                  setPassword(text);
                  if (error) clearError();
                }}
                placeholder="至少 8 位字符"
                placeholderTextColor="coolGray.500"
                type={showPassword ? "text" : "password"}
                bg="coolGray.700"
                color="white"
                borderColor="coolGray.600"
                borderRadius="xl"
                fontSize="md"
                py={3}
                InputLeftElement={
                  <Icon as={MaterialIcons} name="lock" size="sm" color="coolGray.400" ml={3} />
                }
                InputRightElement={
                  <Pressable onPress={() => setShowPassword(!showPassword)} mr={3}>
                    <Icon
                      as={MaterialIcons}
                      name={showPassword ? "visibility-off" : "visibility"}
                      size="sm"
                      color="coolGray.400"
                    />
                  </Pressable>
                }
              />
            </FormControl>

            {/* 年龄 + 性别 */}
            <HStack space={3}>
              <FormControl flex={1}>
                <FormControl.Label _text={{ color: "coolGray.300", fontSize: "sm" }}>
                  年龄 *
                </FormControl.Label>
                <Input
                  value={age}
                  onChangeText={setAge}
                  placeholder="岁"
                  placeholderTextColor="coolGray.500"
                  keyboardType="number-pad"
                  bg="coolGray.700"
                  color="white"
                  borderColor="coolGray.600"
                  borderRadius="xl"
                  fontSize="md"
                  py={3}
                />
              </FormControl>

              <FormControl flex={1}>
                <FormControl.Label _text={{ color: "coolGray.300", fontSize: "sm" }}>
                  性别 *
                </FormControl.Label>
                <Select
                  selectedValue={gender}
                  onValueChange={(value: string) => setGender(value as Gender)}
                  bg="coolGray.700"
                  color="white"
                  borderColor="coolGray.600"
                  borderRadius="xl"
                  fontSize="md"
                  dropdownIcon={
                    <Icon as={MaterialIcons} name="arrow-drop-down" size="sm" color="coolGray.400" mr={2} />
                  }
                >
                  {GENDER_OPTIONS.map((opt) => (
                    <Select.Item
                      key={opt.value}
                      label={opt.label}
                      value={opt.value}
                      leftIcon={
                        <Icon as={MaterialIcons} name={opt.icon} size="sm" color="white" />
                      }
                    />
                  ))}
                </Select>
              </FormControl>
            </HStack>

            {/* 身高 + 体重 */}
            <HStack space={3}>
              <FormControl flex={1}>
                <FormControl.Label _text={{ color: "coolGray.300", fontSize: "sm" }}>
                  身高 (cm) *
                </FormControl.Label>
                <Input
                  value={height}
                  onChangeText={setHeight}
                  placeholder="cm"
                  placeholderTextColor="coolGray.500"
                  keyboardType="decimal-pad"
                  bg="coolGray.700"
                  color="white"
                  borderColor="coolGray.600"
                  borderRadius="xl"
                  fontSize="md"
                  py={3}
                />
              </FormControl>

              <FormControl flex={1}>
                <FormControl.Label _text={{ color: "coolGray.300", fontSize: "sm" }}>
                  体重 (kg) *
                </FormControl.Label>
                <Input
                  value={weight}
                  onChangeText={setWeight}
                  placeholder="kg"
                  placeholderTextColor="coolGray.500"
                  keyboardType="decimal-pad"
                  bg="coolGray.700"
                  color="white"
                  borderColor="coolGray.600"
                  borderRadius="xl"
                  fontSize="md"
                  py={3}
                />
              </FormControl>
            </HStack>

            {/* 注册按钮 */}
            <Button
              onPress={() => {
                void handleSubmit();
              }}
              isLoading={isLoading}
              bg="brand.500"
              _pressed={{ bg: "brand.600" }}
              borderRadius="xl"
              py={4}
              mt={2}
              leftIcon={
                <Icon as={MaterialIcons} name="person-add" size="sm" color="white" />
              }
            >
              <Text color="white" fontWeight="bold" fontSize="md">
                {isLoading ? "注册中..." : "注册"}
              </Text>
            </Button>
          </VStack>
        </Box>

        {/* 登录入口 */}
        <HStack justifyContent="center" mt={6} space={1}>
          <Text color="coolGray.500" fontSize="sm">
            已有账户？
          </Text>
          <Pressable onPress={onNavigateToLogin}>
            <Text color="brand.400" fontWeight="bold" fontSize="sm">
              返回登录
            </Text>
          </Pressable>
        </HStack>
      </Box>
    </ScrollView>
  );
}

export default RegisterScreen;
