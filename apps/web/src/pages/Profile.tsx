import { useState, useEffect } from "react";
import { useHealthStore } from "../store/healthStore";
import { User, Save, Target } from "lucide-react";
import { Gender } from "@xing-health/shared";

export function Profile() {
  const { profile, updateProfile, loading, error } = useHealthStore();

  const [form, setForm] = useState({
    name: "",
    age: 25,
    height: 170,
    weight: 65,
    gender: Gender.Other,
  });

  const [goals, setGoals] = useState({
    dailyCalorieGoal: undefined as number | undefined,
    dailyProteinGoal: undefined as number | undefined,
    dailyCarbsGoal: undefined as number | undefined,
    dailyFatGoal: undefined as number | undefined,
    weeklyWorkoutGoal: undefined as number | undefined,
    dailySleepGoalHours: undefined as number | undefined,
  });

  const [saved, setSaved] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  // 从 profile 同步到本地表单
  useEffect(() => {
    if (profile) {
      setForm({
        name: profile.name ?? "",
        age: profile.age ?? 25,
        height: profile.height ?? 170,
        weight: profile.weight ?? 65,
        gender: profile.gender ?? Gender.Other,
      });
      setGoals({
        dailyCalorieGoal: profile.dailyCalorieGoal,
        dailyProteinGoal: profile.dailyProteinGoal,
        dailyCarbsGoal: profile.dailyCarbsGoal,
        dailyFatGoal: profile.dailyFatGoal,
        weeklyWorkoutGoal: profile.weeklyWorkoutGoal,
        dailySleepGoalHours: profile.dailySleepGoalHours,
      });
    }
  }, [profile]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    try {
      await updateProfile({
        ...form,
        ...goals,
      });
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch {
      setSubmitError(error ?? "保存失败");
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold flex items-center gap-2">
          <User className="h-7 w-7 text-amber-400" />
          个人档案
        </h1>
        <p className="text-surface-400 mt-1">管理你的健康基础信息与目标</p>
      </div>

      {/* 错误 */}
      {error && (
        <div className="rounded-lg bg-red-500/10 border border-red-500/20 px-4 py-3 text-sm text-red-400 max-w-2xl">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="card max-w-2xl space-y-6">
        {/* 头像占位 */}
        <div className="flex items-center gap-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-surface-700">
            <User className="h-8 w-8 text-surface-400" />
          </div>
          <div>
            <p className="font-semibold">{profile?.name ?? "设置你的档案"}</p>
            <p className="text-sm text-surface-500">这些数据用于个性化健康分析</p>
          </div>
        </div>

        {/* 基础信息 */}
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-sm font-medium text-surface-300 mb-1">
              姓名
            </label>
            <input
              type="text"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="input-field"
              placeholder="你的名字"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-surface-300 mb-1">
              性别
            </label>
            <select
              value={form.gender}
              onChange={(e) => setForm({ ...form, gender: e.target.value as Gender })}
              className="input-field"
            >
              <option value={Gender.Male}>男</option>
              <option value={Gender.Female}>女</option>
              <option value={Gender.Other}>其他</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-surface-300 mb-1">
              年龄
            </label>
            <input
              type="number"
              value={form.age}
              onChange={(e) => setForm({ ...form, age: Number(e.target.value) })}
              className="input-field"
              min={1}
              max={150}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-surface-300 mb-1">
              身高 (cm)
            </label>
            <input
              type="number"
              value={form.height}
              onChange={(e) => setForm({ ...form, height: Number(e.target.value) })}
              className="input-field"
              min={50}
              max={300}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-surface-300 mb-1">
              体重 (kg)
            </label>
            <input
              type="number"
              value={form.weight}
              onChange={(e) => setForm({ ...form, weight: Number(e.target.value) })}
              className="input-field"
              min={20}
              max={500}
              step={0.1}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-surface-300 mb-1">
              BMI
            </label>
            <div className="input-field bg-surface-800/50 text-surface-400 cursor-not-allowed flex items-center">
              {form.height > 0 && form.weight > 0
                ? (form.weight / ((form.height / 100) ** 2)).toFixed(1)
                : "—"}
            </div>
          </div>
        </div>

        {/* 健康目标（P6） */}
        <div className="border-t border-surface-800 pt-6">
          <h2 className="text-lg font-bold flex items-center gap-2 mb-4">
            <Target className="h-5 w-5 text-emerald-400" />
            健康目标
          </h2>
          <p className="text-xs text-surface-500 mb-4">设定你的每日和每周健康目标</p>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-medium text-surface-300 mb-1">
                每日卡路里目标 (kcal)
              </label>
              <input
                type="number"
                value={goals.dailyCalorieGoal ?? ""}
                onChange={(e) =>
                  setGoals({
                    ...goals,
                    dailyCalorieGoal: e.target.value ? Number(e.target.value) : undefined,
                  })
                }
                className="input-field"
                placeholder="例：2000"
                min={0}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-surface-300 mb-1">
                每日蛋白质目标 (g)
              </label>
              <input
                type="number"
                value={goals.dailyProteinGoal ?? ""}
                onChange={(e) =>
                  setGoals({
                    ...goals,
                    dailyProteinGoal: e.target.value ? Number(e.target.value) : undefined,
                  })
                }
                className="input-field"
                placeholder="例：60"
                min={0}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-surface-300 mb-1">
                每日碳水目标 (g)
              </label>
              <input
                type="number"
                value={goals.dailyCarbsGoal ?? ""}
                onChange={(e) =>
                  setGoals({
                    ...goals,
                    dailyCarbsGoal: e.target.value ? Number(e.target.value) : undefined,
                  })
                }
                className="input-field"
                placeholder="例：250"
                min={0}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-surface-300 mb-1">
                每日脂肪目标 (g)
              </label>
              <input
                type="number"
                value={goals.dailyFatGoal ?? ""}
                onChange={(e) =>
                  setGoals({
                    ...goals,
                    dailyFatGoal: e.target.value ? Number(e.target.value) : undefined,
                  })
                }
                className="input-field"
                placeholder="例：65"
                min={0}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-surface-300 mb-1">
                每周运动目标 (次)
              </label>
              <input
                type="number"
                value={goals.weeklyWorkoutGoal ?? ""}
                onChange={(e) =>
                  setGoals({
                    ...goals,
                    weeklyWorkoutGoal: e.target.value ? Number(e.target.value) : undefined,
                  })
                }
                className="input-field"
                placeholder="例：5"
                min={0}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-surface-300 mb-1">
                每日睡眠目标 (小时)
              </label>
              <input
                type="number"
                value={goals.dailySleepGoalHours ?? ""}
                onChange={(e) =>
                  setGoals({
                    ...goals,
                    dailySleepGoalHours: e.target.value ? Number(e.target.value) : undefined,
                  })
                }
                className="input-field"
                placeholder="例：8"
                min={0}
                max={24}
                step={0.5}
              />
            </div>
          </div>
        </div>

        {/* 提交 */}
        <div className="flex items-center gap-3 pt-2 border-t border-surface-800">
          <button type="submit" disabled={loading} className="btn-primary">
            <Save className="h-4 w-4" />
            {loading ? "保存中..." : "保存档案"}
          </button>
          {submitError && (
            <span className="text-sm text-red-400">{submitError}</span>
          )}
          {saved && !submitError && (
            <span className="text-sm text-emerald-400 animate-pulse">✓ 已保存</span>
          )}
        </div>
      </form>
    </div>
  );
}
