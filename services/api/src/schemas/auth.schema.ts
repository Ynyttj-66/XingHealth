// XingHealth API — 认证相关 Zod 校验 Schema

import { z } from "zod";
import { Gender } from "@xing-health/shared";

/** 用户注册请求校验 */
export const registerSchema = z.object({
  email: z.string().email("请输入有效的邮箱地址"),
  password: z.string().min(8, "密码长度至少为 8 位"),
  name: z.string().min(1, "姓名不能为空").max(50, "姓名不能超过 50 个字符"),
  age: z.number().int().min(1, "年龄必须大于 0").max(150, "年龄不能超过 150"),
  height: z.number().min(50, "身高不能低于 50cm").max(300, "身高不能超过 300cm"),
  weight: z.number().min(20, "体重不能低于 20kg").max(500, "体重不能超过 500kg"),
  gender: z.nativeEnum(Gender, {
    errorMap: () => ({ message: "请选择有效的性别" }),
  }),
});

export type RegisterInput = z.infer<typeof registerSchema>;

/** 用户登录请求校验 */
export const loginSchema = z.object({
  email: z.string().email("请输入有效的邮箱地址"),
  password: z.string().min(1, "密码不能为空"),
});

export type LoginInput = z.infer<typeof loginSchema>;
