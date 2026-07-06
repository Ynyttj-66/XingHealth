// XingHealth Mobile — 睡眠记录屏幕
// 功能：时间轮盘选择就寝/起床时间 → 提交分析 → 展示分析结果

import { useState, useCallback, useLayoutEffect } from "react";
import {
  Box,
  VStack,
  HStack,
  Text,
  Heading,
  Button,
  Icon,
  Pressable,
  ScrollView,
  Spinner,
  useToast,
  Progress,
  Divider,
} from "native-base";
import { MaterialIcons } from "@expo/vector-icons";
import { format } from "date-fns";
import { zhCN } from "date-fns/locale";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { TimeWheel } from "../components/TimeWheel";
import {
  analyzeSleep,
  type SleepAnalysisResult,
  type SleepStageOutput,
} from "../api/sleepAnalysis";

// ============================================================
// 常量
// ============================================================

const QUALITY_OPTIONS: { value: number; label: string; emoji: string; color: string }[] = [
  { value: 1, label: "很差", emoji: "😫", color: "#EF4444" },
  { value: 2, label: "较差", emoji: "😕", color: "#F97316" },
  { value: 3, label: "一般", emoji: "😐", color: "#FBBF24" },
  { value: 4, label: "不错", emoji: "😊", color: "#34D399" },
  { value: 5, label: "很好", emoji: "😄", color: "#38BDF8" },
];

const STAGE_COLORS: Record<string, string> = {
  "入睡期": "#FBBF24",
  "浅睡期": "#818CF8",
  "深睡期": "#34D399",
  "REM期":  "#F472B6",
};

// ============================================================
// 子组件：睡眠阶段时间轴
// ============================================================

function SleepStageTimeline({ stages }: { stages: SleepStageOutput[] }): JSX.Element {
  if (stages.length === 0) return <></>;

  const totalMin = stages.reduce((sum, s) => sum + s.duration_minutes, 0);

  return (
    <Box>
      <Text color="coolGray.300" fontSize="sm" fontWeight="bold" mb={3}>
        睡眠阶段分布
      </Text>

      {/* 彩色条 */}
      <HStack h="24px" borderRadius="full" overflow="hidden" mb={3}>
        {stages.map((s, i) => {
          const pct = totalMin > 0 ? (s.duration_minutes / totalMin) * 100 : 0;
          return (
            <Box
              key={`${s.name}-${i}`}
              flex={pct}
              bg={STAGE_COLORS[s.name] ?? "coolGray.500"}
            />
          );
        })}
      </HStack>

      {/* 图例 */}
      <HStack space={3} flexWrap="wrap">
        {stages.map((s, i) => (
          <HStack key={`legend-${i}`} space={1} alignItems="center">
            <Box w="10px" h="10px" borderRadius="full" bg={STAGE_COLORS[s.name] ?? "coolGray.500"} />
            <Text color="coolGray.300" fontSize="xs">
              {s.name} {s.percentage}%
            </Text>
          </HStack>
        ))}
      </HStack>
    </Box>
  );
}

// ============================================================
// 子组件：指标卡片
// ============================================================

function MetricCard({ label, value, unit, icon, color }: {
  label: string;
  value: string | number;
  unit: string;
  icon: keyof typeof MaterialIcons.glyphMap;
  color: string;
}): JSX.Element {
  return (
    <Box
      bg="coolGray.800"
      borderRadius="xl"
      flex={1}
      px={3}
      py={3}
      alignItems="center"
    >
      <Icon as={MaterialIcons} name={icon} size="sm" color={color} mb={1} />
      <Text color="white" fontSize="lg" fontWeight="extrabold">
        {value}
      </Text>
      <Text color="coolGray.500" fontSize="2xs">
        {unit}
      </Text>
      <Text color="coolGray.400" fontSize="2xs" mt={0.5}>
        {label}
      </Text>
    </Box>
  );
}

// ============================================================
// 主屏幕
// ============================================================

export function SleepScreen(): JSX.Element {
  // ---- 导航按钮 ----
  const navigation = useNavigation<NativeStackNavigationProp<any>>();
  useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <Pressable
          onPress={() => navigation.navigate("SleepAnalysis")}
          flexDirection="row"
          alignItems="center"
          mr={2}
        >
          <Icon as={MaterialIcons} name="trending-up" size="sm" color="#38BDF8" mr={1} />
          <Text color="#38BDF8" fontSize="sm" fontWeight="bold">
            趋势分析
          </Text>
        </Pressable>
      ),
    });
  }, [navigation]);

  // ---- 时间轮盘状态 ----
  const now = new Date();
  const [bedHour, setBedHour] = useState(23);
  const [bedMinute, setBedMinute] = useState(0);
  const [wakeHour, setWakeHour] = useState(7);
  const [wakeMinute, setWakeMinute] = useState(0);
  const [quality, setQuality] = useState(3);

  // ---- 分析状态 ----
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<SleepAnalysisResult | null>(null);

  const toast = useToast();

  // ---- 提交分析 ----
  const handleAnalyze = useCallback(async (): Promise<void> => {
    setIsAnalyzing(true);
    setResult(null);

    const today = format(now, "yyyy-MM-dd");
    const bedTime = `${today}T${String(bedHour).padStart(2, "0")}:${String(bedMinute).padStart(2, "0")}:00`;
    const wakeTime = `${today}T${String(wakeHour).padStart(2, "0")}:${String(wakeMinute).padStart(2, "0")}:00`;

    try {
      const analysis = await analyzeSleep({
        bed_time: bedTime,
        wake_time: wakeTime,
        quality,
      });
      setResult(analysis);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "分析失败";
      toast.show({ title: msg, status: "error", placement: "top", duration: 3000 });
    } finally {
      setIsAnalyzing(false);
    }
  }, [bedHour, bedMinute, wakeHour, wakeMinute, quality, now, toast]);

  // ---- 渲染 ----
  const sleepHours = result ? (result.total_sleep_minutes / 60).toFixed(1) : "--";
  const efficiencyColor =
    result && result.sleep_efficiency >= 85
      ? "emerald.400"
      : result && result.sleep_efficiency >= 70
        ? "amber.400"
        : "red.400";

  return (
    <ScrollView flex={1} bg="coolGray.900" _contentContainerStyle={{ pb: 8 }}>
      <VStack space={6} p={4}>
        {/* ---- 标题 ---- */}
        <Heading color="white" size="lg">
          睡眠记录
        </Heading>
        <Text color="coolGray.400" fontSize="sm">
          {format(now, "yyyy年MM月dd日 EEEE", { locale: zhCN })}
        </Text>

        <Divider bg="coolGray.700" />

        {/* ---- 就寝时间轮盘 ---- */}
        <Box>
          <HStack alignItems="center" space={2} mb={3}>
            <Icon as={MaterialIcons} name="nightlight" size="sm" color="violet.400" />
            <Text color="coolGray.300" fontSize="sm" fontWeight="bold">
              就寝时间
            </Text>
          </HStack>
          <TimeWheel
            initialHour={bedHour}
            initialMinute={bedMinute}
            onValueChange={(h, m) => { setBedHour(h); setBedMinute(m); }}
          />
        </Box>

        {/* ---- 起床时间轮盘 ---- */}
        <Box>
          <HStack alignItems="center" space={2} mb={3}>
            <Icon as={MaterialIcons} name="wb-sunny" size="sm" color="amber.400" />
            <Text color="coolGray.300" fontSize="sm" fontWeight="bold">
              起床时间
            </Text>
          </HStack>
          <TimeWheel
            initialHour={wakeHour}
            initialMinute={wakeMinute}
            onValueChange={(h, m) => { setWakeHour(h); setWakeMinute(m); }}
          />
        </Box>

        {/* ---- 自评质量 ---- */}
        <Box>
          <Text color="coolGray.300" fontSize="sm" fontWeight="bold" mb={3}>
            睡眠质量自评
          </Text>
          <HStack space={2} justifyContent="space-between">
            {QUALITY_OPTIONS.map((opt) => (
              <Pressable
                key={opt.value}
                onPress={() => setQuality(opt.value)}
                alignItems="center"
                flex={1}
                bg={quality === opt.value ? `${opt.color}:alpha.20` : "coolGray.800"}
                borderRadius="xl"
                py={2}
                px={1}
                borderWidth={quality === opt.value ? 1 : 0}
                borderColor={opt.color}
              >
                <Text fontSize="xl">{opt.emoji}</Text>
                <Text
                  color={quality === opt.value ? opt.color : "coolGray.500"}
                  fontSize="2xs"
                  fontWeight="bold"
                  mt={0.5}
                >
                  {opt.label}
                </Text>
              </Pressable>
            ))}
          </HStack>
        </Box>

        {/* ---- 提交按钮 ---- */}
        <Button
          onPress={() => {
            void handleAnalyze();
          }}
          isLoading={isAnalyzing}
          bg="violet.500"
          _pressed={{ bg: "violet.600" }}
          borderRadius="xl"
          py={4}
          leftIcon={<Icon as={MaterialIcons} name="analytics" size="sm" color="white" />}
        >
          <Text color="white" fontWeight="bold" fontSize="md">
            {isAnalyzing ? "分析中..." : "开始分析"}
          </Text>
        </Button>

        {/* ---- 分析结果 ---- */}
        {result !== null && (
          <VStack space={4}>
            <Divider bg="coolGray.700" />
            <Heading color="white" size="md">
              分析结果
            </Heading>

            {/* 指标卡片 */}
            <HStack space={3}>
              <MetricCard
                label="总睡眠"
                value={sleepHours}
                unit="小时"
                icon="bedtime"
                color="violet.400"
              />
              <MetricCard
                label="在床时间"
                value={(result.time_in_bed_minutes / 60).toFixed(1)}
                unit="小时"
                icon="hotel"
                color="blue.400"
              />
              <MetricCard
                label="睡眠效率"
                value={`${result.sleep_efficiency}%`}
                unit=""
                icon="trending-up"
                color={efficiencyColor ?? "blue.400"}
              />
              <MetricCard
                label="自评质量"
                value={`${result.quality}/5`}
                unit=""
                icon="star"
                color="amber.400"
              />
            </HStack>

            {/* 睡眠阶段 */}
            <Box bg="coolGray.800" borderRadius="2xl" p={4}>
              <SleepStageTimeline stages={result.stages} />
            </Box>
          </VStack>
        )}
      </VStack>
    </ScrollView>
  );
}

export default SleepScreen;
