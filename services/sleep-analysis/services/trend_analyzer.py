# XingHealth 睡眠分析微服务 — 趋势分析引擎
#
# 输入：过去 30 天睡眠记录列表
# 输出：平均指标、最佳/最差日期、规律性评分、3 条改善建议

import math
from datetime import date
from typing import List

from models import SleepRecordInput, TrendAnalysisOutput

# ============================================================
# 常数
# ============================================================

# 建议生成阈值
LOW_EFFICIENCY_THRESHOLD = 85.0      # 平均效率低于此值 → 效率建议
LOW_REGULARITY_THRESHOLD = 60.0      # 规律性评分低于此值 → 规律建议
SHORT_SLEEP_THRESHOLD_HOURS = 6.0    # 平均睡眠低于此值 → 时长建议
LONG_SLEEP_THRESHOLD_HOURS = 10.0    # 平均睡眠高于此值 → 过长建议
LOW_QUALITY_THRESHOLD = 2.5          # 平均质量低于此值 → 质量建议


# ============================================================
# 建议生成器
# ============================================================

def generate_suggestions(
    avg_hours: float,
    avg_efficiency: float,
    avg_quality: float,
    regularity_score: float,
    bedtime_std_hours: float,
) -> List[str]:
    """
    基于分析指标生成 3 条个性化改善建议

    优先级：规律性 > 效率 > 时长 > 质量
    """
    suggestions: List[str] = []

    # 规则 1：规律性
    if regularity_score < LOW_REGULARITY_THRESHOLD:
        suggestions.append(
            f"您的就寝时间波动较大（标准差 {bedtime_std_hours:.1f} 小时），"
            "建议固定每晚入睡时间（误差控制在 30 分钟内），"
            "周末也尽量保持一致，以稳定生物钟节律。"
        )
    elif regularity_score < 80:
        suggestions.append(
            "睡眠规律性尚有改善空间，尝试将每天的就寝和起床时间固定下来，"
            "即使是周末也尽量不超过 1 小时的偏差。"
        )

    # 规则 2：效率
    if avg_efficiency < LOW_EFFICIENCY_THRESHOLD:
        suggestions.append(
            f"您的平均睡眠效率仅 {avg_efficiency:.0f}%，偏低。"
            "建议：(1) 睡前 1 小时避免使用电子屏幕；"
            "(2) 减少咖啡因和酒精摄入；"
            "(3) 确保卧室安静、黑暗、凉爽。"
        )

    # 规则 3：时长
    if avg_hours < SHORT_SLEEP_THRESHOLD_HOURS:
        suggestions.append(
            f"您平均只睡 {avg_hours:.1f} 小时，显著低于推荐的 7-9 小时。"
            "长期睡眠不足会增加心血管疾病风险、影响认知功能。"
            "建议每晚提前 30 分钟上床，逐步延长睡眠时间。"
        )
    elif avg_hours > LONG_SLEEP_THRESHOLD_HOURS:
        suggestions.append(
            f"您平均睡眠 {avg_hours:.1f} 小时，偏长。"
            "过长的睡眠可能与睡眠质量不佳有关，"
            "建议关注睡眠深度而非单纯延长卧床时间。"
        )

    # 规则 4：质量
    if avg_quality < LOW_QUALITY_THRESHOLD:
        suggestions.append(
            f"您的自评睡眠质量偏低（平均 {avg_quality:.1f}/5），"
            "建议尝试睡前冥想、深呼吸练习，或记录睡眠日志以识别影响因素。"
        )

    # 兜底：若指标都不错，给出维持建议
    if len(suggestions) == 0:
        suggestions.append(
            "您的睡眠习惯总体良好！继续保持固定的作息时间，"
            "这是维持高质量睡眠最有效的方式。"
        )
        suggestions.append(
            "可以尝试每周增加 15 分钟的有氧运动，"
            "研究显示规律运动能进一步加深睡眠深度。"
        )
        suggestions.append(
            "注意卧室环境：保持温度在 18-22°C、使用遮光窗帘、"
            "白噪音可帮助屏蔽环境干扰。"
        )

    # 补足至 3 条
    while len(suggestions) < 3:
        if len(suggestions) == 1:
            suggestions.append(
                "睡前 1 小时建立放松仪式：温水浴、阅读纸质书、"
                "轻度拉伸，帮助大脑切换到睡眠模式。"
            )
        elif len(suggestions) == 2:
            suggestions.append(
                "记录睡眠日志，观察饮食、运动、情绪与睡眠质量的关系，"
                "找到属于您自己的最佳睡眠策略。"
            )

    return suggestions[:3]


# ============================================================
# 趋势分析主函数
# ============================================================

def analyze_trend(records: List[SleepRecordInput]) -> TrendAnalysisOutput:
    """
    对过去 30 天睡眠数据进行趋势分析

    返回平均指标、最佳/最差日期、规律性评分、改善建议
    """
    if len(records) == 0:
        raise ValueError("至少需要一条记录进行分析")

    from services.sleep_calculator import (
        compute_sleep_duration_minutes,
        compute_time_in_bed_minutes,
        compute_sleep_efficiency,
    )

    # ---- 逐条计算 ----
    durations_hours: List[float] = []
    efficiencies: List[float] = []
    qualities: List[int] = []
    bedtimes: List[float] = []    # 就寝时间（小时数，用于计算规律性）
    dates: List[date] = []

    best_idx = 0
    worst_idx = 0
    best_score = -1.0
    worst_score = float("inf")

    for i, rec in enumerate(records):
        bed_iso = rec.bed_time.isoformat()
        wake_iso = rec.wake_time.isoformat()

        sleep_min = compute_sleep_duration_minutes(bed_iso, wake_iso)
        tib_min = compute_time_in_bed_minutes(bed_iso, wake_iso)
        eff = compute_sleep_efficiency(sleep_min, tib_min)
        hours = sleep_min / 60.0

        durations_hours.append(hours)
        efficiencies.append(eff)
        qualities.append(rec.quality)
        dates.append(rec.bed_time.date())

        # 就寝时间转为一天中的小时数（0-24），用于计算规律性
        bedtime_hour = rec.bed_time.hour + rec.bed_time.minute / 60.0
        bedtimes.append(bedtime_hour)

        # 综合评分 = 时长得分 + 效率得分 + 质量得分（质量权重更高）
        # 时长理想值为 8 小时
        duration_score = max(0, 10 - abs(hours - 8) * 2)
        quality_weighted = rec.quality * 2  # 质量 1-5 → 2-10
        total_score = duration_score + (eff / 10) + quality_weighted

        if total_score > best_score:
            best_score = total_score
            best_idx = i
        if total_score < worst_score:
            worst_score = total_score
            worst_idx = i

    # ---- 聚合统计 ----
    n = len(records)
    avg_hours = sum(durations_hours) / n
    avg_efficiency = sum(efficiencies) / n
    avg_quality = sum(qualities) / n

    # ---- 规律性评分（基于就寝时间标准差）----
    mean_bedtime = sum(bedtimes) / n
    variance = sum((b - mean_bedtime) ** 2 for b in bedtimes) / n
    bedtime_std = math.sqrt(variance)

    # 标准差越小 → 评分越高（0 小时偏差=100 分，3 小时偏差=0 分）
    regularity_score = max(0.0, min(100.0, 100 - bedtime_std * 33.3))

    # ---- 生成建议 ----
    suggestions = generate_suggestions(
        avg_hours=avg_hours,
        avg_efficiency=avg_efficiency,
        avg_quality=avg_quality,
        regularity_score=regularity_score,
        bedtime_std_hours=bedtime_std,
    )

    return TrendAnalysisOutput(
        avg_sleep_hours=round(avg_hours, 1),
        avg_sleep_efficiency=round(avg_efficiency, 1),
        avg_quality=round(avg_quality, 1),
        best_sleep_date=dates[best_idx],
        best_sleep_hours=round(durations_hours[best_idx], 1),
        worst_sleep_date=dates[worst_idx],
        worst_sleep_hours=round(durations_hours[worst_idx], 1),
        regularity_score=round(regularity_score, 1),
        bedtime_std_dev_hours=round(bedtime_std, 2),
        suggestions=suggestions,
    )
