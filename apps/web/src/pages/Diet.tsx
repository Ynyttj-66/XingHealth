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
  const { diets, addDiet, removeDiet } = useHealthStore();
  const [showForm, setShowForm] = useState(false);

  const [form, setForm] = useState({
    foodName: "",
    mealType: MealType.Lunch,
    calories: 500,
    protein: 30,
    carbs: 50,
    fat: 15,
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.foodName.trim()) return;
    addDiet({
      id: crypto.randomUUID(),
      userId: "",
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
        <button onClick={() => setShowForm(!showForm)} className="btn-primary">
          <Plus className="h-4 w-4" />
          新增
        </button>
      </div>

      {showForm && (
        <div className="card">
          <form onSubmit={handleSubmit} className="space-y-4">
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
              <button type="submit" className="btn-primary">保存</button>
              <button type="button" onClick={() => setShowForm(false)} className="btn-secondary">
                取消
              </button>
            </div>
          </form>
        </div>
      )}

      {diets.length === 0 ? (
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
                  onClick={() => removeDiet(d.id)}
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
