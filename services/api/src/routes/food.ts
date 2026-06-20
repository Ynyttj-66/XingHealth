// XingHealth API — 食物搜索代理路由
// 端点：GET /api/food/search?query=
// 后端代理 Open Food Facts API，解析并返回清洁的营养数据

import { FastifyInstance, FastifyRequest, FastifyReply } from "fastify";
import type { ApiResponse } from "@xing-health/shared";

// ============================================================
// 外部 API 响应类型（仅描述用到的字段）
// ============================================================

interface OpenFoodFactsProduct {
  code: string;
  product_name?: string;
  brand?: string;
  /** 每 100g 营养数据 */
  nutriments: {
    "energy-kcal_100g"?: number;
    "energy-kcal_value"?: number;
    proteins_100g?: number;
    carbohydrates_100g?: number;
    fat_100g?: number;
  };
}

interface OpenFoodFactsResponse {
  count: number;
  page: number;
  page_size: number;
  products: OpenFoodFactsProduct[];
}

// ============================================================
// 返回给前端的清洁数据结构
// ============================================================

export interface FoodSearchItem {
  /** 食物编码（Open Food Facts barcode） */
  code: string;
  /** 食物名称 */
  name: string;
  /** 品牌 */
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
// 解析函数
// ============================================================

/**
 * 将 Open Food Facts 原始产品数据解析为清洁格式
 * 妥善处理缺失字段，默认值为 0
 */
function parseProduct(product: OpenFoodFactsProduct): FoodSearchItem | null {
  const name = product.product_name?.trim();
  if (!name || name.length === 0) return null;

  const n = product.nutriments;

  return {
    code: product.code,
    name,
    brand: product.brand ?? "未知品牌",
    caloriesPer100g: n["energy-kcal_100g"] ?? n["energy-kcal_value"] ?? 0,
    proteinPer100g: n.proteins_100g ?? 0,
    carbsPer100g: n.carbohydrates_100g ?? 0,
    fatPer100g: n.fat_100g ?? 0,
  };
}

// ============================================================
// 路由注册
// ============================================================

export async function foodSearchRoutes(server: FastifyInstance): Promise<void> {
  /**
   * GET /api/food/search?query=鸡胸肉
   *
   * 代理请求 Open Food Facts API，返回最多 20 条搜索结果。
   * 每条结果包含每 100g 的营养数据，前端按份量自行换算。
   */
  server.get(
    "/food/search",
    async (
      request: FastifyRequest,
      reply: FastifyReply,
    ): Promise<ApiResponse<FoodSearchItem[]>> => {
      const { query } = request.query as { query?: string };

      if (!query || query.trim().length === 0) {
        return reply.status(400).send({
          success: false,
          error: "缺少搜索关键词 query",
        });
      }

      const searchTerms = encodeURIComponent(query.trim());
      const offUrl =
        `https://world.openfoodfacts.org/cgi/search.pl?search_terms=${searchTerms}&search_simple=1&json=1&page_size=20`;

      let offResponse: Response;
      try {
        offResponse = await fetch(offUrl);
      } catch (err: unknown) {
        server.log.error(err, "Open Food Facts API 请求失败");
        return reply.status(502).send({
          success: false,
          error: "食物搜索服务暂不可用，请稍后重试",
        });
      }

      if (!offResponse.ok) {
        server.log.error(
          `Open Food Facts 返回非 2xx: ${offResponse.status}`,
        );
        return reply.status(502).send({
          success: false,
          error: `食物搜索服务异常 (HTTP ${offResponse.status})`,
        });
      }

      let data: OpenFoodFactsResponse;
      try {
        data = (await offResponse.json()) as OpenFoodFactsResponse;
      } catch (err: unknown) {
        server.log.error(err, "Open Food Facts 响应解析失败");
        return reply.status(502).send({
          success: false,
          error: "食物搜索数据解析失败",
        });
      }

      // 解析并过滤无效结果
      const items: FoodSearchItem[] = [];
      for (const product of data.products ?? []) {
        const parsed = parseProduct(product);
        if (parsed !== null) {
          items.push(parsed);
        }
      }

      return {
        success: true,
        data: items,
      };
    },
  );
}
