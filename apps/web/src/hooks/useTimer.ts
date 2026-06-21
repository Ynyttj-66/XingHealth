// XingHealth Web — 运动计时器 Hook
// 参照 apps/mobile/src/screens/WorkoutScreen.tsx 中已验证的实现

import { useState, useRef, useEffect, useCallback } from "react";

// ============================================================
// 类型
// ============================================================

export interface UseTimerReturn {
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

// ============================================================
// Hook
// ============================================================

const TIMER_TICK_MS = 1000;

export function useTimer(): UseTimerReturn {
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const startedAtRef = useRef<number | null>(null);

  // 组件卸载时清理
  useEffect(() => {
    return () => {
      if (intervalRef.current !== null) {
        clearInterval(intervalRef.current);
      }
    };
  }, []);

  // 开始计时
  const start = useCallback((): void => {
    if (isRunning) return;
    // 记录启动时间戳（补偿已过时间，避免暂停后继续时跳跃）
    startedAtRef.current = Date.now() - elapsedSeconds * 1000;
    setIsRunning(true);

    intervalRef.current = setInterval(() => {
      if (startedAtRef.current === null) return;
      const diff = Math.floor((Date.now() - startedAtRef.current) / 1000);
      setElapsedSeconds(diff);
    }, TIMER_TICK_MS);
  }, [isRunning, elapsedSeconds]);

  // 停止计时
  const stop = useCallback((): void => {
    if (intervalRef.current !== null) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    setIsRunning(false);
  }, []);

  // 重置计时器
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
export function formatDuration(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

/** 秒数 → 分钟（保留一位小数） */
export function secondsToMinutes(totalSeconds: number): number {
  return Math.round((totalSeconds / 60) * 10) / 10;
}
