// XingHealth Mobile — 饮食记录屏幕
// 功能：营养进度条 → 三餐+零食分区 → 搜索添加食物弹窗

import { useState, useEffect, useCallback, useMemo } from "react";
import {
  Box,
  VStack,
  HStack,
  Text,
  Heading,
  Button,
  Input,
  Icon,
  Pressable,
  Spinner,
  useToast,
  ScrollView,
  Modal,
  FlatList,
  Divider,
  Progress,
} from "native-base";
import { MaterialIcons } from "@expo/vector-icons";
import { format } from "date-fns";
import { zhCN } from "date-fns/locale";
import { MealType, type CreateDietRecord, type DietRecord } from "@xing-health/shared";
import { useDietStore, DEFAULT_NUTRITION_GOALS } from "../stores/dietStore";
import { searchFood, type FoodSearchItem } from "../api/food";

// ============================================================
// 常量
// ============================================================

const MEAL_SECTIONS: { type: MealType; label: string; icon: keyof typeof MaterialIcons.glyphMap; color: string }[] = [
  { type: MealType.Breakfast, label: "早餐",  icon: "free-breakfast",  color: "#FBBF24" },
  { type: MealType.Lunch,     label: "午餐",  icon: "lunch-dining",     color: "#34D399" },
  { type: MealType.Dinner,    label: "晚餐",  icon: "dinner-dining",    color: "#818CF8" },
  { type: MealType.Snack,     label: "零食",  icon: "bakery-dining",    color: "#F472B6" },
];

const MEAL_LABEL_MAP: Record<MealType, string> = {
  [MealType.Breakfast]: "早餐",
  [MealType.Lunch]: "午餐",
  [MealType.Dinner]: "晚餐",
  [MealType.Snack]: "零食",
};

// ============================================================
// 营养进度条配置
// ============================================================

interface NutritionBarConfig {
  key: keyof Pick<CreateDietRecord, "calories" | "protein" | "carbs" | "fat">;
  label: string;
  unit: string;
  goal: number;
  color: string;
  icon: keyof typeof MaterialIcons.glyphMap;
}

function createNutritionBars(totals: { totalCalories: number; totalProtein: number; totalCarbs: number; totalFat: number }): NutritionBarConfig[] {
  return [
    {
      key: "calories",
      label: "卡路里",
      unit: "kcal",
      goal: DEFAULT_NUTRITION_GOALS.totalCalories,
      color: "#F97316",
      icon: "local-fire-department",
      ...{ current: totals.totalCalories },
    },
    {
      key: "protein",
      label: "蛋白质",
      unit: "g",
      goal: DEFAULT_NUTRITION_GOALS.totalProtein,
      color: "#38BDF8",
      icon: "fitness-center",
      ...{ current: totals.totalProtein },
    },
    {
      key: "carbs",
      label: "碳水",
      unit: "g",
      goal: DEFAULT_NUTRITION_GOALS.totalCarbs,
      color: "#A78BFA",
      icon: "grain",
      ...{ current: totals.totalCarbs },
    },
    {
      key: "fat",
      label: "脂肪",
      unit: "g",
      goal: DEFAULT_NUTRITION_GOALS.totalFat,
      color: "#FB923C",
      icon: "opacity",
      ...{ current: totals.totalFat },
    },
  ] as NutritionBarConfig[];
}

// 为 NutritionBarConfig 添加 current 字段（内部使用）
interface NutritionBarProps extends NutritionBarConfig {
  current: number;
}

// ============================================================
// 子组件：营养进度条
// ============================================================

function NutritionProgressBar({ label, unit, goal, current, color, icon }: NutritionBarProps): JSX.Element {
  const percentage = goal > 0 ? Math.min(current / goal, 1) : 0;
  const isOver = current > goal;

  return (
    <Box flex={1}>
      <HStack alignItems="center" justifyContent="space-between" mb={1}>
        <HStack alignItems="center" space={1}>
          <Icon as={MaterialIcons} name={icon} size="xs" color={color} />
          <Text color="coolGray.300" fontSize="xs" fontWeight="medium">
            {label}
          </Text>
        </HStack>
        <Text color={isOver ? "red.400" : "coolGray.300"} fontSize="xs" fontWeight="bold">
          {Math.round(current)}<Text color="coolGray.500" fontWeight="normal">/{goal} {unit}</Text>
        </Text>
      </HStack>
      <Progress
        value={percentage * 100}
        bg="coolGray.700"
        _filledTrack={{ bg: isOver ? "red.400" : color, borderRadius: "full" }}
        borderRadius="full"
        size="xs"
      />
    </Box>
  );
}

// ============================================================
// 子组件：单个食物条目
// ============================================================

interface FoodItemProps {
  record: DietRecord;
  onDelete: (record: DietRecord) => void;
}

function FoodItem({ record, onDelete }: FoodItemProps): JSX.Element {
  return (
    <Pressable
      bg="coolGray.800"
      borderRadius="lg"
      px={3}
      py={2}
      _pressed={{ bg: "coolGray.700" }}
      onLongPress={() => onDelete(record)}
    >
      <HStack alignItems="center" justifyContent="space-between">
        <VStack flex={1} mr={2}>
          <Text color="white" fontSize="sm" fontWeight="medium" numberOfLines={1}>
            {record.foodName}
          </Text>
          <HStack space={2} mt={0.5}>
            <Text color="orange.400" fontSize="xs">
              {record.calories} kcal
            </Text>
            <Text color="coolGray.500" fontSize="xs">
              P: {record.protein}g
            </Text>
            <Text color="coolGray.500" fontSize="xs">
              C: {record.carbs}g
            </Text>
            <Text color="coolGray.500" fontSize="xs">
              F: {record.fat}g
            </Text>
          </HStack>
        </VStack>
        <Icon as={MaterialIcons} name="delete-outline" size="xs" color="coolGray.600" />
      </HStack>
    </Pressable>
  );
}

// ============================================================
// 子组件：添加食物弹窗
// ============================================================

interface AddFoodModalProps {
  isOpen: boolean;
  onClose: () => void;
  /** 预选餐食类型（由触发按钮决定） */
  defaultMealType: MealType;
  onSaved: () => void;
}

function AddFoodModal({ isOpen, onClose, defaultMealType, onSaved }: AddFoodModalProps): JSX.Element {
  // ---- 状态 ----
  const [searchQuery, setSearchQuery] = useState("");
  const [results, setResults] = useState<FoodSearchItem[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);

  // 选中的食物
  const [selectedFood, setSelectedFood] = useState<FoodSearchItem | null>(null);
  // 份量（克）
  const [servingGrams, setServingGrams] = useState(100);
  // 目标餐食类型
  const [mealType, setMealType] = useState<MealType>(defaultMealType);

  const { addRecord } = useDietStore();
  const toast = useToast();

  // ---- 重置弹窗状态 ----
  const resetModal = useCallback(() => {
    setSearchQuery("");
    setResults([]);
    setIsSearching(false);
    setSearchError(null);
    setSelectedFood(null);
    setServingGrams(100);
    setMealType(defaultMealType);
  }, [defaultMealType]);

  useEffect(() => {
    if (isOpen) resetModal();
  }, [isOpen, resetModal]);

  // ---- 搜索食物 ----
  const handleSearch = useCallback(async (): Promise<void> => {
    const trimmed = searchQuery.trim();
    if (trimmed.length === 0) {
      setSearchError("请输入食物名称");
      return;
    }
    setIsSearching(true);
    setSearchError(null);
    setResults([]);
    try {
      const items = await searchFood(trimmed);
      setResults(items);
      if (items.length === 0) {
        setSearchError("未找到相关食物，请尝试其他关键词");
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "搜索失败";
      setSearchError(msg);
    } finally {
      setIsSearching(false);
    }
  }, [searchQuery]);

  // ---- 按份量换算营养 ----
  const computedNutrition = useMemo(() => {
    if (selectedFood === null) return null;
    const factor = servingGrams / 100;
    return {
      calories: Math.round(selectedFood.caloriesPer100g * factor),
      protein: Math.round(selectedFood.proteinPer100g * factor * 10) / 10,
      carbs: Math.round(selectedFood.carbsPer100g * factor * 10) / 10,
      fat: Math.round(selectedFood.fatPer100g * factor * 10) / 10,
    };
  }, [selectedFood, servingGrams]);

  // ---- 保存 ----
  const handleSave = useCallback(async (): Promise<void> => {
    if (selectedFood === null || computedNutrition === null) {
      toast.show({ title: "请先选择食物", status: "warning", placement: "top" });
      return;
    }

    const data: CreateDietRecord = {
      userId: "",
      foodName: selectedFood.name,
      calories: computedNutrition.calories,
      protein: computedNutrition.protein,
      carbs: computedNutrition.carbs,
      fat: computedNutrition.fat,
      mealType,
      timestamp: new Date().toISOString(),
    };

    try {
      await addRecord(data);
      toast.show({ title: "已添加 🍽️", status: "success", placement: "top", duration: 1500 });
      onSaved();
      onClose();
    } catch {
      // Store 已处理错误
    }
  }, [selectedFood, computedNutrition, mealType, addRecord, toast, onSaved, onClose]);

  return (
    <Modal isOpen={isOpen} onClose={onClose} size="full">
      <Modal.Content bg="coolGray.900" flex={1} marginTop="auto" borderBottomRadius={0} borderTopRadius="2xl" maxH="90%">
        {/* 头部 */}
        <Modal.Header bg="coolGray.900" borderBottomWidth={0}>
          <HStack alignItems="center" justifyContent="space-between" w="full">
            <Heading color="white" size="md">添加食物</Heading>
            <Pressable onPress={onClose} p={1}>
              <Icon as={MaterialIcons} name="close" size="sm" color="coolGray.400" />
            </Pressable>
          </HStack>
        </Modal.Header>

        <Modal.Body>
          <ScrollView showsVerticalScrollIndicator={false}>
            <VStack space={4}>
              {/* ---- 搜索栏 ---- */}
              <Input
                value={searchQuery}
                onChangeText={setSearchQuery}
                placeholder="搜索食物名称..."
                placeholderTextColor="coolGray.500"
                bg="coolGray.800"
                color="white"
                borderColor="coolGray.700"
                borderRadius="xl"
                fontSize="md"
                py={3}
                InputLeftElement={
                  <Icon as={MaterialIcons} name="search" size="sm" color="coolGray.400" ml={3} />
                }
                InputRightElement={
                  <Button
                    onPress={() => {
                      void handleSearch();
                    }}
                    isLoading={isSearching}
                    bg="blue.500"
                    borderRadius="lg"
                    mr={1.5}
                    py={1.5}
                    px={4}
                    _pressed={{ bg: "blue.600" }}
                  >
                    <Text color="white" fontSize="sm" fontWeight="bold">搜索</Text>
                  </Button>
                }
                returnKeyType="search"
                onSubmitEditing={() => {
                  void handleSearch();
                }}
              />

              {/* 搜索错误 */}
              {searchError !== null && (
                <Text color="red.400" fontSize="sm" textAlign="center">
                  {searchError}
                </Text>
              )}

              {/* ---- 搜索结果列表 ---- */}
              {results.length > 0 && selectedFood === null && (
                <Box>
                  <Text color="coolGray.400" fontSize="xs" mb={2}>
                    找到 {results.length} 个结果，点击选择
                  </Text>
                  <FlatList
                    data={results}
                    keyExtractor={(item: FoodSearchItem) => item.code}
                    scrollEnabled={false}
                    renderItem={({ item }: { item: FoodSearchItem }) => (
                      <Pressable
                        bg="coolGray.800"
                        borderRadius="lg"
                        px={4}
                        py={3}
                        mb={2}
                        _pressed={{ bg: "coolGray.700" }}
                        onPress={() => setSelectedFood(item)}
                      >
                        <HStack alignItems="center" justifyContent="space-between">
                          <VStack flex={1} mr={2}>
                            <Text color="white" fontSize="sm" fontWeight="medium" numberOfLines={1}>
                              {item.name}
                            </Text>
                            <Text color="coolGray.500" fontSize="xs">
                              {item.brand}
                            </Text>
                          </VStack>
                          <VStack alignItems="flex-end" space={0.5}>
                            <Text color="orange.400" fontSize="xs" fontWeight="bold">
                              {item.caloriesPer100g} kcal
                            </Text>
                            <Text color="coolGray.500" fontSize="2xs">
                              每 100g
                            </Text>
                          </VStack>
                        </HStack>
                      </Pressable>
                    )}
                  />
                </Box>
              )}

              {/* ---- 选中食物后的份量配置 ---- */}
              {selectedFood !== null && computedNutrition !== null && (
                <VStack space={4}>
                  {/* 选中食物信息 */}
                  <Pressable
                    bg="blue.500:alpha.10"
                    borderRadius="xl"
                    p={4}
                    borderWidth={1}
                    borderColor="blue.500:alpha.30"
                    onPress={() => setSelectedFood(null)}
                  >
                    <HStack alignItems="center" justifyContent="space-between">
                      <VStack>
                        <Text color="blue.300" fontSize="md" fontWeight="bold">
                          {selectedFood.name}
                        </Text>
                        <Text color="coolGray.400" fontSize="xs">
                          {selectedFood.brand} · 基准 {selectedFood.caloriesPer100g} kcal/100g
                        </Text>
                      </VStack>
                      <Icon as={MaterialIcons} name="edit" size="sm" color="coolGray.500" />
                    </HStack>
                  </Pressable>

                  {/* 份量输入 */}
                  <Box>
                    <Text color="coolGray.300" fontSize="sm" mb={2} fontWeight="medium">
                      份量
                    </Text>
                    <HStack alignItems="center" space={3}>
                      <Input
                        value={String(servingGrams)}
                        onChangeText={(text: string) => {
                          const num = parseInt(text, 10);
                          if (!isNaN(num) && num > 0) setServingGrams(num);
                          if (text === "") setServingGrams(0);
                        }}
                        keyboardType="number-pad"
                        bg="coolGray.800"
                        color="white"
                        borderColor="coolGray.700"
                        borderRadius="xl"
                        fontSize="lg"
                        textAlign="center"
                        w="100px"
                      />
                      <Text color="coolGray.300" fontSize="md" fontWeight="medium">克 (g)</Text>
                    </HStack>
                  </Box>

                  {/* 换算后的营养预览 */}
                  <Box bg="coolGray.800" borderRadius="xl" p={4}>
                    <Text color="coolGray.400" fontSize="xs" mb={3} fontWeight="medium">
                      营养预估 ({servingGrams}g)
                    </Text>
                    <HStack space={3} justifyContent="space-between">
                      <VStack alignItems="center" flex={1}>
                        <Text color="orange.400" fontSize="lg" fontWeight="extrabold">
                          {computedNutrition.calories}
                        </Text>
                        <Text color="coolGray.500" fontSize="2xs">kcal</Text>
                      </VStack>
                      <VStack alignItems="center" flex={1}>
                        <Text color="blue.400" fontSize="lg" fontWeight="extrabold">
                          {computedNutrition.protein}
                        </Text>
                        <Text color="coolGray.500" fontSize="2xs">蛋白 g</Text>
                      </VStack>
                      <VStack alignItems="center" flex={1}>
                        <Text color="violet.400" fontSize="lg" fontWeight="extrabold">
                          {computedNutrition.carbs}
                        </Text>
                        <Text color="coolGray.500" fontSize="2xs">碳水 g</Text>
                      </VStack>
                      <VStack alignItems="center" flex={1}>
                        <Text color="amber.400" fontSize="lg" fontWeight="extrabold">
                          {computedNutrition.fat}
                        </Text>
                        <Text color="coolGray.500" fontSize="2xs">脂肪 g</Text>
                      </VStack>
                    </HStack>
                  </Box>

                  {/* 餐食类型选择 */}
                  <Box>
                    <Text color="coolGray.300" fontSize="sm" mb={2} fontWeight="medium">
                      餐食类型
                    </Text>
                    <HStack space={2} flexWrap="wrap">
                      {MEAL_SECTIONS.map(({ type, label, color }) => (
                        <Pressable
                          key={type}
                          onPress={() => setMealType(type)}
                          bg={mealType === type ? `${color}:alpha.20` : "coolGray.800"}
                          borderRadius="full"
                          px={4}
                          py={2}
                          borderWidth={1}
                          borderColor={mealType === type ? color : "transparent"}
                        >
                          <Text color={mealType === type ? color : "coolGray.400"} fontSize="xs" fontWeight="bold">
                            {label}
                          </Text>
                        </Pressable>
                      ))}
                    </HStack>
                  </Box>

                  {/* 保存按钮 */}
                  <Button
                    onPress={() => {
                      void handleSave();
                    }}
                    bg="blue.500"
                    borderRadius="xl"
                    py={4}
                    _pressed={{ bg: "blue.600" }}
                  >
                    <HStack alignItems="center" space={2}>
                      <Icon as={MaterialIcons} name="save" size="sm" color="white" />
                      <Text color="white" fontWeight="bold" fontSize="md">
                        保存到{MEAL_LABEL_MAP[mealType]}
                      </Text>
                    </HStack>
                  </Button>
                </VStack>
              )}
            </VStack>
          </ScrollView>
        </Modal.Body>
      </Modal.Content>
    </Modal>
  );
}

// ============================================================
// 主屏幕组件
// ============================================================

export function DietScreen(): JSX.Element {
  // ---- 状态 ----
  const today = useMemo(() => format(new Date(), "yyyy-MM-dd"), []);
  const [selectedDate] = useState(today);
  const [isAddModalVisible, setIsAddModalVisible] = useState(false);
  const [modalMealType, setModalMealType] = useState<MealType>(MealType.Breakfast);

  // ---- Store ----
  const { records, totals, isLoading, error, fetchRecords, deleteRecord, clearError } =
    useDietStore();
  const toast = useToast();

  // ---- 加载数据 ----
  const loadData = useCallback(async (): Promise<void> => {
    await fetchRecords({ userId: "", date: selectedDate });
  }, [fetchRecords, selectedDate]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  // ---- 错误提示 ----
  useEffect(() => {
    if (error !== null) {
      toast.show({ title: error, status: "error", placement: "top", duration: 3000 });
      clearError();
    }
  }, [error, toast, clearError]);

  // ---- 按餐食类型分组 ----
  const recordsByMeal = useMemo(() => {
    const map = new Map<MealType, DietRecord[]>();
    for (const type of Object.values(MealType)) {
      map.set(type, []);
    }
    for (const r of records) {
      const list = map.get(r.mealType as MealType);
      if (list) list.push(r);
    }
    return map;
  }, [records]);

  // ---- 营养进度条数据 ----
  const nutritionBars = useMemo(
    () => createNutritionBars(totals).map((bar) => ({
      ...bar,
      current: totals[bar.key === "calories" ? "totalCalories" : bar.key === "protein" ? "totalProtein" : bar.key === "carbs" ? "totalCarbs" : "totalFat"] as number,
    })),
    [totals],
  );

  // ---- 删除确认 ----
  const handleDelete = useCallback(
    async (record: DietRecord): Promise<void> => {
      try {
        await deleteRecord(record.id);
        toast.show({ title: "已删除", status: "success", placement: "top", duration: 1500 });
      } catch {
        // Store 已处理错误
      }
    },
    [deleteRecord, toast],
  );

  // ---- 渲染 ----
  return (
    <ScrollView flex={1} bg="coolGray.900" _contentContainerStyle={{ pb: 8 }}>
      <VStack space={6} p={4}>
        {/* ---- 标题 ---- */}
        <Heading color="white" size="lg">
          饮食记录
        </Heading>
        <Text color="coolGray.400" fontSize="sm">
          {format(new Date(selectedDate), "yyyy年MM月dd日 EEEE", { locale: zhCN })}
        </Text>

        {/* ---- 加载状态 ---- */}
        {isLoading && records.length === 0 ? (
          <Box flex={1} justifyContent="center" alignItems="center" py={16}>
            <Spinner size="lg" color="blue.400" />
            <Text color="coolGray.400" mt={4}>加载中...</Text>
          </Box>
        ) : (
          <>
            {/* ---- 营养进度条 ---- */}
            <Box bg="coolGray.800" borderRadius="2xl" p={4}>
              <Text color="coolGray.300" fontSize="sm" fontWeight="bold" mb={3}>
                今日营养摄入
              </Text>
              <VStack space={3}>
                {nutritionBars.map((bar) => (
                  <NutritionProgressBar key={bar.label} {...bar} />
                ))}
              </VStack>
            </Box>

            <Divider bg="coolGray.700" />

            {/* ---- 四餐分区 ---- */}
            {MEAL_SECTIONS.map(({ type, label, icon, color }) => {
              const mealRecords = recordsByMeal.get(type) ?? [];

              return (
                <Box key={type}>
                  {/* 分区头部 */}
                  <HStack alignItems="center" justifyContent="space-between" mb={3}>
                    <HStack alignItems="center" space={2}>
                      <Box borderRadius="full" p={1.5} bg={`${color}:alpha.20`}>
                        <Icon as={MaterialIcons} name={icon} size="sm" color={color} />
                      </Box>
                      <Text color="white" fontWeight="bold" fontSize="md">
                        {label}
                      </Text>
                      {mealRecords.length > 0 && (
                        <Text color="coolGray.500" fontSize="xs">
                          ({mealRecords.reduce((s, r) => s + r.calories, 0)} kcal)
                        </Text>
                      )}
                    </HStack>
                    <Button
                      size="xs"
                      bg={`${color}:alpha.15`}
                      borderRadius="full"
                      px={3}
                      py={1}
                      _pressed={{ bg: `${color}:alpha.30` }}
                      onPress={() => { setModalMealType(type); setIsAddModalVisible(true); }}
                      leftIcon={
                        <Icon as={MaterialIcons} name="add" size="xs" color={color} />
                      }
                    >
                      <Text color={color} fontSize="xs" fontWeight="bold">添加</Text>
                    </Button>
                  </HStack>

                  {/* 食物列表 */}
                  {mealRecords.length === 0 ? (
                    <Box
                      bg="coolGray.800"
                      borderRadius="xl"
                      px={4}
                      py={6}
                      alignItems="center"
                      borderWidth={1}
                      borderColor="coolGray.700"
                      borderStyle="dashed"
                    >
                      <Text color="coolGray.600" fontSize="xs">
                        暂无{label}记录
                      </Text>
                    </Box>
                  ) : (
                    <VStack space={2}>
                      {mealRecords.map((record) => (
                        <FoodItem
                          key={record.id}
                          record={record}
                          onDelete={(r) => {
                            void handleDelete(r);
                          }}
                        />
                      ))}
                    </VStack>
                  )}
                </Box>
              );
            })}
          </>
        )}
      </VStack>

      {/* ---- 添加食物弹窗 ---- */}
      <AddFoodModal
        isOpen={isAddModalVisible}
        onClose={() => setIsAddModalVisible(false)}
        defaultMealType={modalMealType}
        onSaved={() => {
          void loadData();
        }}
      />
    </ScrollView>
  );
}

export default DietScreen;
