// XingHealth Mobile — 时间轮盘选择器
// 仿 iOS 风格的双列滚动轮盘：小时 | 分钟

import { useRef, useCallback, useEffect, useState } from "react";
import {
  Box,
  HStack,
  Text,
  FlatList,
  Pressable,
} from "native-base";
import { Dimensions, NativeSyntheticEvent, NativeScrollEvent } from "react-native";

// ============================================================
// 常量
// ============================================================

const ITEM_HEIGHT = 48;
const VISIBLE_ITEMS = 5;
const WHEEL_HEIGHT = ITEM_HEIGHT * VISIBLE_ITEMS;

const HOURS = Array.from({ length: 24 }, (_, i) => i);
const MINUTES = Array.from({ length: 12 }, (_, i) => i * 5); // 0, 5, 10, ..., 55

// ============================================================
// Props
// ============================================================

interface TimeWheelProps {
  /** 初始小时 (0–23) */
  initialHour: number;
  /** 初始分钟 (0–55，步长 5) */
  initialMinute: number;
  /** 值变化回调 */
  onValueChange: (hour: number, minute: number) => void;
}

// ============================================================
// 单个滚轮
// ============================================================

interface SingleWheelProps {
  data: number[];
  initialValue: number;
  formatLabel: (val: number) => string;
  onIndexChange: (value: number) => void;
}

function SingleWheel({ data, initialValue, formatLabel, onIndexChange }: SingleWheelProps): JSX.Element {
  const initialIndex = data.indexOf(initialValue);
  const safeIndex = initialIndex >= 0 ? initialIndex : 0;

  const listRef = useRef<FlatList<number>>(null);
  const [selectedIndex, setSelectedIndex] = useState(safeIndex);

  // 初始滚动到默认值（带 padding 偏移）
  useEffect(() => {
    const timer = setTimeout(() => {
      listRef.current?.scrollToIndex({
        index: safeIndex,
        animated: false,
        viewPosition: 0.5,
      });
    }, 100);
    return () => clearTimeout(timer);
  }, [safeIndex]);

  // 滚动结束 → 吸附到最近项
  const handleScrollEnd = useCallback(
    (e: NativeSyntheticEvent<NativeScrollEvent>) => {
      const offsetY = e.nativeEvent.contentOffset.y;
      const index = Math.round(offsetY / ITEM_HEIGHT);
      const clamped = Math.max(0, Math.min(index, data.length - 1));
      setSelectedIndex(clamped);
      onIndexChange(data[clamped] ?? data[0] ?? 0);

      // 吸附滚动
      listRef.current?.scrollToIndex({
        index: clamped,
        animated: true,
        viewPosition: 0.5,
      });
    },
    [data, onIndexChange],
  );

  const renderItem = useCallback(
    ({ item, index: i }: { item: number; index: number }) => {
      const isCenter = i === selectedIndex;
      return (
        <Box
          h={`${ITEM_HEIGHT}px`}
          alignItems="center"
          justifyContent="center"
        >
          <Text
            color={isCenter ? "white" : "coolGray.500"}
            fontSize={isCenter ? "xl" : "md"}
            fontWeight={isCenter ? "extrabold" : "normal"}
            fontFamily="monospace"
          >
            {formatLabel(item)}
          </Text>
        </Box>
      );
    },
    [selectedIndex],
  );

  return (
    <Box w="80px" h={`${WHEEL_HEIGHT}px`} overflow="hidden">
      <FlatList
        ref={listRef}
        data={data}
        keyExtractor={(item: number) => String(item)}
        renderItem={renderItem}
        showsVerticalScrollIndicator={false}
        snapToInterval={ITEM_HEIGHT}
        decelerationRate="fast"
        onMomentumScrollEnd={handleScrollEnd}
        onScrollEndDrag={handleScrollEnd}
        getItemLayout={(_data: unknown, index: number) => ({
          length: ITEM_HEIGHT,
          offset: ITEM_HEIGHT * index,
          index,
        })}
        contentContainerStyle={{
          paddingVertical: ITEM_HEIGHT * Math.floor(VISIBLE_ITEMS / 2),
        }}
        initialNumToRender={24}
        maxToRenderPerBatch={24}
      />
    </Box>
  );
}

// ============================================================
// 主组件：双列轮盘
// ============================================================

export function TimeWheel({ initialHour, initialMinute, onValueChange }: TimeWheelProps): JSX.Element {
  const [hour, setHour] = useState(initialHour);
  const [minute, setMinute] = useState(initialMinute);

  const handleHourChange = useCallback(
    (h: number) => {
      setHour(h);
      onValueChange(h, minute);
    },
    [minute, onValueChange],
  );

  const handleMinuteChange = useCallback(
    (m: number) => {
      setMinute(m);
      onValueChange(hour, m);
    },
    [hour, onValueChange],
  );

  const formatHour = (h: number) => String(h).padStart(2, "0");
  const formatMinute = (m: number) => String(m).padStart(2, "0");

  return (
    <HStack
      alignItems="center"
      justifyContent="center"
      space={1}
      bg="coolGray.800"
      borderRadius="3xl"
      py={4}
      px={2}
    >
      {/* 小时轮盘 */}
      <SingleWheel
        data={HOURS}
        initialValue={initialHour}
        formatLabel={formatHour}
        onIndexChange={handleHourChange}
      />

      {/* 冒号分隔符 */}
      <Text color="white" fontSize="3xl" fontWeight="extrabold" fontFamily="monospace">
        :
      </Text>

      {/* 分钟轮盘 */}
      <SingleWheel
        data={MINUTES}
        initialValue={initialMinute}
        formatLabel={formatMinute}
        onIndexChange={handleMinuteChange}
      />
    </HStack>
  );
}

export default TimeWheel;
