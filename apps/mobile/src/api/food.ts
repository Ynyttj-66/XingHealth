// XingHealth Mobile — 食物搜索 API

import { apiGet } from "./client";

// ============================================================
// 类型
// ============================================================

export interface FoodSearchItem {
  code: string;
  name: string;
  brand: string;
  caloriesPer100g: number;
  proteinPer100g: number;
  carbsPer100g: number;
  fatPer100g: number;
}

// ============================================================
// API 方法
// ============================================================

/** 搜索食物 — 代理 Open Food Facts API */
export async function searchFood(query: string): Promise<FoodSearchItem[]> {
  return apiGet<FoodSearchItem[]>("/food/search", { query });
}
