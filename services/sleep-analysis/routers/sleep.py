# XingHealth 睡眠分析微服务 — API 路由

from fastapi import APIRouter, HTTPException

from models import (
    SleepRecordInput,
    SleepAnalysisOutput,
    TrendAnalysisInput,
    TrendAnalysisOutput,
    ApiResponse,
)
from services.sleep_calculator import (
    compute_sleep_duration_minutes,
    compute_time_in_bed_minutes,
    compute_sleep_efficiency,
    infer_sleep_stages,
)
from services.trend_analyzer import analyze_trend

router = APIRouter(prefix="/api/sleep", tags=["sleep"])


# ============================================================
# POST /api/sleep/analyze
# 单次睡眠分析
# ============================================================

@router.post(
    "/analyze",
    response_model=ApiResponse,
    summary="单次睡眠分析",
    description="输入就寝/起床时间和自评质量，返回睡眠阶段推断和效率分析",
)
async def analyze_sleep(record: SleepRecordInput) -> ApiResponse:
    """
    分析单次睡眠记录：
      - 总睡眠时长、在床时间、睡眠效率
      - 入睡潜伏期（固定估计 15 分钟）
      - 基于时间比例的睡眠阶段推断
    """
    bed_iso = record.bed_time.isoformat()
    wake_iso = record.wake_time.isoformat()

    # 计算
    tib_min = compute_time_in_bed_minutes(bed_iso, wake_iso)
    sleep_min = compute_sleep_duration_minutes(bed_iso, wake_iso)
    efficiency = compute_sleep_efficiency(sleep_min, tib_min)
    stages = infer_sleep_stages(sleep_min)

    # 入睡潜伏期
    onset_latency = min(15.0, tib_min * 0.1)  # 最多估计为在床时间的 10%

    result = SleepAnalysisOutput(
        total_sleep_minutes=round(sleep_min, 1),
        time_in_bed_minutes=round(tib_min, 1),
        sleep_efficiency=efficiency,
        sleep_onset_latency_minutes=round(onset_latency, 1),
        stages=stages,
        quality=record.quality,
    )

    return ApiResponse(
        success=True,
        data=result.model_dump(),
        message="睡眠分析完成",
    )


# ============================================================
# POST /api/sleep/trend
# 30 天趋势分析
# ============================================================

@router.post(
    "/trend",
    response_model=ApiResponse,
    summary="30 天睡眠趋势分析",
    description="输入过去 30 天的睡眠记录列表，返回统计分析和改善建议",
)
async def analyze_trend_endpoint(body: TrendAnalysisInput) -> ApiResponse:
    """
    趋势分析：
      - 平均睡眠时长 / 效率 / 质量
      - 最佳 / 最差睡眠日期
      - 睡眠规律性评分（基于就寝时间标准差）
      - 3 条个性化改善建议
    """
    try:
        result: TrendAnalysisOutput = analyze_trend(body.records)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))

    return ApiResponse(
        success=True,
        data=result.model_dump(),
        message="趋势分析完成",
    )
