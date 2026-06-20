// XingHealth Mobile — 运动历史列表
// 功能：按日期分组 → 过去7天记录 → 下拉刷新 → 左滑删除

import { useState, useEffect, useCallback, useMemo } from "react";
import {
  Box,
  VStack,
  HStack,
  Text,
  Icon,
  Heading,
  Spinner,
  Pressable,
  FlatList,
  useToast,
  AlertDialog,
  Button,
} from "native-base";
import { MaterialIcons } from "@expo/vector-icons";
import { RefreshControl } from "react-native";
import { format, subDays, startOfDay, endOfDay, isSameDay } from "date-fns";
import { zhCN } from "date-fns/locale";
import { useWorkoutStore } from "../stores/workoutStore";
import { WorkoutType, type WorkoutRecord } from "@xing-health/shared";

// ============================================================
// 常量
// ============================================================

/** 运动类型 → 中文标签 + Material Icon */
const WORKOUT_TYPE_META: Record<WorkoutType, { label: string; icon: keyof typeof MaterialIcons.glyphMap; color: string }> = {
  [WorkoutType.Running]:   { label: "跑步",   icon: "directions-run",   color: "#38BDF8" },
  [WorkoutType.Cycling]:   { label: "骑行",   icon: "directions-bike",  color: "#34D399" },
  [WorkoutType.Swimming]:  { label: "游泳",   icon: "pool",             color: "#818CF8" },
  [WorkoutType.Walking]:   { label: "步行",   icon: "directions-walk",  color: "#FBBF24" },
  [WorkoutType.Strength]:  { label: "力量训练", icon: "fitness-center",  color: "#F472B6" },
  [WorkoutType.HIIT]:      { label: "HIIT",   icon: "bolt",             color: "#FB923C" },
  [WorkoutType.Yoga]:      { label: "瑜伽",   icon: "self-improvement", color: "#A78BFA" },
  [WorkoutType.Pilates]:   { label: "普拉提", icon: "accessibility-new",color: "#F87171" },
  [WorkoutType.Dance]:     { label: "舞蹈",   icon: "music-note",       color: "#E879F9" },
  [WorkoutType.Other]:     { label: "其他",   icon: "sports",           color: "#94A3B8" },
};

/** 查询天数范围 */
const DAYS_TO_FETCH = 7;

// ============================================================
// 辅助函数
// ============================================================

/** 格式化时长为可读文本 */
function formatDuration(minutes: number): string {
  if (minutes < 60) {
    return `${minutes} 分钟`;
  }
  const h = Math.floor(minutes / 60);
  const m = Math.round(minutes % 60);
  return m > 0 ? `${h}h ${m}min` : `${h} 小时`;
}

/** 格式化日期为分组标题 */
function formatDateHeader(date: Date): string {
  const today = new Date();
  if (isSameDay(date, today)) return "今天";
  if (isSameDay(date, subDays(today, 1))) return "昨天";
  return format(date, "MM月dd日 EEEE", { locale: zhCN });
}

// ============================================================
// 分组数据结构
// ============================================================

interface DayGroup {
  /** 日期对象 */
  date: Date;
  /** 日期显示文本 */
  label: string;
  /** 该日记录列表 */
  records: WorkoutRecord[];
}

/** 将记录按日期分组 */
function groupRecordsByDay(records: WorkoutRecord[]): DayGroup[] {
  const groups = new Map<string, WorkoutRecord[]>();

  for (const record of records) {
    const date = new Date(record.timestamp);
    const key = format(date, "yyyy-MM-dd");
    const existing = groups.get(key);
    if (existing) {
      existing.push(record);
    } else {
      groups.set(key, [record]);
    }
  }

  // 转为数组并按日期降序排列
  const result: DayGroup[] = [];
  for (const [key, dayRecords] of groups) {
    const [year, month, day] = key.split("-").map(Number);
    result.push({
      date: new Date(year!, (month ?? 1) - 1, day),
      label: formatDateHeader(new Date(year!, (month ?? 1) - 1, day)),
      records: dayRecords.sort(
        (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime(),
      ),
    });
  }
  result.sort((a, b) => b.date.getTime() - a.date.getTime());
  return result;
}

// ============================================================
// 列表项组件
// ============================================================

interface WorkoutItemProps {
  record: WorkoutRecord;
  onDelete: (record: WorkoutRecord) => void;
}

function WorkoutItem({ record, onDelete }: WorkoutItemProps): JSX.Element {
  const meta = WORKOUT_TYPE_META[record.type as WorkoutType] ?? WORKOUT_TYPE_META[WorkoutType.Other];
  const time = format(new Date(record.timestamp), "HH:mm");

  return (
    <Pressable
      bg="coolGray.800"
      borderRadius="xl"
      mb={2}
      px={4}
      py={3}
      _pressed={{ bg: "coolGray.700" }}
      onLongPress={() => onDelete(record)}
    >
      <HStack alignItems="center" space={3}>
        {/* 类型图标 */}
        <Box
          borderRadius="full"
          p={2.5}
          bg={`${meta.color}:alpha.15`}
        >
          <Icon as={MaterialIcons} name={meta.icon} size="sm" color={meta.color} />
        </Box>

        {/* 类型 + 时间 */}
        <VStack flex={1} space={0.5}>
          <Text color="white" fontWeight="semibold" fontSize="md">
            {meta.label}
          </Text>
          <Text color="coolGray.400" fontSize="xs">
            {format(new Date(record.timestamp), "a h:mm", { locale: zhCN })}
          </Text>
        </VStack>

        {/* 时长 */}
        <HStack alignItems="center" space={1}>
          <Icon as={MaterialIcons} name="timer" size="xs" color="coolGray.400" />
          <Text color="coolGray.300" fontSize="sm" fontWeight="medium">
            {formatDuration(record.duration)}
          </Text>
        </HStack>

        {/* 卡路里 */}
        <HStack alignItems="center" space={1} minW="60px" justifyContent="flex-end">
          <Icon as={MaterialIcons} name="local-fire-department" size="xs" color="orange.400" />
          <Text color="orange.400" fontSize="sm" fontWeight="bold">
            {record.calories}
          </Text>
          <Text color="coolGray.500" fontSize="xs">
            kcal
          </Text>
        </HStack>
      </HStack>
    </Pressable>
  );
}

// ============================================================
// 主屏幕组件
// ============================================================

export function WorkoutHistoryScreen(): JSX.Element {
  // ---- Store ----
  const { records, isLoading, error, fetchRecords, deleteRecord, clearError } =
    useWorkoutStore();

  // ---- 本地状态 ----
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<WorkoutRecord | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const toast = useToast();

  // ---- 初始加载 ----
  const loadData = useCallback(async (): Promise<void> => {
    const today = new Date();
    await fetchRecords({
      userId: "", // 后端从 JWT 注入
      startDate: format(startOfDay(subDays(today, DAYS_TO_FETCH - 1)), "yyyy-MM-dd"),
      endDate: format(endOfDay(today), "yyyy-MM-dd"),
      limit: 100,
    });
  }, [fetchRecords]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  // ---- 错误提示 ----
  useEffect(() => {
    if (error !== null) {
      toast.show({
        title: "加载失败",
        description: error,
        status: "error",
        placement: "top",
        duration: 3000,
      });
      clearError();
    }
  }, [error, toast, clearError]);

  // ---- 下拉刷新 ----
  const handleRefresh = useCallback(async (): Promise<void> => {
    setIsRefreshing(true);
    try {
      await loadData();
    } finally {
      setIsRefreshing(false);
    }
  }, [loadData]);

  // ---- 删除确认 ----
  const handleConfirmDelete = useCallback(async (): Promise<void> => {
    if (deleteTarget === null) return;
    setIsDeleting(true);
    try {
      await deleteRecord(deleteTarget.id);
      toast.show({
        title: "已删除",
        status: "success",
        placement: "top",
        duration: 1500,
      });
    } catch {
      // Store 已处理错误
    } finally {
      setIsDeleting(false);
      setDeleteTarget(null);
    }
  }, [deleteTarget, deleteRecord, toast]);

  // ---- 按日期分组 ----
  const dayGroups = useMemo<DayGroup[]>(
    () => groupRecordsByDay(records),
    [records],
  );

  // ---- 渲染：加载状态 ----
  if (isLoading && records.length === 0 && !isRefreshing) {
    return (
      <Box flex={1} bg="coolGray.900" justifyContent="center" alignItems="center">
        <Spinner size="lg" color="blue.400" />
        <Text color="coolGray.400" mt={4}>
          加载中...
        </Text>
      </Box>
    );
  }

  // ---- 渲染：空状态 ----
  if (!isLoading && records.length === 0) {
    return (
      <Box flex={1} bg="coolGray.900" justifyContent="center" alignItems="center" px={8}>
        <Icon as={MaterialIcons} name="fitness-center" size="4xl" color="coolGray.600" />
        <Text color="coolGray.400" fontSize="lg" mt={4} textAlign="center">
          暂无运动记录
        </Text>
        <Text color="coolGray.500" fontSize="sm" mt={2} textAlign="center">
          开始运动并记录，这里会显示过去 {DAYS_TO_FETCH} 天的数据
        </Text>
      </Box>
    );
  }

  // ---- 渲染：列表 ----
  return (
    <Box flex={1} bg="coolGray.900">
      <FlatList
        data={dayGroups}
        keyExtractor={(item: DayGroup) => item.date.toISOString()}
        contentContainerStyle={{ padding: 16, paddingBottom: 32 }}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={() => {
              void handleRefresh();
            }}
            tintColor="#38BDF8"
            colors={["#38BDF8"]}
            progressBackgroundColor="#1E293B"
          />
        }
        ListHeaderComponent={
          <VStack space={2} mb={4}>
            <Heading color="white" size="lg">
              运动历史
            </Heading>
            <Text color="coolGray.400" fontSize="sm">
              过去 {DAYS_TO_FETCH} 天的运动记录 · 共 {records.length} 条
            </Text>
          </VStack>
        }
        renderItem={({ item: group }: { item: DayGroup }) => (
          <VStack key={group.date.toISOString()} mb={4}>
            {/* 日期标题 */}
            <HStack alignItems="center" space={2} mb={2}>
              <Text color="coolGray.300" fontWeight="bold" fontSize="sm">
                {group.label}
              </Text>
              <Box flex={1} h="0.5" bg="coolGray.700" />
              <Text color="coolGray.500" fontSize="xs">
                {group.records.length} 条
              </Text>
            </HStack>

            {/* 该日记录列表 */}
            {group.records.map((record) => (
              <WorkoutItem
                key={record.id}
                record={record}
                onDelete={setDeleteTarget}
              />
            ))}
          </VStack>
        )}
        ListEmptyComponent={
          <Box alignItems="center" py={8}>
            <Text color="coolGray.500">没有找到记录</Text>
          </Box>
        }
      />

      {/* ---- 删除确认对话框 ---- */}
      <AlertDialog
        isOpen={deleteTarget !== null}
        onClose={() => {
          if (!isDeleting) setDeleteTarget(null);
        }}
        leastDestructiveRef={{ current: null } as React.RefObject<unknown>}
      >
        <AlertDialog.Content bg="coolGray.800" borderRadius="xl">
          <AlertDialog.Header borderBottomWidth={0}>
            <Text color="white" fontWeight="bold" fontSize="lg">
              确认删除
            </Text>
          </AlertDialog.Header>
          <AlertDialog.Body>
            <Text color="coolGray.300">
              确定要删除这条"{(deleteTarget?.type) !== undefined ? WORKOUT_TYPE_META[deleteTarget.type as WorkoutType]?.label : ""}
              "记录吗？此操作不可撤销。
            </Text>
          </AlertDialog.Body>
          <AlertDialog.Footer borderTopWidth={0}>
            <HStack space={3}>
              <Button
                variant="outline"
                borderColor="coolGray.600"
                borderRadius="lg"
                onPress={() => setDeleteTarget(null)}
                isDisabled={isDeleting}
              >
                <Text color="coolGray.300">取消</Text>
              </Button>
              <Button
                bg="red.500"
                borderRadius="lg"
                onPress={() => {
                  void handleConfirmDelete();
                }}
                isLoading={isDeleting}
                _pressed={{ bg: "red.600" }}
              >
                <Text color="white" fontWeight="bold">
                  删除
                </Text>
              </Button>
            </HStack>
          </AlertDialog.Footer>
        </AlertDialog.Content>
      </AlertDialog>
    </Box>
  );
}

export default WorkoutHistoryScreen;
