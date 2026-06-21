import { useEffect } from "react";
import { Link } from "react-router-dom";
import { useHealthStore } from "../store/healthStore";
import {
  Activity,
  UtensilsCrossed,
  Moon,
  Flame,
  TrendingUp,
  Target,
} from "lucide-react";

export function Dashboard() {
  const { profile, workouts, diets, sleeps, totals, loading, error, fetchDashboardData } =
    useHealthStore();

  useEffect(() => {
    void fetchDashboardData();
  }, [fetchDashboardData]);

  // 今日汇总计算
  const today = new Date().toISOString().split("T")[0];
  const todayWorkouts = workouts.filter((w) => w.timestamp.startsWith(today ?? ""));
  const todayDiets = diets.filter((d) => d.timestamp.startsWith(today ?? ""));
  const todaySleeps = sleeps.filter((s) => s.startTime.startsWith(today ?? ""));

  const totalCaloriesBurned = todayWorkouts.reduce((sum, w) => sum + w.calories, 0);
  const totalCaloriesEaten = todayDiets.reduce((sum, d) => sum + d.calories, 0);
  const totalWorkoutMinutes = todayWorkouts.reduce((sum, w) => sum + w.duration, 0);

  const STATS = [
    {
      label: "今日消耗",
      value: `${Math.round(totalCaloriesBurned)}`,
      unit: "kcal",
      icon: Flame,
      gradient: "from-orange-500/20 to-red-500/10",
      textColor: "text-orange-400",
    },
    {
      label: "今日摄入",
      value: `${Math.round(totalCaloriesEaten)}`,
      unit: "kcal",
      icon: UtensilsCrossed,
      gradient: "from-emerald-500/20 to-teal-500/10",
      textColor: "text-emerald-400",
    },
    {
      label: "运动时长",
      value: `${totalWorkoutMinutes}`,
      unit: "分钟",
      icon: Activity,
      gradient: "from-brand-500/20 to-cyan-500/10",
      textColor: "text-brand-400",
    },
    {
      label: "睡眠记录",
      value: `${todaySleeps.length}`,
      unit: "条",
      icon: Moon,
      gradient: "from-violet-500/20 to-purple-500/10",
      textColor: "text-violet-400",
    },
  ];

  // 本周运动次数
  const weekStart = new Date();
  weekStart.setDate(weekStart.getDate() - weekStart.getDay());
  weekStart.setHours(0, 0, 0, 0);
  const thisWeekWorkouts = workouts.filter(
    (w) => new Date(w.timestamp) >= weekStart,
  );
  const weeklyWorkoutCount = thisWeekWorkouts.length;

  // 昨晚睡眠时长
  const lastSleep = sleeps[0];
  const lastSleepHours =
    lastSleep
      ? (new Date(lastSleep.endTime).getTime() -
          new Date(lastSleep.startTime).getTime()) /
        3600000
      : null;

  // ---- 加载状态 ----
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <div className="animate-spin h-10 w-10 border-4 border-brand-500 border-t-transparent rounded-full mx-auto mb-4" />
          <p className="text-surface-400">加载中...</p>
        </div>
      </div>
    );
  }

  // ---- 错误状态 ----
  if (error !== null) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <p className="text-red-400 mb-2">加载失败</p>
          <p className="text-sm text-surface-500 mb-4">{error}</p>
          <button onClick={() => void fetchDashboardData()} className="btn-primary">
            重试
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* 欢迎横幅 */}
      <div className="card bg-gradient-to-r from-brand-500/10 via-brand-500/5 to-transparent border-brand-500/20">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-extrabold">
              你好，{profile?.name ?? "用户"} 👋
            </h1>
            <p className="mt-1 text-surface-400">继续你的健康旅程</p>
          </div>
          <div className="hidden sm:flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-500">
            <TrendingUp className="h-7 w-7 text-white" />
          </div>
        </div>
      </div>

      {/* 统计卡片网格 */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {STATS.map((stat) => (
          <div key={stat.label} className={`card bg-gradient-to-br ${stat.gradient}`}>
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-medium text-surface-400">{stat.label}</span>
              <stat.icon className={`h-5 w-5 ${stat.textColor}`} />
            </div>
            <div className="flex items-baseline gap-1">
              <span className="text-3xl font-extrabold text-surface-50">{stat.value}</span>
              <span className="text-sm text-surface-500">{stat.unit}</span>
            </div>
          </div>
        ))}
      </div>

      {/* 目标进度（P6） */}
      {profile &&
        (profile.dailyCalorieGoal ||
          profile.dailyProteinGoal ||
          profile.weeklyWorkoutGoal ||
          profile.dailySleepGoalHours) && (
          <div className="card">
            <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
              <Target className="h-5 w-5 text-emerald-400" />
              目标进度
            </h2>
            <div className="grid gap-4 sm:grid-cols-2">
              {/* 卡路里目标 */}
              {profile.dailyCalorieGoal && (
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-surface-400">今日摄入</span>
                    <span className="text-surface-300">
                      {Math.round(totalCaloriesEaten)} / {profile.dailyCalorieGoal} kcal
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-surface-700 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all ${
                        totalCaloriesEaten > profile.dailyCalorieGoal
                          ? "bg-red-500"
                          : "bg-emerald-500"
                      }`}
                      style={{
                        width: `${Math.min(100, (totalCaloriesEaten / profile.dailyCalorieGoal) * 100)}%`,
                      }}
                    />
                  </div>
                </div>
              )}

              {/* 蛋白质目标 */}
              {profile.dailyProteinGoal && (
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-surface-400">今日蛋白质</span>
                    <span className="text-surface-300">
                      {Math.round(totals.totalProtein)} / {profile.dailyProteinGoal} g
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-surface-700 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-blue-500 transition-all"
                      style={{
                        width: `${Math.min(100, (totals.totalProtein / profile.dailyProteinGoal) * 100)}%`,
                      }}
                    />
                  </div>
                </div>
              )}

              {/* 运动目标 */}
              {profile.weeklyWorkoutGoal && (
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-surface-400">本周运动</span>
                    <span className="text-surface-300">
                      {weeklyWorkoutCount} / {profile.weeklyWorkoutGoal} 次
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-surface-700 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-brand-500 transition-all"
                      style={{
                        width: `${Math.min(100, (weeklyWorkoutCount / profile.weeklyWorkoutGoal) * 100)}%`,
                      }}
                    />
                  </div>
                </div>
              )}

              {/* 睡眠目标 */}
              {profile.dailySleepGoalHours && lastSleepHours !== null && (
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-surface-400">昨晚睡眠</span>
                    <span className="text-surface-300">
                      {lastSleepHours.toFixed(1)} / {profile.dailySleepGoalHours} 小时
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-surface-700 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all ${
                        lastSleepHours >= profile.dailySleepGoalHours
                          ? "bg-violet-500"
                          : "bg-amber-500"
                      }`}
                      style={{
                        width: `${Math.min(100, (lastSleepHours / profile.dailySleepGoalHours) * 100)}%`,
                      }}
                    />
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

      {/* 快捷入口 */}
      <div className="grid gap-4 sm:grid-cols-3">
        {[
          { to: "/workout", label: "记录运动", icon: Activity, color: "bg-brand-500" },
          { to: "/diet", label: "记录饮食", icon: UtensilsCrossed, color: "bg-emerald-500" },
          { to: "/sleep", label: "记录睡眠", icon: Moon, color: "bg-violet-500" },
        ].map((item) => (
          <Link
            key={item.to}
            to={item.to}
            className="card flex items-center gap-4 hover:scale-[1.02] transition-transform cursor-pointer"
          >
            <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${item.color}`}>
              <item.icon className="h-5 w-5 text-white" />
            </div>
            <span className="font-semibold text-surface-200">{item.label}</span>
          </Link>
        ))}
      </div>

      {/* 最近记录 */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* 最近运动 */}
        <div className="card">
          <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
            <Activity className="h-5 w-5 text-brand-400" />
            最近运动
          </h2>
          {workouts.length === 0 ? (
            <p className="text-sm text-surface-500">暂无运动记录</p>
          ) : (
            <ul className="space-y-3">
              {workouts.slice(0, 5).map((w) => (
                <li key={w.id} className="flex items-center justify-between py-2 border-b border-surface-800 last:border-0">
                  <div>
                    <p className="text-sm font-medium">{w.type}</p>
                    <p className="text-xs text-surface-500">{new Date(w.timestamp).toLocaleDateString("zh-CN")}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold">{w.calories} kcal</p>
                    <p className="text-xs text-surface-500">{w.duration} 分钟</p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* 最近饮食 */}
        <div className="card">
          <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
            <UtensilsCrossed className="h-5 w-5 text-emerald-400" />
            最近饮食
          </h2>
          {diets.length === 0 ? (
            <p className="text-sm text-surface-500">暂无饮食记录</p>
          ) : (
            <ul className="space-y-3">
              {diets.slice(0, 5).map((d) => (
                <li key={d.id} className="flex items-center justify-between py-2 border-b border-surface-800 last:border-0">
                  <div>
                    <p className="text-sm font-medium">{d.foodName}</p>
                    <p className="text-xs text-surface-500">
                      {d.mealType} · {new Date(d.timestamp).toLocaleDateString("zh-CN")}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold">{d.calories} kcal</p>
                    <p className="text-xs text-surface-500">
                      P: {d.protein}g · C: {d.carbs}g · F: {d.fat}g
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
