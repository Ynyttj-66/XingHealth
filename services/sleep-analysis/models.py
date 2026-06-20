# XingHealth 睡眠分析微服务 — Pydantic 模型

from datetime import datetime, date
from typing import List

from pydantic import BaseModel, Field, model_validator

# ============================================================
# 请求模型
# ============================================================

class SleepRecordInput(BaseModel):
    """单条睡眠记录输入"""
    bed_time: datetime = Field(
        ...,
        description="就寝时间 (ISO 8601 格式)",
        examples=["2026-06-19T23:30:00"],
    )
    wake_time: datetime = Field(
        ...,
        description="起床时间 (ISO 8601 格式)",
        examples=["2026-06-20T07:15:00"],
    )
    quality: int = Field(
        ...,
        ge=1,
        le=5,
        description="用户自评睡眠质量 (1-5)",
    )

    @model_validator(mode="after")
    def validate_time_order(self) -> "SleepRecordInput":
        """校验：起床时间必须晚于就寝时间"""
        if self.wake_time <= self.bed_time:
            raise ValueError("起床时间必须晚于就寝时间")
        # 校验：睡眠时长不超过 24 小时
        delta = (self.wake_time - self.bed_time).total_seconds() / 3600
        if delta > 24:
            raise ValueError("睡眠时长不能超过 24 小时，请检查时间")
        return self


class TrendAnalysisInput(BaseModel):
    """30 天趋势分析输入"""
    records: List[SleepRecordInput] = Field(
        ...,
        min_length=3,
        max_length=90,
        description="过去 30 天的睡眠记录（最少 3 条）",
    )


# ============================================================
# 响应模型
# ============================================================

class SleepStageOutput(BaseModel):
    """单个睡眠阶段"""
    name: str = Field(..., description="阶段名称", examples=["深睡期"])
    start_minute: float = Field(..., description="阶段开始时间（入睡后第几分钟）")
    duration_minutes: float = Field(..., description="阶段持续分钟数")
    percentage: float = Field(..., description="占总睡眠比例 (%)")


class SleepAnalysisOutput(BaseModel):
    """单次睡眠分析结果"""
    total_sleep_minutes: float = Field(..., description="总睡眠时长（分钟）")
    time_in_bed_minutes: float = Field(..., description="在床时间（分钟）")
    sleep_efficiency: float = Field(..., description="睡眠效率 (%)")
    sleep_onset_latency_minutes: float = Field(..., description="入睡潜伏期（分钟）")
    stages: List[SleepStageOutput] = Field(..., description="推断的睡眠阶段")
    quality: int = Field(..., ge=1, le=5)


class TrendAnalysisOutput(BaseModel):
    """30 天趋势分析结果"""
    avg_sleep_hours: float = Field(..., description="平均睡眠时长（小时）")
    avg_sleep_efficiency: float = Field(..., description="平均睡眠效率 (%)")
    avg_quality: float = Field(..., description="平均自评质量 (1-5)")
    best_sleep_date: date = Field(..., description="最佳睡眠日期")
    best_sleep_hours: float = Field(..., description="最佳睡眠时长（小时）")
    worst_sleep_date: date = Field(..., description="最差睡眠日期")
    worst_sleep_hours: float = Field(..., description="最差睡眠时长（小时）")
    regularity_score: float = Field(
        ...,
        ge=0,
        le=100,
        description="睡眠规律性评分 (0-100，越高越规律)",
    )
    bedtime_std_dev_hours: float = Field(..., description="就寝时间标准差（小时）")
    suggestions: List[str] = Field(..., description="改善建议（3条）")


# ============================================================
# 统一响应封装
# ============================================================

class ApiResponse(BaseModel):
    """统一 API 响应格式"""
    success: bool
    data: dict | list | None = None
    message: str = ""
