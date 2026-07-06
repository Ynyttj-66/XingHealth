// XingHealth Mobile — 运动记录屏幕
// 功能：运动类型选择 → 计时器 → 卡路里录入 → 提交保存

import { useState, useRef, useEffect, useCallback, useLayoutEffect } from "react";
import {
  Box,
  VStack,
  HStack,
  Text,
  Button,
  Select,
  Input,
  Heading,
  Icon,
  Pressable,
  Spinner,
  useToast,
  ScrollView,
  Divider,
} from "native-base";
import { MaterialIcons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useWorkoutStore } from "../stores/workoutStore";
import { WorkoutType, type CreateWorkoutRecord } from "@xing-health/shared";

// ============================================================
// 常量
// ============================================================

/** 运动类型 → 中文标签 + 图标映射 */
const WORKOUT_TYPE_META: Record<WorkoutType, { label: string; icon: keyof typeof MaterialIcons.glyphMap; color: string }> = {
  [WorkoutType.Running]:   { label: "跑步",   icon: "directions-run",  color: "#38BDF8" },
  [WorkoutType.Cycling]:   { label: "骑行",   icon: "directions-bike", color: "#34D399" },
  [WorkoutType.Swimming]:  { label: "游泳",   icon: "pool",            color: "#818CF8" },
  [WorkoutType.Walking]:   { label: "步行",   icon: "directions-walk", color: "#FBBF24" },
  [WorkoutType.Strength]:  { label: "力量训练", icon: "fitness-center", color: "#F472B6" },
  [WorkoutType.HIIT]:      { label: "HIIT",   icon: "bolt",            color: "#FB923C" },
  [WorkoutType.Yoga]:      { label: "瑜伽",   icon: "self-improvement",color: "#A78BFA" },
  [WorkoutType.Pilates]:   { label: "普拉提", icon: "accessibility-new",color: "#F87171" },
  [WorkoutType.Dance]:     { label: "舞蹈",   icon: "music-note",      color: "#E879F9" },
  [WorkoutType.Other]:     { label: "其他",   icon: "sports",          color: "#94A3B8" },
};

/** 计时器更新间隔 (ms) */
const TIMER_TICK_MS = 1000;

// ============================================================
// 计时器 Hook
// ============================================================

interface UseTimerReturn {
  /** 已过秒数 */
  elapsedSeconds: number;
  /** 计时器是否运行中 */
  isRunning: boolean;
  /** 开始计时 */
  start: () => void;
  /** 停止计时 */
  stop: () => void;
  /** 重置计时器 */
  reset: () => void;
}

function useTimer(): UseTimerReturn {
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const startedAtRef = useRef<number | null>(null);

  // 清理 interval
  useEffect(() => {
    return () => {
      if (intervalRef.current !== null) {
        clearInterval(intervalRef.current);
      }
    };
  }, []);

  const start = useCallback((): void => {
    if (isRunning) return;
    // 记录启动时的时间戳（补偿已过时间）
    startedAtRef.current = Date.now() - elapsedSeconds * 1000;
    setIsRunning(true);

    intervalRef.current = setInterval(() => {
      if (startedAtRef.current === null) return;
      const diff = Math.floor((Date.now() - startedAtRef.current) / 1000);
      setElapsedSeconds(diff);
    }, TIMER_TICK_MS);
  }, [isRunning, elapsedSeconds]);

  const stop = useCallback((): void => {
    if (intervalRef.current !== null) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    setIsRunning(false);
  }, []);

  const reset = useCallback((): void => {
    stop();
    setElapsedSeconds(0);
    startedAtRef.current = null;
  }, [stop]);

  return { elapsedSeconds, isRunning, start, stop, reset };
}

// ============================================================
// 格式化工具
// ============================================================

/** 秒数 → MM:SS 格式 */
function formatDuration(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

/** 秒数 → 分钟（保留一位小数） */
function secondsToMinutes(totalSeconds: number): number {
  return Math.round((totalSeconds / 60) * 10) / 10;
}

// ============================================================
// 屏幕组件
// ============================================================

export function WorkoutScreen(): JSX.Element {
  // ---- 导航按钮 ----
  const navigation = useNavigation<NativeStackNavigationProp<any>>();
  useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <Pressable
          onPress={() => navigation.navigate("WorkoutHistory")}
          flexDirection="row"
          alignItems="center"
          mr={2}
        >
          <Icon as={MaterialIcons} name="history" size="sm" color="#38BDF8" mr={1} />
          <Text color="#38BDF8" fontSize="sm" fontWeight="bold">
            历史记录
          </Text>
        </Pressable>
      ),
    });
  }, [navigation]);

  // ---- 状态 ----
  const [selectedType, setSelectedType] = useState<WorkoutType>(WorkoutType.Running);
  const [calories, setCalories] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // ---- 计时器 ----
  const { elapsedSeconds, isRunning, start, stop, reset } = useTimer();

  // ---- Store ----
  const { addRecord, error, clearError } = useWorkoutStore();
  const toast = useToast();

  // ---- 副作用：错误提示 ----
  useEffect(() => {
    if (error !== null) {
      toast.show({
        title: "保存失败",
        description: error,
        status: "error",
        placement: "top",
        duration: 3000,
      });
      clearError();
    }
  }, [error, toast, clearError]);

  // ---- 提交处理 ----
  const handleSubmit = async (): Promise<void> => {
    // 校验：必须已停止且有运动时长
    if (isRunning) {
      toast.show({
        title: "请先停止计时",
        status: "warning",
        placement: "top",
        duration: 2000,
      });
      return;
    }
    if (elapsedSeconds === 0) {
      toast.show({
        title: "运动时长不能为 0",
        status: "warning",
        placement: "top",
        duration: 2000,
      });
      return;
    }

    const data: CreateWorkoutRecord = {
      userId: "", // 由后端根据 JWT 注入
      type: selectedType,
      duration: secondsToMinutes(elapsedSeconds),
      calories: calories.trim() === "" ? 0 : parseFloat(calories),
      timestamp: new Date().toISOString(),
    };

    setIsSubmitting(true);
    try {
      await addRecord(data);
      toast.show({
        title: "保存成功 🎉",
        status: "success",
        placement: "top",
        duration: 2000,
      });
      // 重置表单
      reset();
      setCalories("");
      setSelectedType(WorkoutType.Running);
    } catch {
      // 错误已由 Store 处理，此处仅恢复按钮状态
    } finally {
      setIsSubmitting(false);
    }
  };

  // ---- 渲染 ----
  const meta = WORKOUT_TYPE_META[selectedType];

  return (
    <ScrollView
      flex={1}
      bg="coolGray.900"
      _contentContainerStyle={{ pb: 8 }}
    >
      <VStack space={6} p={4}>
        {/* ---- 标题 ---- */}
        <Heading color="white" size="lg">
          运动记录
        </Heading>
        <Text color="coolGray.400" fontSize="sm">
          选择运动类型，开始计时，记录你的训练成果
        </Text>

        <Divider bg="coolGray.700" />

        {/* ---- 运动类型选择 ---- */}
        <Box>
          <Text color="coolGray.300" fontSize="sm" mb={2} fontWeight="medium">
            运动类型
          </Text>
          <Select
            selectedValue={selectedType}
            onValueChange={(value: string) => {
              // 切换类型时自动重置计时器
              reset();
              setSelectedType(value as WorkoutType);
            }}
            isDisabled={isRunning}
            bg="coolGray.800"
            color="white"
            borderColor="coolGray.700"
            borderRadius="xl"
            fontSize="md"
            dropdownIcon={
              <Icon
                as={MaterialIcons}
                name="arrow-drop-down"
                size="sm"
                color="coolGray.400"
                mr={2}
              />
            }
            _actionSheetContent={{ bg: "coolGray.800" }}
            _item={{ bg: "coolGray.800", _pressed: { bg: "coolGray.700" } }}
          >
            {Object.entries(WORKOUT_TYPE_META).map(([value, { label, icon }]) => (
              <Select.Item
                key={value}
                label={label}
                value={value}
                leftIcon={
                  <Icon as={MaterialIcons} name={icon} size="sm" color="white" />
                }
              />
            ))}
          </Select>
        </Box>

        {/* ---- 计时器区域 ---- */}
        <Box
          bg="coolGray.800"
          borderRadius="2xl"
          p={8}
          alignItems="center"
          borderWidth={1}
          borderColor={isRunning ? "blue.500" : "coolGray.700"}
        >
          {/* 运动图标 */}
          <Box
            bg="blue.500:alpha.10"
            borderRadius="full"
            p={4}
            mb={4}
          >
            <Icon
              as={MaterialIcons}
              name={meta.icon}
              size="2xl"
              color={isRunning ? "blue.400" : "coolGray.300"}
            />
          </Box>

          {/* 计时显示 */}
          <Text
            fontSize="5xl"
            fontWeight="bold"
            fontFamily="monospace"
            color={isRunning ? "blue.400" : "white"}
            letterSpacing="widest"
          >
            {formatDuration(elapsedSeconds)}
          </Text>

          <Text color="coolGray.400" fontSize="sm" mt={1}>
            {isRunning ? "运动中..." : elapsedSeconds > 0 ? "运动结束" : "准备开始"}
          </Text>

          {/* 控制按钮 */}
          <HStack space={4} mt={6}>
            {!isRunning ? (
              <Button
                onPress={start}
                leftIcon={
                  <Icon as={MaterialIcons} name="play-arrow" size="sm" color="white" />
                }
                bg="blue.500"
                _pressed={{ bg: "blue.600" }}
                borderRadius="xl"
                px={8}
                py={3}
              >
                <Text color="white" fontWeight="bold" fontSize="md">
                  开始
                </Text>
              </Button>
            ) : (
              <Button
                onPress={stop}
                leftIcon={
                  <Icon as={MaterialIcons} name="stop" size="sm" color="white" />
                }
                bg="red.500"
                _pressed={{ bg: "red.600" }}
                borderRadius="xl"
                px={8}
                py={3}
              >
                <Text color="white" fontWeight="bold" fontSize="md">
                  停止
                </Text>
              </Button>
            )}

            {elapsedSeconds > 0 && !isRunning && (
              <Button
                onPress={reset}
                variant="outline"
                borderColor="coolGray.600"
                borderRadius="xl"
                px={6}
                py={3}
              >
                <Text color="coolGray.300" fontWeight="bold" fontSize="md">
                  重置
                </Text>
              </Button>
            )}
          </HStack>
        </Box>

        {/* ---- 运动统计摘要 ---- */}
        {elapsedSeconds > 0 && !isRunning && (
          <HStack space={4} justifyContent="center">
            <Box
              bg="coolGray.800"
              borderRadius="xl"
              px={6}
              py={3}
              alignItems="center"
              flex={1}
            >
              <Text color="coolGray.400" fontSize="xs">
                时长
              </Text>
              <Text color="white" fontWeight="bold" fontSize="lg">
                {secondsToMinutes(elapsedSeconds)} 分钟
              </Text>
            </Box>
            <Box
              bg="coolGray.800"
              borderRadius="xl"
              px={6}
              py={3}
              alignItems="center"
              flex={1}
            >
              <Text color="coolGray.400" fontSize="xs">
                类型
              </Text>
              <Text color="white" fontWeight="bold" fontSize="lg">
                {meta.label}
              </Text>
            </Box>
          </HStack>
        )}

        <Divider bg="coolGray.700" />

        {/* ---- 卡路里输入 ---- */}
        <Box>
          <Text color="coolGray.300" fontSize="sm" mb={2} fontWeight="medium">
            卡路里消耗 (kcal)
          </Text>
          <Input
            value={calories}
            onChangeText={(text: string) => {
              // 仅允许数字和小数点
              const cleaned = text.replace(/[^0-9.]/g, "");
              setCalories(cleaned);
            }}
            placeholder="输入消耗的卡路里 (可选)"
            placeholderTextColor="coolGray.500"
            keyboardType="decimal-pad"
            bg="coolGray.800"
            color="white"
            borderColor="coolGray.700"
            borderRadius="xl"
            fontSize="md"
            py={3}
            InputLeftElement={
              <Icon
                as={MaterialIcons}
                name="local-fire-department"
                size="sm"
                color="orange.400"
                ml={3}
              />
            }
            isDisabled={isRunning}
          />
        </Box>

        {/* ---- 提交按钮 ---- */}
        <Button
          onPress={handleSubmit}
          isDisabled={isRunning || elapsedSeconds === 0 || isSubmitting}
          isLoading={isSubmitting}
          bg="blue.500"
          _pressed={{ bg: "blue.600" }}
          _disabled={{ bg: "coolGray.700", opacity: 0.5 }}
          borderRadius="xl"
          py={4}
        >
          <Text color="white" fontWeight="bold" fontSize="md">
            {isSubmitting ? "保存中..." : "保存记录"}
          </Text>
        </Button>
      </VStack>
    </ScrollView>
  );
}

export default WorkoutScreen;
