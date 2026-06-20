import { useState } from "react";
import { useHealthStore } from "../store/healthStore";
import { User, Save } from "lucide-react";
import { Gender } from "@xing-health/shared";

export function Profile() {
  const { profile, setProfile } = useHealthStore();

  const [form, setForm] = useState({
    name: profile?.name ?? "",
    age: profile?.age ?? 25,
    height: profile?.height ?? 170,
    weight: profile?.weight ?? 65,
    gender: profile?.gender ?? Gender.Other,
  });

  const [saved, setSaved] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setProfile({
      id: profile?.id ?? crypto.randomUUID(),
      ...form,
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold flex items-center gap-2">
          <User className="h-7 w-7 text-amber-400" />
          个人档案
        </h1>
        <p className="text-surface-400 mt-1">管理你的健康基础信息</p>
      </div>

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

        <div className="flex items-center gap-3 pt-2 border-t border-surface-800">
          <button type="submit" className="btn-primary">
            <Save className="h-4 w-4" />
            保存档案
          </button>
          {saved && (
            <span className="text-sm text-emerald-400 animate-pulse">✓ 已保存</span>
          )}
        </div>
      </form>
    </div>
  );
}
