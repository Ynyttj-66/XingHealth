// XingHealth Mobile — 登录屏幕

import { useState, type Dispatch, type SetStateAction } from "react";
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
  FormControl,
  ScrollView,
  useToast,
} from "native-base";
import { MaterialIcons } from "@expo/vector-icons";
import { useAuthStore } from "../stores/authStore";

// ============================================================
// 组件
// ============================================================

export function LoginScreen({
  onNavigateToRegister,
}: {
  onNavigateToRegister: () => void;
}): JSX.Element {
  const { login, isLoading, error, clearError } = useAuthStore();
  const toast = useToast();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async (): Promise<void> => {
    if (!email.trim() || !password) {
      toast.show({
        title: "请填写邮箱和密码",
        status: "warning",
        placement: "top",
        duration: 2000,
      });
      return;
    }

    try {
      await login(email.trim(), password);
      // 登录成功后由 App.tsx 的条件渲染自动切换到主界面
    } catch {
      // 错误已由 store 处理
    }
  };

  return (
    <ScrollView flex={1} bg="coolGray.900" _contentContainerStyle={{ flexGrow: 1, justifyContent: "center" }}>
      <Box px={6} py={12}>
        <VStack space={6} alignItems="center" mb={10}>
          {/* Logo */}
          <Box
            bg="brand.500"
            borderRadius="2xl"
            w="64px"
            h="64px"
            alignItems="center"
            justifyContent="center"
          >
            <Icon as={MaterialIcons} name="favorite" size="2xl" color="white" />
          </Box>
          <VStack alignItems="center" space={1}>
            <Heading color="white" size="xl" letterSpacing="tight">
              Xing<Text color="brand.400">Health</Text>
            </Heading>
            <Text color="coolGray.400" fontSize="sm">
              登录你的健康账户
            </Text>
          </VStack>
        </VStack>

        {/* 表单 */}
        <Box bg="coolGray.800" borderRadius="2xl" p={6}>
          <VStack space={5}>
            {/* 错误提示 */}
            {error !== null && (
              <Box bg="red.500:alpha.10" borderRadius="lg" px={4} py={3} borderWidth={1} borderColor="red.500:alpha.20">
                <Text color="red.400" fontSize="sm">
                  {error}
                </Text>
              </Box>
            )}

            {/* 邮箱 */}
            <FormControl>
              <FormControl.Label _text={{ color: "coolGray.300", fontSize: "sm" }}>
                邮箱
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
                密码
              </FormControl.Label>
              <Input
                value={password}
                onChangeText={(text) => {
                  setPassword(text);
                  if (error) clearError();
                }}
                placeholder="请输入密码"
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

            {/* 登录按钮 */}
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
              leftIcon={<Icon as={MaterialIcons} name="login" size="sm" color="white" />}
            >
              <Text color="white" fontWeight="bold" fontSize="md">
                {isLoading ? "登录中..." : "登录"}
              </Text>
            </Button>
          </VStack>
        </Box>

        {/* 注册入口 */}
        <HStack justifyContent="center" mt={6} space={1}>
          <Text color="coolGray.500" fontSize="sm">
            还没有账户？
          </Text>
          <Pressable onPress={onNavigateToRegister}>
            <Text color="brand.400" fontWeight="bold" fontSize="sm">
              立即注册
            </Text>
          </Pressable>
        </HStack>
      </Box>
    </ScrollView>
  );
}

export default LoginScreen;
