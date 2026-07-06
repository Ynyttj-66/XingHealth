import { useState } from "react";
import { useHealthStore } from "../store/healthStore";
import { Moon, Plus, Trash2, Clock, TrendingUp, Sparkles } from "lucide-react";
import { SleepQuality } from "@xing-health/shared";
import {
  analyzeSleepTrend,
  type TrendAnalysisResult,
} from "../api/sleepAnalysis";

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

/** 将 SleepQuality 枚举映射为数值 (1-4 → 1-5) */
function qualityToNumber(q: SleepQuality): number {
  switch (q) {
    case SleepQuality.Poor:
      return 1;
    case SleepQuality.Fair:
      return 2;
    case SleepQuality.Good:
      return 3;
    case SleepQuality.Excellent:
      return 5;
    default:
      return 3;
  }
}

type TabMode = "records" | "analysis";

export function Sleep() {
  const { sleeps, addSleep, removeSleep, loading, error, clearError } =
    useHealthStore();
  const [showForm, setShowForm] = useState(false);
  const [activeTab, setActiveTab] = useState<TabMode>("records");

  // ---- 分析状态 ----
  const [analysis, setAnalysis] = useState<TrendAnalysisResult | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisError, setAnalysisError] = useState<string | null>(null);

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

  // ---- 趋势分析 ----
  const handleAnalyze = async () => {
    if (sleeps.length < 3) {
      setAnalysisError("至少需要 3 条睡眠记录才能进行趋势分析");
      return;
    }
    setIsAnalyzing(true);
    setAnalysisError(null);
    try {
      const records = sleeps.map((s) => ({
        bed_time: s.startTime,
        wake_time: s.endTime,
        quality: qualityToNumber(s.quality as SleepQuality),
      }));
      const result = await analyzeSleepTrend(records);
      setAnalysis(result);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "分析失败，请稍后重试";
      setAnalysisError(msg);
    } finally {
      setIsAnalyzing(false);
    }
  };

  // ---- 分析结果渲染 ----
  const renderAnalysis = () => {
    if (!analysis) {
      return (
        <div className="card text-center py-16">
          <TrendingUp className="h-12 w-12 mx-auto text-surface-600 mb-4" />
          <p className="text-surface-400 mb-4">查看你的睡眠趋势和改善建议</p>
          <button
            onClick={() => void handleAnalyze()}
            disabled={isAnalyzing || sleeps.length < 3}
            className="btn-primary"
          >
            {isAnalyzing ? "分析中..." : "开始分析"}
          </button>
          {sleeps.length < 3 && (
            <p className="text-xs text-amber-400 mt-3">
              ⚠️ 至少需要 3 条睡眠记录
            </p>
          )}
          {analysisError && (
            <p className="text-sm text-red-400 mt-3">{analysisError}</p>
          )}
        </div>
      );
    }

    const efficiencyColor =
      analysis.avg_sleep_efficiency >= 85
        ? "text-emerald-400"
        : analysis.avg_sleep_efficiency >= 70
          ? "text-amber-400"
          : "text-red-400";

    return (
      <div className="space-y-6">
        {/* 核心指标卡片 */}
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="card text-center">
            <p className="text-xs text-surface-500 mb-1">平均睡眠时长</p>
            <p className="text-2xl font-extrabold text-violet-400">
              {analysis.avg_sleep_hours}
            </p>
            <p className="text-xs text-surface-500">小时/晚</p>
          </div>
          <div className="card text-center">
            <p className="text-xs text-surface-500 mb-1">睡眠效率</p>
            <p className={`text-2xl font-extrabold ${efficiencyColor}`}>
              {analysis.avg_sleep_efficiency}%
            </p>
            <p className="text-xs text-surface-500">目标 ≥ 85%</p>
          </div>
          <div className="card text-center">
            <p className="text-xs text-surface-500 mb-1">平均质量评分</p>
            <p className="text-2xl font-extrabold text-amber-400">
              {analysis.avg_quality.toFixed(1)}
            </p>
            <p className="text-xs text-surface-500">/ 5 分</p>
          </div>
        </div>

        {/* 最佳/最差日 + 规律性 */}
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="card">
            <p className="text-xs text-surface-500 mb-1">🟢 最佳睡眠日</p>
            <p className="font-semibold">{analysis.best_sleep_date}</p>
            <p className="text-sm text-emerald-400 font-mono">
              {analysis.best_sleep_hours}h
            </p>
          </div>
          <div className="card">
            <p className="text-xs text-surface-500 mb-1">🔴 最差睡眠日</p>
            <p className="font-semibold">{analysis.worst_sleep_date}</p>
            <p className="text-sm text-red-400 font-mono">
              {analysis.worst_sleep_hours}h
            </p>
          </div>
          <div className="card">
            <p className="text-xs text-surface-500 mb-1">📐 规律性评分</p>
            <p className="text-2xl font-extrabold text-brand-400">
              {analysis.regularity_score}
            </p>
            <p className="text-xs text-surface-500">/ 100 分</p>
          </div>
        </div>

        {/* 改善建议 */}
        {analysis.suggestions.length > 0 && (
          <div className="card">
            <h3 className="text-lg font-bold flex items-center gap-2 mb-4">
              <Sparkles className="h-5 w-5 text-brand-400" />
              改善建议
            </h3>
            <ul className="space-y-2">
              {analysis.suggestions.map((s, i) => (
                <li
                  key={i}
                  className="flex items-start gap-3 text-sm text-surface-300"
                >
                  <span className="text-brand-400 mt-1 shrink-0">
                    {i + 1}.
                  </span>
                  <span>{s}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* 重新分析按钮 */}
        <div className="text-center">
          <button
            onClick={() => void handleAnalyze()}
            disabled={isAnalyzing}
            className="btn-secondary text-sm"
          >
            {isAnalyzing ? "分析中..." : "重新分析"}
          </button>
        </div>
      </div>
    );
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
        {activeTab === "records" && (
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
        )}
      </div>

      {/* 标签页切换 */}
      <div className="flex gap-2 border-b border-surface-700 pb-2">
        <button
          onClick={() => setActiveTab("records")}
          className={`px-4 py-2 text-sm font-semibold rounded-t-lg transition-colors ${
            activeTab === "records"
              ? "text-violet-400 border-b-2 border-violet-400 -mb-[2px]"
              : "text-surface-500 hover:text-surface-300"
          }`}
        >
          记录列表
        </button>
        <button
          onClick={() => setActiveTab("analysis")}
          className={`px-4 py-2 text-sm font-semibold rounded-t-lg transition-colors flex items-center gap-1 ${
            activeTab === "analysis"
              ? "text-violet-400 border-b-2 border-violet-400 -mb-[2px]"
              : "text-surface-500 hover:text-surface-300"
          }`}
        >
          <TrendingUp className="h-4 w-4" />
          趋势分析
        </button>
      </div>

      {/* 错误 */}
      {error && (
        <div className="rounded-lg bg-red-500/10 border border-red-500/20 px-4 py-3 text-sm text-red-400">
          {error}
        </div>
      )}

      {/* 记录标签页 */}
      {activeTab === "records" && (
        <>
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
                      onChange={(e) =>
                        setForm({ ...form, startTime: e.target.value })
                      }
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
                      onChange={(e) =>
                        setForm({ ...form, endTime: e.target.value })
                      }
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
                      onChange={(e) =>
                        setForm({
                          ...form,
                          quality: e.target.value as SleepQuality,
                        })
                      }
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
                        setForm({
                          ...form,
                          deepSleepMinutes: Number(e.target.value),
                        })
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
                  <button
                    type="submit"
                    disabled={loading}
                    className="btn-primary"
                  >
                    {loading ? "保存中..." : "保存"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowForm(false)}
                    className="btn-secondary"
                  >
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
              <p className="text-sm text-surface-600 mt-1">
                点击"新增"开始记录
              </p>
            </div>
          ) : (
            <div className="grid gap-4">
              {sleeps.map((s) => (
                <div
                  key={s.id}
                  className="card flex items-center justify-between"
                >
                  <div className="flex items-center gap-4">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-500/10">
                      <Moon className="h-5 w-5 text-violet-400" />
                    </div>
                    <div>
                      <p
                        className={`font-semibold ${QUALITY_COLORS[s.quality as SleepQuality] ?? ""}`}
                      >
                        {QUALITY_LABELS[s.quality as SleepQuality] ??
                          s.quality}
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
                        <p className="text-sm font-semibold">
                          {s.deepSleepMinutes}min
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-surface-500">REM</p>
                        <p className="text-sm font-semibold">
                          {s.remMinutes}min
                        </p>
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
        </>
      )}

      {/* 分析标签页 */}
      {activeTab === "analysis" && renderAnalysis()}
    </div>
  );
}
