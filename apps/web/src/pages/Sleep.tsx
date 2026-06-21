import { useState } from "react";
import { useHealthStore } from "../store/healthStore";
import { Moon, Plus, Trash2, Clock } from "lucide-react";
import { SleepQuality } from "@xing-health/shared";

const QUALITY_LABELS: Record<SleepQuality, string> = {
  [SleepQuality.Poor]: "😫 差",
  [SleepQuality.Fair]: "😐 一般",
  [SleepQuality.Good]: "😊 好",
  [SleepQuality.Excellent]: "😄 极佳",
};

const QUALITY_COLORS: Record<SleepQuality, string> = {
  [SleepQuality.Poor]: "text-red-400",
  [SleepQuality.Fair]: "text-amber-400",
  [SleepQuality.Good]: "text-emerald-400",
  [SleepQuality.Excellent]: "text-brand-400",
};

export function Sleep() {
  const { sleeps, addSleep, removeSleep, loading, error, clearError } =
    useHealthStore();
  const [showForm, setShowForm] = useState(false);

  const [form, setForm] = useState({
    startTime: new Date(Date.now() - 8 * 3600000).toISOString().slice(0, 16),
    endTime: new Date().toISOString().slice(0, 16),
    quality: SleepQuality.Good,
    deepSleepMinutes: 120,
    remMinutes: 90,
  });

  const [submitError, setSubmitError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    try {
      await addSleep({
        startTime: new Date(form.startTime).toISOString(),
        endTime: new Date(form.endTime).toISOString(),
        quality: form.quality,
        deepSleepMinutes: form.deepSleepMinutes,
        remMinutes: form.remMinutes,
      });
      setShowForm(false);
    } catch {
      setSubmitError(error ?? "保存失败");
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await removeSleep(id);
    } catch {
      // 错误由 store 管理
    }
  };

  const getDurationHours = (start: string, end: string) => {
    const ms = new Date(end).getTime() - new Date(start).getTime();
    return (ms / 3600000).toFixed(1);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold flex items-center gap-2">
            <Moon className="h-7 w-7 text-violet-400" />
            睡眠记录
          </h1>
          <p className="text-surface-400 mt-1">追踪每一夜的睡眠质量</p>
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
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-sm font-medium text-surface-300 mb-1">
                  入睡时间
                </label>
                <input
                  type="datetime-local"
                  value={form.startTime}
                  onChange={(e) => setForm({ ...form, startTime: e.target.value })}
                  className="input-field"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-surface-300 mb-1">
                  醒来时间
                </label>
                <input
                  type="datetime-local"
                  value={form.endTime}
                  onChange={(e) => setForm({ ...form, endTime: e.target.value })}
                  className="input-field"
                />
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className="block text-sm font-medium text-surface-300 mb-1">
                  睡眠质量
                </label>
                <select
                  value={form.quality}
                  onChange={(e) => setForm({ ...form, quality: e.target.value as SleepQuality })}
                  className="input-field"
                >
                  {Object.values(SleepQuality).map((q) => (
                    <option key={q} value={q}>
                      {QUALITY_LABELS[q]}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-surface-300 mb-1">
                  深度睡眠 (分钟)
                </label>
                <input
                  type="number"
                  value={form.deepSleepMinutes}
                  onChange={(e) =>
                    setForm({ ...form, deepSleepMinutes: Number(e.target.value) })
                  }
                  className="input-field"
                  min={0}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-surface-300 mb-1">
                  REM 睡眠 (分钟)
                </label>
                <input
                  type="number"
                  value={form.remMinutes}
                  onChange={(e) =>
                    setForm({ ...form, remMinutes: Number(e.target.value) })
                  }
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
          <div className="animate-spin h-6 w-6 border-2 border-violet-500 border-t-transparent rounded-full" />
        </div>
      )}

      {!loading && sleeps.length === 0 ? (
        <div className="card text-center py-16">
          <Moon className="h-12 w-12 mx-auto text-surface-600 mb-4" />
          <p className="text-surface-500">还没有睡眠记录</p>
          <p className="text-sm text-surface-600 mt-1">点击"新增"开始记录</p>
        </div>
      ) : (
        <div className="grid gap-4">
          {sleeps.map((s) => (
            <div key={s.id} className="card flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-500/10">
                  <Moon className="h-5 w-5 text-violet-400" />
                </div>
                <div>
                  <p className={`font-semibold ${QUALITY_COLORS[s.quality as SleepQuality] ?? ""}`}>
                    {QUALITY_LABELS[s.quality as SleepQuality] ?? s.quality}
                  </p>
                  <p className="text-xs text-surface-500">
                    {new Date(s.startTime).toLocaleDateString("zh-CN")}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-6">
                <div className="hidden sm:flex items-center gap-4 text-right">
                  <div>
                    <p className="text-xs text-surface-500">时长</p>
                    <p className="text-sm font-semibold flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {getDurationHours(s.startTime, s.endTime)}h
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-surface-500">深度</p>
                    <p className="text-sm font-semibold">{s.deepSleepMinutes}min</p>
                  </div>
                  <div>
                    <p className="text-xs text-surface-500">REM</p>
                    <p className="text-sm font-semibold">{s.remMinutes}min</p>
                  </div>
                </div>
                <button
                  onClick={() => void handleDelete(s.id)}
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
