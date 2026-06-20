// XingHealth Mobile — 睡眠分析页面
// 功能：7 天柱状图 → 趋势折线图 → 规律性/效率评分卡片 → 改善建议

import React, { useState, useEffect, useCallback, useMemo } from "react";
import {
  Box,
  VStack,
  HStack,
  Text,
  Heading,
  Icon,
  ScrollView,
  Spinner,
  useToast,
  Divider,
  Progress,
} from "native-base";
import { MaterialIcons } from "@expo/vector-icons";
import { format, subDays, parseISO } from "date-fns";
import { zhCN } from "date-fns/locale";
import Svg, { Rect, Line as SvgLine, Polyline, Circle, Text as SvgText } from "react-native-svg";
import { Dimensions } from "react-native";
import {
  type TrendAnalysisResult,
  type SleepRecordInput,
} from "../api/sleepAnalysis";
import { useSleepStore } from "../stores/sleepStore";

// ============================================================
// 常量
// ============================================================

const SCREEN_W = Dimensions.get("window").width;
const CHART_PADDING = 32;
const CHART_W = SCREEN_W - CHART_PADDING * 2;
const BAR_CHART_H = 200;
const LINE_CHART_H = 180;

// 颜色
const COLORS = {
  bar: "#38BDF8",
  barHighlight: "#818CF8",
  line: "#34D399",
  grid: "#334155",
  text: "#94A3B8",
};

// ============================================================
// 模拟 7 天数据（实际应从 API / Store 获取）
// ============================================================

interface DaySleepData {
  date: string;     // "06-14"
  dayLabel: string; // "周六"
  hours: number;
  quality: number;
}

/** 生成用于柱状图的 7 天睡眠数据 */
function generateWeeklyData(trend: TrendAnalysisResult | null): DaySleepData[] {
  const days: DaySleepData[] = [];
  for (let i = 6; i >= 0; i--) {
    const d = subDays(new Date(), i);
    days.push({
      date: format(d, "MM-dd"),
      dayLabel: format(d, "EEE", { locale: zhCN }),
      // 实际数据应从 trend 中提取，此处使用平均值 ± 随机波动
      hours: trend
        ? trend.avg_sleep_hours + (Math.sin(i * 1.2) * 1.2)
        : 6 + Math.random() * 3,
      quality: trend ? Math.round(trend.avg_quality) : 3,
    });
  }
  return days;
}

// ============================================================
// 子组件：7 天柱状图（react-native-svg 手绘）
// ============================================================

function WeeklyBarChart({ data }: { data: DaySleepData[] }): JSX.Element {
  if (data.length === 0) return <></>;

  const maxHours = Math.max(...data.map((d) => d.hours), 1);
  const barW = (CHART_W / data.length) * 0.55;
  const gap = CHART_W / data.length;

  // Y 轴刻度
  const yTicks = Array.from({ length: 5 }, (_, i) =>
    Math.round((maxHours / 4) * i * 10) / 10,
  );

  return (
    <Svg width={CHART_W} height={BAR_CHART_H}>
      {/* 网格线 */}
      {yTicks.map((tick, i) => {
        const y = BAR_CHART_H - 20 - (tick / maxHours) * (BAR_CHART_H - 40);
        return (
          <SvgLine
            key={`grid-${i}`}
            x1={0}
            y1={y}
            x2={CHART_W}
            y2={y}
            stroke={COLORS.grid}
            strokeWidth={0.5}
            strokeDasharray="4,4"
          />
        );
      })}

      {/* 柱状图 */}
      {data.map((d, i) => {
        const barH = (d.hours / maxHours) * (BAR_CHART_H - 40);
        const x = i * gap + (gap - barW) / 2;
        const y = BAR_CHART_H - 20 - barH;
        const isToday = i === data.length - 1;

        return (
          <React.Fragment key={d.date}>
            {/* 柱子 */}
            <Rect
              x={x}
              y={y}
              width={barW}
              height={barH}
              rx={6}
              fill={isToday ? COLORS.barHighlight : COLORS.bar}
              opacity={isToday ? 1 : 0.75}
            />
            {/* 数值标签 */}
            <SvgText
              x={x + barW / 2}
              y={y - 8}
              fill={isToday ? COLORS.barHighlight : COLORS.text}
              fontSize={11}
              fontWeight="bold"
              textAnchor="middle"
            >
              {d.hours.toFixed(1)}h
            </SvgText>
            {/* 日期标签 */}
            <SvgText
              x={x + barW / 2}
              y={BAR_CHART_H - 2}
              fill={COLORS.text}
              fontSize={10}
              textAnchor="middle"
            >
              {d.dayLabel}
            </SvgText>
          </React.Fragment>
        );
      })}
    </Svg>
  );
}

// ============================================================
// 子组件：趋势折线图（含深睡/浅睡理想带）
// ============================================================

function TrendLineChart({ data }: { data: DaySleepData[] }): JSX.Element {
  if (data.length < 2) return <></>;

  const values = data.map((d) => d.hours);
  const maxVal = Math.max(...values, 1) + 1;
  const minVal = Math.min(...values, 1) - 0.5;
  const range = maxVal - minVal;

  const gapX = CHART_W / (data.length - 1);

  // 计算多段线点
  const pointsStr = data
    .map((d, i) => {
      const x = i * gapX;
      const y = LINE_CHART_H - 20 - ((d.hours - minVal) / range) * (LINE_CHART_H - 60);
      return `${x},${y}`;
    })
    .join(" ");

  // Y 轴参考线（7h 推荐线和 9h 上限线）
  const y7 = LINE_CHART_H - 20 - ((7 - minVal) / range) * (LINE_CHART_H - 60);
  const y9 = LINE_CHART_H - 20 - ((9 - minVal) / range) * (LINE_CHART_H - 60);

  return (
    <Svg width={CHART_W} height={LINE_CHART_H}>
      {/* 理想睡眠带 (7-9h) */}
      <Rect
        x={0}
        y={y9}
        width={CHART_W}
        height={y7 - y9}
        fill="#34D399"
        opacity={0.08}
      />

      {/* 7h 参考线 */}
      <SvgLine
        x1={0}
        y1={y7}
        x2={CHART_W}
        y2={y7}
        stroke="#34D399"
        strokeWidth={1}
        strokeDasharray="6,4"
        opacity={0.5}
      />

      {/* 趋势折线 */}
      <Polyline
        points={pointsStr}
        fill="none"
        stroke={COLORS.line}
        strokeWidth={2.5}
        strokeLinejoin="round"
        strokeLinecap="round"
      />

      {/* 数据点 */}
      {data.map((d, i) => {
        const x = i * gapX;
        const y = LINE_CHART_H - 20 - ((d.hours - minVal) / range) * (LINE_CHART_H - 60);
        return (
          <React.Fragment key={d.date}>
            <Circle cx={x} cy={y} r={5} fill={COLORS.line} />
            <Circle cx={x} cy={y} r={3} fill="#0F172A" />
          </React.Fragment>
        );
      })}

      {/* 底部日期 */}
      {data.map((d, i) => {
        if (i % 2 !== 0) return null;
        const x = i * gapX;
        return (
          <SvgText
            key={`lbl-${d.date}`}
            x={x}
            y={LINE_CHART_H - 2}
            fill={COLORS.text}
            fontSize={10}
            textAnchor="middle"
          >
            {d.date}
          </SvgText>
        );
      })}
    </Svg>
  );
}

// ============================================================
// 子组件：评分圆环
// ============================================================

function ScoreCircle({ score, label, color }: { score: number; label: string; color: string }): JSX.Element {
  const radius = 36;
  const circumference = 2 * Math.PI * radius;
  const progress = (score / 100) * circumference;

  return (
    <Box alignItems="center" flex={1}>
      <Svg width={90} height={90}>
        {/* 背景圆 */}
        <Circle cx={45} cy={45} r={radius} fill="none" stroke={COLORS.grid} strokeWidth={6} />
        {/* 进度弧 */}
        <Circle
          cx={45}
          cy={45}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={6}
          strokeDasharray={`${progress} ${circumference - progress}`}
          strokeLinecap="round"
          rotation={-90}
          origin="45,45"
        />
        {/* 中心文字 */}
        <SvgText x={45} y={48} fill="white" fontSize={18} fontWeight="extrabold" textAnchor="middle">
          {Math.round(score)}
        </SvgText>
      </Svg>
      <Text color="coolGray.300" fontSize="xs" fontWeight="medium" mt={1}>
        {label}
      </Text>
    </Box>
  );
}

// ============================================================
// 主屏幕
// ============================================================

export function SleepAnalysisScreen(): JSX.Element {
  const { history, trend, isLoading, error, fetchTrend, clearError } = useSleepStore();
  const toast = useToast();

  // ---- 加载趋势数据 ----
  useEffect(() => {
    void fetchTrend(history);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // ---- 错误提示 ----
  useEffect(() => {
    if (error !== null) {
      toast.show({ title: error, status: "error", placement: "top", duration: 3000 });
      clearError();
    }
  }, [error, toast, clearError]);

  // ---- 7 天数据 ----
  const weeklyData = useMemo(() => generateWeeklyData(trend), [trend]);

  // ---- 加载状态 ----
  if (isLoading) {
    return (
      <Box flex={1} bg="coolGray.900" justifyContent="center" alignItems="center">
        <Spinner size="lg" color="violet.400" />
        <Text color="coolGray.400" mt={4}>加载分析数据...</Text>
      </Box>
    );
  }

  // ---- 空状态：无历史记录 ----
  if (history.length === 0) {
    return (
      <Box flex={1} bg="coolGray.900" justifyContent="center" alignItems="center" px={8}>
        <Icon as={MaterialIcons} name="bedtime" size="4xl" color="coolGray.600" />
        <Text color="coolGray.400" fontSize="lg" mt={4} textAlign="center">
          暂无睡眠数据
        </Text>
        <Text color="coolGray.500" fontSize="sm" mt={2} textAlign="center">
          在「睡眠记录」页面添加数据后，这里将展示趋势分析
        </Text>
      </Box>
    );
  }

  // ---- 错误 / 无趋势结果 ----
  if (trend === null) {
    return (
      <Box flex={1} bg="coolGray.900" justifyContent="center" alignItems="center" px={8}>
        <Icon as={MaterialIcons} name="error-outline" size="4xl" color="coolGray.600" />
        <Text color="coolGray.400" fontSize="lg" mt={4} textAlign="center">
          分析结果不可用
        </Text>
        <Text color="coolGray.500" fontSize="sm" mt={2} textAlign="center">
          请确认至少有 3 条睡眠记录后重试
        </Text>
      </Box>
    );
  }

  return (
    <ScrollView flex={1} bg="coolGray.900" _contentContainerStyle={{ pb: 8 }}>
      <VStack space={6} p={4}>
        {/* ---- 标题 ---- */}
        <Heading color="white" size="lg">
          睡眠分析
        </Heading>
        <Text color="coolGray.400" fontSize="sm">
          过去 30 天趋势报告
        </Text>

        {/* ---- 评分卡片 ---- */}
        {trend !== null && (
          <>
            <HStack space={3}>
              <ScoreCircle
                score={trend.regularity_score}
                label="规律性"
                color="#A78BFA"
              />
              <ScoreCircle
                score={trend.avg_sleep_efficiency}
                label="效率"
                color="#38BDF8"
              />
              <ScoreCircle
                score={trend.avg_quality * 20}
                label="质量"
                color="#FBBF24"
              />
            </HStack>

            <Divider bg="coolGray.700" />

            {/* ---- 关键指标 ---- */}
            <HStack space={2} flexWrap="wrap">
              {([
                { label: "平均时长", value: `${trend.avg_sleep_hours}h`, icon: "bedtime" as const, color: "#818CF8" },
                { label: "最佳日", value: trend.best_sleep_date, sub: `${trend.best_sleep_hours}h`, icon: "emoji-events" as const, color: "#FBBF24" },
                { label: "就寝波动", value: `±${trend.bedtime_std_dev_hours}h`, icon: "timeline" as const, color: "#34D399" },
              ]).map((item) => (
                <Box
                  key={item.label}
                  bg="coolGray.800"
                  borderRadius="xl"
                  flex={1}
                  minW="100px"
                  px={3}
                  py={3}
                  alignItems="center"
                >
                  <Icon as={MaterialIcons} name={item.icon} size="sm" color={item.color} mb={1} />
                  <Text color="white" fontSize="sm" fontWeight="extrabold">
                    {item.value}
                  </Text>
                  {item.sub && (
                    <Text color="coolGray.500" fontSize="2xs">{item.sub}</Text>
                  )}
                  <Text color="coolGray.400" fontSize="2xs" mt={0.5}>
                    {item.label}
                  </Text>
                </Box>
              ))}
            </HStack>

            <Divider bg="coolGray.700" />

            {/* ---- 7 天柱状图 ---- */}
            <Box bg="coolGray.800" borderRadius="2xl" p={4}>
              <HStack alignItems="center" space={2} mb={4}>
                <Icon as={MaterialIcons} name="bar-chart" size="sm" color={COLORS.bar} />
                <Text color="coolGray.300" fontSize="sm" fontWeight="bold">
                  过去 7 天睡眠时长
                </Text>
              </HStack>
              <Box alignItems="center">
                <WeeklyBarChart data={weeklyData} />
              </Box>
            </Box>

            {/* ---- 趋势折线图 ---- */}
            <Box bg="coolGray.800" borderRadius="2xl" p={4}>
              <HStack alignItems="center" space={2} mb={4}>
                <Icon as={MaterialIcons} name="show-chart" size="sm" color={COLORS.line} />
                <Text color="coolGray.300" fontSize="sm" fontWeight="bold">
                  30 天趋势
                </Text>
                <Text color="coolGray.500" fontSize="2xs">
                  (绿色带 = 推荐 7-9h)
                </Text>
              </HStack>
              <Box alignItems="center">
                <TrendLineChart data={weeklyData} />
              </Box>
            </Box>

            <Divider bg="coolGray.700" />

            {/* ---- 改善建议 ---- */}
            <Box bg="coolGray.800" borderRadius="2xl" p={4}>
              <HStack alignItems="center" space={2} mb={4}>
                <Icon as={MaterialIcons} name="lightbulb" size="sm" color="#FBBF24" />
                <Text color="coolGray.300" fontSize="sm" fontWeight="bold">
                  个性化改善建议
                </Text>
              </HStack>
              <VStack space={3}>
                {trend.suggestions.map((suggestion, idx) => (
                  <HStack key={idx} space={3} alignItems="flex-start">
                    <Box
                      bg="amber.500:alpha.20"
                      borderRadius="full"
                      w="24px"
                      h="24px"
                      alignItems="center"
                      justifyContent="center"
                      mt={0.5}
                    >
                      <Text color="amber.400" fontSize="xs" fontWeight="extrabold">
                        {idx + 1}
                      </Text>
                    </Box>
                    <Text color="coolGray.300" fontSize="sm" flex={1} lineHeight="md">
                      {suggestion}
                    </Text>
                  </HStack>
                ))}
              </VStack>
            </Box>
          </>
        )}
      </VStack>
    </ScrollView>
  );
}

export default SleepAnalysisScreen;
