# XingHealth 睡眠分析微服务 — 睡眠阶段推断引擎
#
# 算法设计（无传感器版本，基于时间比例规则推断）：
#
#   睡眠时间轴（0% ───────────────────────────── 100%）
#   ├── 前 25% ──┤├────── 中间 50% ──────┤├── 后 25% ──┤
#   　入睡期        混合深睡期                浅睡 / REM 期
#                  ├─ 20% 深睡
#                  ├─ 25% REM
#                  └─  5% 浅睡过渡
#
# 注意事项：
#   - 所有计算基于统计人群平均值，无传感器时为近似推断
#   - 入睡潜伏期固定估计为 15 分钟
#   - 深睡和 REM 占比在中间 50% 时段内按比例分配

from typing import List

from models import SleepStageOutput

# ============================================================
# 常量
# ============================================================

# 估计入睡潜伏期（分钟）—— 关灯到真正入睡
ESTIMATED_SLEEP_ONSET_LATENCY_MIN = 15

# 睡眠阶段时间分布比例
ONSET_PHASE_RATIO = 0.25       # 前 25%：入睡期
MIDDLE_PHASE_RATIO = 0.50      # 中间 50%：深睡 + REM + 浅睡
LATE_PHASE_RATIO = 0.25        # 后 25%：浅睡 / REM

# 中间阶段内部分配（占中间 50% 的比例）
MIDDLE_DEEP_RATIO = 0.20       # 深睡占中间段的 20%
MIDDLE_REM_RATIO = 0.25        # REM 占中间段的 25%
# 剩余 55% 为浅睡（过渡）

# 后期阶段内部分配
LATE_LIGHT_RATIO = 0.60        # 浅睡占后期段的 60%
LATE_REM_RATIO = 0.40          # REM 占后期段的 40%


# ============================================================
# 计算函数
# ============================================================

def compute_sleep_duration_minutes(bed_time_iso: str, wake_time_iso: str) -> float:
    """计算实际睡眠时长 = (起床 - 就寝) - 入睡潜伏期"""
    from datetime import datetime
    fmt = "%Y-%m-%dT%H:%M:%S"
    bed = datetime.strptime(bed_time_iso[:19], fmt)
    wake = datetime.strptime(wake_time_iso[:19], fmt)
    time_in_bed = (wake - bed).total_seconds() / 60
    return max(0, time_in_bed - ESTIMATED_SLEEP_ONSET_LATENCY_MIN)


def compute_time_in_bed_minutes(bed_time_iso: str, wake_time_iso: str) -> float:
    """计算在床时间（分钟）"""
    from datetime import datetime
    fmt = "%Y-%m-%dT%H:%M:%S"
    bed = datetime.strptime(bed_time_iso[:19], fmt)
    wake = datetime.strptime(wake_time_iso[:19], fmt)
    return max(0, (wake - bed).total_seconds() / 60)


def infer_sleep_stages(total_sleep_minutes: float) -> List[SleepStageOutput]:
    """
    基于时间比例规则推断睡眠阶段分布

    返回按时间顺序排列的睡眠阶段列表
    """
    if total_sleep_minutes <= 0:
        return []

    stages: List[SleepStageOutput] = []

    # ---- 阶段 1：入睡期（前 25%）----
    onset_duration = total_sleep_minutes * ONSET_PHASE_RATIO
    stages.append(SleepStageOutput(
        name="入睡期",
        start_minute=0,
        duration_minutes=round(onset_duration, 1),
        percentage=round(ONSET_PHASE_RATIO * 100, 1),
    ))

    # ---- 阶段 2-4：中间 50%（深睡、REM、浅睡过渡）----
    middle_total = total_sleep_minutes * MIDDLE_PHASE_RATIO
    middle_start = onset_duration

    deep_duration = middle_total * MIDDLE_DEEP_RATIO
    rem_duration = middle_total * MIDDLE_REM_RATIO
    light_duration = middle_total - deep_duration - rem_duration  # 剩余

    current_start = middle_start

    # 深睡
    if deep_duration > 0:
        stages.append(SleepStageOutput(
            name="深睡期",
            start_minute=round(current_start, 1),
            duration_minutes=round(deep_duration, 1),
            percentage=round(deep_duration / total_sleep_minutes * 100, 1),
        ))
        current_start += deep_duration

    # REM（中段）
    if rem_duration > 0:
        stages.append(SleepStageOutput(
            name="REM期",
            start_minute=round(current_start, 1),
            duration_minutes=round(rem_duration, 1),
            percentage=round(rem_duration / total_sleep_minutes * 100, 1),
        ))
        current_start += rem_duration

    # 浅睡过渡
    if light_duration > 0:
        stages.append(SleepStageOutput(
            name="浅睡期",
            start_minute=round(current_start, 1),
            duration_minutes=round(light_duration, 1),
            percentage=round(light_duration / total_sleep_minutes * 100, 1),
        ))

    # ---- 阶段 5-6：后 25%（浅睡 + REM）----
    late_total = total_sleep_minutes * LATE_PHASE_RATIO
    late_start = middle_start + middle_total

    late_light = late_total * LATE_LIGHT_RATIO
    late_rem = late_total * LATE_REM_RATIO

    if late_light > 0:
        stages.append(SleepStageOutput(
            name="浅睡期",
            start_minute=round(late_start, 1),
            duration_minutes=round(late_light, 1),
            percentage=round(late_light / total_sleep_minutes * 100, 1),
        ))

    if late_rem > 0:
        stages.append(SleepStageOutput(
            name="REM期",
            start_minute=round(late_start + late_light, 1),
            duration_minutes=round(late_rem, 1),
            percentage=round(late_rem / total_sleep_minutes * 100, 1),
        ))

    return stages


def compute_sleep_efficiency(total_sleep_minutes: float, time_in_bed_minutes: float) -> float:
    """计算睡眠效率 = 实际睡眠 / 在床时间 × 100"""
    if time_in_bed_minutes <= 0:
        return 0.0
    efficiency = (total_sleep_minutes / time_in_bed_minutes) * 100
    return round(min(efficiency, 100.0), 1)
