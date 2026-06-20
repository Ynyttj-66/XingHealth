// XingHealth — 数据库种子脚本
// 填充 3 个用户 × 30 天运动/饮食/睡眠测试数据

import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

// ============================================================
// 确定性伪随机（可复现）
// ============================================================

function seededRandom(seed: number): () => number {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) & 0xffffffff;
    return (s >>> 0) / 0xffffffff;
  };
}

// ============================================================
// 用户定义
// ============================================================

const USERS = [
  { id: "u001", name: "张明", age: 28, height: 175, weight: 72, gender: "male" },
  { id: "u002", name: "李悦", age: 25, height: 162, weight: 54, gender: "female" },
  { id: "u003", name: "王浩", age: 32, height: 180, weight: 80, gender: "male" },
];

// ============================================================
// 真实食物数据库（每份营养值）
// ============================================================

interface FoodDef {
  name: string;
  calories: number;
  protein: number;  // g
  carbs: number;    // g
  fat: number;      // g
}

const BREAKFASTS: FoodDef[] = [
  { name: "燕麦粥配蓝莓",       calories: 350, protein: 12, carbs: 58, fat: 8 },
  { name: "全麦吐司煎蛋",       calories: 280, protein: 15, carbs: 30, fat: 10 },
  { name: "豆浆配肉包",         calories: 320, protein: 14, carbs: 45, fat: 8 },
  { name: "牛奶燕麦片",         calories: 250, protein: 10, carbs: 40, fat: 5 },
  { name: "蔬菜煎蛋饼",         calories: 200, protein: 14, carbs: 5,  fat: 14 },
  { name: "杂粮粥配咸鸭蛋",     calories: 310, protein: 11, carbs: 50, fat: 7 },
  { name: "酸奶水果麦片碗",     calories: 280, protein: 9,  carbs: 48, fat: 6 },
];

const LUNCHES: FoodDef[] = [
  { name: "鸡胸肉沙拉配藜麦",   calories: 380, protein: 35, carbs: 15, fat: 18 },
  { name: "红烧牛肉面",         calories: 520, protein: 28, carbs: 60, fat: 18 },
  { name: "三文鱼牛油果饭",     calories: 480, protein: 30, carbs: 55, fat: 16 },
  { name: "番茄鸡蛋盖饭",       calories: 420, protein: 18, carbs: 58, fat: 12 },
  { name: "宫保鸡丁配米饭",     calories: 550, protein: 32, carbs: 48, fat: 22 },
  { name: "清蒸鲈鱼蔬菜套餐",   calories: 360, protein: 32, carbs: 20, fat: 14 },
  { name: "素食豆腐拌饭",       calories: 400, protein: 16, carbs: 60, fat: 10 },
];

const DINNERS: FoodDef[] = [
  { name: "清蒸鱼配时蔬",       calories: 320, protein: 28, carbs: 12, fat: 16 },
  { name: "豆腐菌菇汤配杂粮饭", calories: 280, protein: 16, carbs: 32, fat: 8 },
  { name: "烤鸡腿配西兰花",     calories: 380, protein: 30, carbs: 18, fat: 20 },
  { name: "虾仁炒西兰花",       calories: 280, protein: 25, carbs: 10, fat: 14 },
  { name: "蔬菜炒面",           calories: 400, protein: 15, carbs: 55, fat: 14 },
  { name: "番茄牛腩汤",         calories: 350, protein: 26, carbs: 22, fat: 16 },
  { name: "沙拉虾仁配红薯",     calories: 340, protein: 24, carbs: 30, fat: 12 },
];

const SNACKS: FoodDef[] = [
  { name: "希腊酸奶配坚果",     calories: 180, protein: 8,  carbs: 15, fat: 10 },
  { name: "时令水果沙拉",       calories: 120, protein: 1,  carbs: 28, fat: 0.5 },
  { name: "蛋白质能量棒",       calories: 200, protein: 15, carbs: 20, fat: 7 },
  { name: "蔬菜条配鹰嘴豆泥",   calories: 150, protein: 5,  carbs: 18, fat: 6 },
  { name: "香蕉花生酱吐司",     calories: 220, protein: 7,  carbs: 32, fat: 8 },
];

// ============================================================
// 运动类型 → 卡路里消耗率（kcal/分钟）
// ============================================================

const WORKOUT_CAL_RATE: Record<string, [number, number]> = {
  running:  [8, 13],
  cycling:  [6, 9],
  swimming: [7, 11],
  walking:  [3, 5],
  yoga:     [3, 4],
  strength: [5, 7],
  hiit:     [10, 14],
  pilates:  [3, 5],
  dance:    [5, 8],
};

// ============================================================
// 辅助函数
// ============================================================

function randBetween(rand: () => number, min: number, max: number): number {
  return Math.round((min + rand() * (max - min)) * 10) / 10;
}

function randInt(rand: () => number, min: number, max: number): number {
  return Math.floor(rand() * (max - min + 1)) + min;
}

function pick<T>(rand: () => number, arr: T[]): T {
  return arr[Math.floor(rand() * arr.length)]!;
}

function dateStr(dayOffset: number): Date {
  const d = new Date("2026-06-20T00:00:00");
  d.setDate(d.getDate() - (30 - dayOffset));
  return d;
}

// ============================================================
// 种子主逻辑
// ============================================================

async function main() {
  console.log("🌱 开始填充种子数据...\n");

  // 清空现有数据（按外键顺序）
  await prisma.workoutRecord.deleteMany();
  await prisma.dietRecord.deleteMany();
  await prisma.sleepRecord.deleteMany();
  await prisma.userProfile.deleteMany();
  console.log("✓ 已清空旧数据");

  // ---- 创建用户 ----
  for (const u of USERS) {
    await prisma.userProfile.create({
      data: {
        id: u.id,
        name: u.name,
        age: u.age,
        height: u.height,
        weight: u.weight,
        gender: u.gender,
      },
    });
  }
  console.log(`✓ 已创建 ${USERS.length} 个用户`);

  // ---- 为每个用户填充 30 天数据 ----
  let totalWorkouts = 0;
  let totalDiets = 0;
  let totalSleeps = 0;

  for (const user of USERS) {
    // 每个用户独立的随机种子
    const rng = seededRandom(
      user.id.split("").reduce((s, c) => s + c.charCodeAt(0), 0),
    );

    for (let day = 0; day < 30; day++) {
      const date = dateStr(day);

      // ========== 运动记录：每天 0-2 条 ==========
      const workoutCount = rng() < 0.15 ? 0 : rng() < 0.5 ? 1 : 2;

      for (let w = 0; w < workoutCount; w++) {
        const type = pick(rng, Object.keys(WORKOUT_CAL_RATE));
        const [calMin, calMax] = WORKOUT_CAL_RATE[type]!;
        const duration = randInt(rng, 20, 75);

        // 运动时间随机分布在 06:00-21:00
        const hour = randInt(rng, 6, 21);
        const minute = randInt(rng, 0, 59);
        const ts = new Date(date);
        ts.setHours(hour, minute, 0, 0);

        await prisma.workoutRecord.create({
          data: {
            userId: user.id,
            type,
            duration,
            calories: Math.round(duration * randBetween(rng, calMin, calMax)),
            timestamp: ts,
          },
        });
        totalWorkouts++;
      }

      // ========== 饮食记录：每天 3-4 条 ==========
      const meals: { food: FoodDef; mealType: string; hour: number }[] = [];

      // 早餐（必选）06:30-09:00
      meals.push({
        food: pick(rng, BREAKFASTS),
        mealType: "breakfast",
        hour: randInt(rng, 6, 9),
      });

      // 午餐（必选）11:30-13:30
      meals.push({
        food: pick(rng, LUNCHES),
        mealType: "lunch",
        hour: randInt(rng, 11, 14),
      });

      // 晚餐（必选）17:30-20:00
      meals.push({
        food: pick(rng, DINNERS),
        mealType: "dinner",
        hour: randInt(rng, 17, 20),
      });

      // 零食（40% 概率出现）14:00-16:30
      if (rng() < 0.4) {
        meals.push({
          food: pick(rng, SNACKS),
          mealType: "snack",
          hour: randInt(rng, 14, 17),
        });
      }

      for (const meal of meals) {
        // 营养值 ±10% 随机波动
        const jitter = (val: number) =>
          Math.round(val * randBetween(rng, 0.9, 1.1) * 10) / 10;

        const ts = new Date(date);
        ts.setHours(meal.hour, randInt(rng, 0, 59), 0, 0);

        await prisma.dietRecord.create({
          data: {
            userId: user.id,
            foodName: meal.food.name,
            calories: jitter(meal.food.calories),
            protein: jitter(meal.food.protein),
            carbs: jitter(meal.food.carbs),
            fat: jitter(meal.food.fat),
            mealType: meal.mealType,
            timestamp: ts,
          },
        });
        totalDiets++;
      }

      // ========== 睡眠记录：每天 1 条 ==========
      // 就寝时间 22:15-00:45
      const bedHour = randBetween(rng, 22, 24.75);
      const bedH = Math.floor(bedHour);
      const bedM = Math.round((bedHour - bedH) * 60);
      const startTime = new Date(date);
      startTime.setHours(bedH > 23 ? bedH - 24 : bedH, bedM, 0, 0);

      // 睡眠时长 6-9 小时
      const sleepHours = randBetween(rng, 6, 9);
      const endTime = new Date(startTime.getTime() + sleepHours * 3600000);

      // 总睡眠分钟
      const totalSleepMin = sleepHours * 60;

      // 深度睡眠 15-25% · REM 20-25%
      const deepPct = randBetween(rng, 15, 25) / 100;
      const remPct = randBetween(rng, 20, 25) / 100;
      const deepMin = Math.round(totalSleepMin * deepPct);
      const remMin = Math.round(totalSleepMin * remPct);

      // 质量与睡眠时长正相关
      const quality = sleepHours >= 8
        ? randInt(rng, 3, 5)
        : sleepHours >= 7
          ? randInt(rng, 2, 4)
          : randInt(rng, 1, 3);

      await prisma.sleepRecord.create({
        data: {
          userId: user.id,
          startTime,
          endTime,
          quality: ["poor", "fair", "good", "excellent", "excellent"][quality - 1] ?? "fair",
          deepSleepMinutes: deepMin,
          remMinutes: remMin,
        },
      });
      totalSleeps++;
    }

    console.log(`  ✓ ${user.name}: 30 天数据填充完成`);
  }

  console.log(
    `\n✅ 种子数据填充完成！` +
    `\n   用户: ${USERS.length}` +
    `\n   运动记录: ${totalWorkouts}` +
    `\n   饮食记录: ${totalDiets}` +
    `\n   睡眠记录: ${totalSleeps}`,
  );
}

main()
  .catch((e) => {
    console.error("❌ 种子填充失败:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
