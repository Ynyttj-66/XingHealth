import { useState } from "react";
import { useHealthStore } from "../store/healthStore";
import { Activity, Plus, Trash2 } from "lucide-react";
import { WorkoutType } from "@xing-health/shared";

export function Workout() {
  const { workouts, addWorkout, removeWorkout } = useHealthStore();
  const [showForm, setShowForm] = useState(false);

  const [form, setForm] = useState({
    type: WorkoutType.Running,
    duration: 30,
    calories: 300,
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    addWorkout({
      id: crypto.randomUUID(),
      userId: "",
      type: form.type as WorkoutType,
      duration: form.duration,
      calories: form.calories,
      timestamp: new Date().toISOString(),
    });
    setShowForm(false);
  };

  return (
    <div className="space-y-6">
      {/* 头部 */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold flex items-center gap-2">
            <Activity className="h-7 w-7 text-brand-400" />
            运动记录
          </h1>
          <p className="text-surface-400 mt-1">记录每一次挥洒汗水的时刻</p>
        </div>
        <button onClick={() => setShowForm(!showForm)} className="btn-primary">
          <Plus className="h-4 w-4" />
          新增
        </button>
      </div>

      {/* 新增表单 */}
      {showForm && (
        <div className="card">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className="block text-sm font-medium text-surface-300 mb-1">
                  运动类型
                </label>
                <select
                  value={form.type}
                  onChange={(e) => setForm({ ...form, type: e.target.value as WorkoutType })}
                  className="input-field"
                >
                  {Object.values(WorkoutType).map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-surface-300 mb-1">
                  时长（分钟）
                </label>
                <input
                  type="number"
                  value={form.duration}
                  onChange={(e) => setForm({ ...form, duration: Number(e.target.value) })}
                  className="input-field"
                  min={1}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-surface-300 mb-1">
                  消耗卡路里
                </label>
                <input
                  type="number"
                  value={form.calories}
                  onChange={(e) => setForm({ ...form, calories: Number(e.target.value) })}
                  className="input-field"
                  min={0}
                />
              </div>
            </div>
            <div className="flex gap-2">
              <button type="submit" className="btn-primary">保存</button>
              <button type="button" onClick={() => setShowForm(false)} className="btn-secondary">
                取消
              </button>
            </div>
          </form>
        </div>
      )}

      {/* 记录列表 */}
      {workouts.length === 0 ? (
        <div className="card text-center py-16">
          <Activity className="h-12 w-12 mx-auto text-surface-600 mb-4" />
          <p className="text-surface-500">还没有运动记录</p>
          <p className="text-sm text-surface-600 mt-1">点击"新增"开始记录</p>
        </div>
      ) : (
        <div className="grid gap-4">
          {workouts.map((w) => (
            <div key={w.id} className="card flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-500/10">
                  <Activity className="h-5 w-5 text-brand-400" />
                </div>
                <div>
                  <p className="font-semibold">{w.type}</p>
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
                  onClick={() => removeWorkout(w.id)}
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
