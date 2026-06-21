import { useState } from "react";
import { useHealthStore } from "../store/healthStore";
import { UtensilsCrossed, Plus, Trash2 } from "lucide-react";
import { MealType } from "@xing-health/shared";

const MEAL_LABELS: Record<MealType, string> = {
  [MealType.Breakfast]: "早餐 🥐",
  [MealType.Lunch]: "午餐 🍱",
  [MealType.Dinner]: "晚餐 🍲",
  [MealType.Snack]: "零食 🍿",
};

export function Diet() {
  const { diets, totals, addDiet, removeDiet, loading, error, clearError } =
    useHealthStore();
  const [showForm, setShowForm] = useState(false);

  const [form, setForm] = useState({
    foodName: "",
    mealType: MealType.Lunch,
    calories: 500,
    protein: 30,
    carbs: 50,
    fat: 15,
  });

  const [submitError, setSubmitError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.foodName.trim()) return;
    setSubmitError(null);
    try {
      await addDiet({
        foodName: form.foodName.trim(),
        mealType: form.mealType,
        calories: form.calories,
        protein: form.protein,
        carbs: form.carbs,
        fat: form.fat,
        timestamp: new Date().toISOString(),
      });
      setShowForm(false);
      setForm((prev) => ({ ...prev, foodName: "" }));
    } catch {
      setSubmitError(error ?? "保存失败");
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await removeDiet(id);
    } catch {
      // 错误由 store 管理
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold flex items-center gap-2">
            <UtensilsCrossed className="h-7 w-7 text-emerald-400" />
            饮食记录
          </h1>
          <p className="text-surface-400 mt-1">追踪每日营养摄入</p>
        </div>
        <button
          onClick={() => {
            setShowForm(!showForm);
            setSubmitError(null);
            clearError();
          }}
          disabled={loading}
          className="btn-primary"
        >
          <Plus className="h-4 w-4" />
          新增
        </button>
      </div>

      {/* 今日营养汇总 */}
      <div className="grid gap-4 sm:grid-cols-4">
        {[
          { label: "卡路里", value: totals.totalCalories, unit: "kcal", color: "text-orange-400" },
          { label: "蛋白质", value: totals.totalProtein, unit: "g", color: "text-red-400" },
          { label: "碳水", value: totals.totalCarbs, unit: "g", color: "text-amber-400" },
          { label: "脂肪", value: totals.totalFat, unit: "g", color: "text-yellow-400" },
        ].map((item) => (
          <div key={item.label} className="card bg-surface-900/50 text-center">
            <p className="text-xs text-surface-500 mb-1">{item.label}</p>
            <p className={`text-xl font-bold ${item.color}`}>
              {Math.round(item.value * 10) / 10}
            </p>
            <p className="text-xs text-surface-600">{item.unit}</p>
          </div>
        ))}
      </div>

      {/* 错误 */}
      {error && (
        <div className="rounded-lg bg-red-500/10 border border-red-500/20 px-4 py-3 text-sm text-red-400">
          {error}
        </div>
      )}

      {showForm && (
        <div className="card">
          <form onSubmit={handleSubmit} className="space-y-4">
            {submitError && (
              <div className="rounded-lg bg-red-500/10 border border-red-500/20 px-4 py-3 text-sm text-red-400">
                {submitError}
              </div>
            )}
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className="block text-sm font-medium text-surface-300 mb-1">
                  食物名称
                </label>
                <input
                  type="text"
                  value={form.foodName}
                  onChange={(e) => setForm({ ...form, foodName: e.target.value })}
                  className="input-field"
                  placeholder="例：鸡胸肉沙拉"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-surface-300 mb-1">
                  餐食类型
                </label>
                <select
                  value={form.mealType}
                  onChange={(e) => setForm({ ...form, mealType: e.target.value as MealType })}
                  className="input-field"
                >
                  {Object.values(MealType).map((t) => (
                    <option key={t} value={t}>
                      {MEAL_LABELS[t]}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-surface-300 mb-1">
                  卡路里 (kcal)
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
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className="block text-sm font-medium text-surface-300 mb-1">
                  蛋白质 (g)
                </label>
                <input
                  type="number"
                  value={form.protein}
                  onChange={(e) => setForm({ ...form, protein: Number(e.target.value) })}
                  className="input-field"
                  min={0}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-surface-300 mb-1">
                  碳水 (g)
                </label>
                <input
                  type="number"
                  value={form.carbs}
                  onChange={(e) => setForm({ ...form, carbs: Number(e.target.value) })}
                  className="input-field"
                  min={0}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-surface-300 mb-1">
                  脂肪 (g)
                </label>
                <input
                  type="number"
                  value={form.fat}
                  onChange={(e) => setForm({ ...form, fat: Number(e.target.value) })}
                  className="input-field"
                  min={0}
                />
              </div>
            </div>
            <div className="flex gap-2">
              <button type="submit" disabled={loading} className="btn-primary">
                {loading ? "保存中..." : "保存"}
              </button>
              <button type="button" onClick={() => setShowForm(false)} className="btn-secondary">
                取消
              </button>
            </div>
          </form>
        </div>
      )}

      {/* 加载指示器 */}
      {loading && (
        <div className="flex justify-center py-4">
          <div className="animate-spin h-6 w-6 border-2 border-emerald-500 border-t-transparent rounded-full" />
        </div>
      )}

      {!loading && diets.length === 0 ? (
        <div className="card text-center py-16">
          <UtensilsCrossed className="h-12 w-12 mx-auto text-surface-600 mb-4" />
          <p className="text-surface-500">还没有饮食记录</p>
          <p className="text-sm text-surface-600 mt-1">点击"新增"开始记录</p>
        </div>
      ) : (
        <div className="grid gap-4">
          {diets.map((d) => (
            <div key={d.id} className="card flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/10">
                  <UtensilsCrossed className="h-5 w-5 text-emerald-400" />
                </div>
                <div>
                  <p className="font-semibold">{d.foodName}</p>
                  <p className="text-xs text-surface-500">
                    {MEAL_LABELS[d.mealType as MealType] ?? d.mealType} ·{" "}
                    {new Date(d.timestamp).toLocaleString("zh-CN")}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-6">
                <div className="text-right">
                  <p className="text-sm font-semibold">{d.calories} kcal</p>
                  <p className="text-xs text-surface-500">
                    P: {d.protein}g · C: {d.carbs}g · F: {d.fat}g
                  </p>
                </div>
                <button
                  onClick={() => void handleDelete(d.id)}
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
