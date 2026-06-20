// XingHealth Mobile — 食物搜索 API

import { apiRequest } from "./client";
import type { ApiResponse } from "@xing-health/shared";

// ============================================================
// 类型
// ============================================================

/** 搜索结果单项 */
export interface FoodSearchItem {
  code: string;
  name: string;
  brand: string;
  /** 每 100g 卡路里 (kcal) */
  caloriesPer100g: number;
  /** 每 100g 蛋白质 (g) */
  proteinPer100g: number;
  /** 每 100g 碳水 (g) */
  carbsPer100g: number;
  /** 每 100g 脂肪 (g) */
  fatPer100g: number;
}

// ============================================================
// API 方法
// ============================================================

/**
 * 搜索食物 — 代理 Open Food Facts API
 * GET /api/food/search?query=鸡胸肉
 */
export async function searchFood(query: string): Promise<FoodSearchItem[]> {
  const response = await apiRequest<ApiResponse<FoodSearchItem[]>>({
    method: "GET",
    path: "/food/search",
    params: { query },
  });

  if (!response.success || !response.data) {
    throw new Error(response.error ?? "食物搜索失败");
  }

  return response.data;
}
