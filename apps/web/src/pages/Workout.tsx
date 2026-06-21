import { useState } from "react";
import { useHealthStore } from "../store/healthStore";
import { useAuthStore } from "../store/authStore";
import { useTimer, formatDuration, secondsToMinutes } from "../hooks/useTimer";
import { estimateCalories } from "../lib/calorieEstimator";
import {
  Activity,
  Plus,
  Trash2,
  Play,
  Square,
  RotateCcw,
  Flame,
  Clock,
} from "lucide-react";
import { WorkoutType } from "@xing-health/shared";

// ============================================================
// 常量
// ============================================================

const WORKOUT_TYPE_LABELS: Record<WorkoutType, string> = {
  [WorkoutType.Running]: "跑步",
  [WorkoutType.Cycling]: "骑行",
  [WorkoutType.Swimming]: "游泳",
  [WorkoutType.Walking]: "步行",
  [WorkoutType.Yoga]: "瑜伽",
  [WorkoutType.Strength]: "力量训练",
  [WorkoutType.HIIT]: "HIIT",
  [WorkoutType.Pilates]: "普拉提",
  [WorkoutType.Dance]: "舞蹈",
  [WorkoutType.Other]: "其他",
};

// ============================================================
// 组件
// ============================================================

export function Workout() {
  const { workouts, addWorkout, removeWorkout, loading, error, clearError } =
    useHealthStore();
  const { profile } = useAuthStore();

  // ---- 计时器 ----
  const { elapsedSeconds, isRunning, start, stop, reset } = useTimer();

  // ---- 表单状态 ----
  const [selectedType, setSelectedType] = useState<WorkoutType>(
    WorkoutType.Running,
  );
  const [calories, setCalories] = useState<number | "">("");
  const [showForm, setShowForm] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  // ---- 停止计时：自动估算卡路里 ----
  const handleStop = () => {
    stop();
    if (profile?.weight && elapsedSeconds > 0) {
      const estimated = estimateCalories(
        selectedType,
        secondsToMinutes(elapsedSeconds),
        profile.weight,
      );
      setCalories(estimated);
    }
  };

  // ---- 提交 ----
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    if (elapsedSeconds === 0) {
      setSubmitError("请先开始计时");
      return;
    }

    try {
      await addWorkout({
        type: selectedType,
        duration: secondsToMinutes(elapsedSeconds),
        calories: calories === "" ? 0 : calories,
        timestamp: new Date().toISOString(),
      });
      // 重置
      reset();
      setCalories("");
      setSelectedType(WorkoutType.Running);
      setShowForm(false);
    } catch {
      setSubmitError(error ?? "保存失败");
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await removeWorkout(id);
    } catch {
      // 错误由 store 管理
    }
  };

  return (
    <div className="space-y-6">
      {/* ---- 头部 ---- */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold flex items-center gap-2">
            <Activity className="h-7 w-7 text-brand-400" />
            运动记录
          </h1>
          <p className="text-surface-400 mt-1">记录每一次挥洒汗水的时刻</p>
        </div>
        <button
          onClick={() => {
            setShowForm(!showForm);
            setSubmitError(null);
            clearError();
            if (isRunning) stop();
          }}
          disabled={loading}
          className="btn-primary"
        >
          <Plus className="h-4 w-4" />
          新增
        </button>
      </div>

      {/* 全局错误 */}
      {error && (
        <div className="rounded-lg bg-red-500/10 border border-red-500/20 px-4 py-3 text-sm text-red-400">
          {error}
        </div>
      )}

      {/* ---- 计时器卡片 ---- */}
      {showForm && (
        <div className="card space-y-6">
          {/* 运动类型选择 */}
          <div>
            <label className="block text-sm font-medium text-surface-300 mb-2">
              运动类型
            </label>
            <select
              value={selectedType}
              onChange={(e) => {
                setSelectedType(e.target.value as WorkoutType);
                if (elapsedSeconds > 0) {
                  // 切换类型时重新估算
                  if (profile?.weight) {
                    setCalories(
                      estimateCalories(
                        e.target.value,
                        secondsToMinutes(elapsedSeconds),
                        profile.weight,
                      ),
                    );
                  }
                }
              }}
              disabled={isRunning}
              className="input-field"
            >
              {Object.entries(WORKOUT_TYPE_LABELS).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </div>

          {/* 计时显示 */}
          <div
            className={`text-center py-8 rounded-2xl border-2 transition-colors ${
              isRunning
                ? "bg-brand-500/5 border-brand-500/30"
                : elapsedSeconds > 0
                  ? "bg-emerald-500/5 border-emerald-500/20"
                  : "bg-surface-800/50 border-surface-700"
            }`}
          >
            {/* 运动图标 */}
            <div className="mb-4">
              <div className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-brand-500/10">
                <Activity
                  className={`h-8 w-8 ${isRunning ? "text-brand-400 animate-pulse" : "text-surface-400"}`}
                />
              </div>
            </div>

            {/* 时间 */}
            <p
              className={`text-6xl font-bold font-mono tracking-wider ${
                isRunning ? "text-brand-400" : "text-white"
              }`}
            >
              {formatDuration(elapsedSeconds)}
            </p>
            <p className="text-sm text-surface-500 mt-2">
              {isRunning
                ? "运动中..."
                : elapsedSeconds > 0
                  ? "运动已停止"
                  : "准备开始"}
            </p>

            {/* 控制按钮 */}
            <div className="flex items-center justify-center gap-4 mt-6">
              {!isRunning ? (
                <button
                  onClick={start}
                  className="inline-flex items-center gap-2 rounded-xl bg-brand-500 px-8 py-3 text-white font-bold hover:bg-brand-600 transition-colors"
                >
                  <Play className="h-5 w-5" />
                  {elapsedSeconds > 0 ? "继续" : "开始"}
                </button>
              ) : (
                <button
                  onClick={handleStop}
                  className="inline-flex items-center gap-2 rounded-xl bg-red-500 px-8 py-3 text-white font-bold hover:bg-red-600 transition-colors"
                >
                  <Square className="h-5 w-5" />
                  停止
                </button>
              )}

              {elapsedSeconds > 0 && !isRunning && (
                <button
                  onClick={reset}
                  className="inline-flex items-center gap-2 rounded-xl border border-surface-600 px-6 py-3 text-surface-300 font-bold hover:bg-surface-800 transition-colors"
                >
                  <RotateCcw className="h-5 w-5" />
                  重置
                </button>
              )}
            </div>
          </div>

          {/* 运动摘要 */}
          {elapsedSeconds > 0 && !isRunning && (
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="flex items-center gap-3 rounded-xl bg-surface-800/50 px-4 py-3">
                <Clock className="h-5 w-5 text-brand-400" />
                <div>
                  <p className="text-xs text-surface-500">运动时长</p>
                  <p className="text-lg font-bold">
                    {secondsToMinutes(elapsedSeconds)} 分钟
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3 rounded-xl bg-surface-800/50 px-4 py-3">
                <Flame className="h-5 w-5 text-orange-400" />
                <div>
                  <p className="text-xs text-surface-500">消耗卡路里</p>
                  <p className="text-lg font-bold">
                    {calories === "" ? "—" : `${calories} kcal`}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* 卡路里输入（可手动覆写） */}
          {elapsedSeconds > 0 && !isRunning && (
            <div>
              <label className="block text-sm font-medium text-surface-300 mb-2">
                卡路里消耗 (kcal)
              </label>
              <input
                type="number"
                value={calories}
                onChange={(e) =>
                  setCalories(e.target.value ? Number(e.target.value) : "")
                }
                className="input-field"
                placeholder="自动估算值，可手动修改"
                min={0}
              />
              {profile?.weight && (
                <p className="text-xs text-surface-600 mt-1">
                  基于体重 {profile.weight}kg 和 MET 值自动估算
                </p>
              )}
            </div>
          )}

          {/* 提交 */}
          {elapsedSeconds > 0 && !isRunning && (
            <form onSubmit={handleSubmit}>
              {submitError && (
                <div className="rounded-lg bg-red-500/10 border border-red-500/20 px-4 py-3 text-sm text-red-400 mb-4">
                  {submitError}
                </div>
              )}
              <div className="flex gap-2">
                <button
                  type="submit"
                  disabled={loading}
                  className="btn-primary flex items-center gap-2"
                >
                  {loading ? "保存中..." : "保存记录"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowForm(false);
                    reset();
                    setCalories("");
                  }}
                  className="btn-secondary"
                >
                  取消
                </button>
              </div>
            </form>
          )}
        </div>
      )}

      {/* 加载指示器 */}
      {loading && (
        <div className="flex justify-center py-4">
          <div className="animate-spin h-6 w-6 border-2 border-brand-500 border-t-transparent rounded-full" />
        </div>
      )}

      {/* ---- 历史记录列表 ---- */}
      {!loading && workouts.length === 0 ? (
        <div className="card text-center py-16">
          <Activity className="h-12 w-12 mx-auto text-surface-600 mb-4" />
          <p className="text-surface-500">还没有运动记录</p>
          <p className="text-sm text-surface-600 mt-1">点击"新增"开始记录</p>
        </div>
      ) : (
        <div className="grid gap-4">
          {workouts.map((w) => (
            <div
              key={w.id}
              className="card flex items-center justify-between"
            >
              <div className="flex items-center gap-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-500/10">
                  <Activity className="h-5 w-5 text-brand-400" />
                </div>
                <div>
                  <p className="font-semibold">
                    {WORKOUT_TYPE_LABELS[w.type as WorkoutType] ?? w.type}
                  </p>
                  <p className="text-xs text-surface-500">
                    {new Date(w.timestamp).toLocaleString("zh-CN")}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-6">
                <div className="text-right">
                  <p className="text-sm font-semibold">{w.duration} 分钟</p>
                  <p className="text-xs text-surface-500">{w.calories} kcal</p>
                </div>
                <button
                  onClick={() => void handleDelete(w.id)}
                  disabled={loading}
                  className="p-2 rounded-lg hover:bg-red-500/10 text-surface-500 hover:text-red-400 transition-colors"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
