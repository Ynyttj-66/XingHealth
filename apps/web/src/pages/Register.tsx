import { useState, type FormEvent } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuthStore } from "../store/authStore";
import { Activity, UserPlus } from "lucide-react";
import { Gender } from "@xing-health/shared";

export function Register() {
  const navigate = useNavigate();
  const location = useLocation();
  const { register, isLoading, error, clearError } = useAuthStore();

  // 注册成功后跳回用户原本想访问的页面
  const from =
    (location.state as { from?: { pathname: string } })?.from?.pathname || "/";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [age, setAge] = useState(25);
  const [height, setHeight] = useState(170);
  const [weight, setWeight] = useState(65);
  const [gender, setGender] = useState<Gender>(Gender.Other);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    try {
      await register(email, password, name, age, height, weight, gender);
      navigate(from, { replace: true });
    } catch {
      // 错误由 store 处理
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-surface-950 px-4 py-8">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-3 mb-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-500">
              <Activity className="h-6 w-6 text-white" />
            </div>
            <span className="text-2xl font-extrabold tracking-tight">
              Xing<span className="text-brand-400">Health</span>
            </span>
          </div>
          <p className="text-surface-400">创建你的健康账户</p>
        </div>

        {/* 表单 */}
        <div className="card">
          <form onSubmit={handleSubmit} className="space-y-5">
            {error && (
              <div className="rounded-lg bg-red-500/10 border border-red-500/20 px-4 py-3 text-sm text-red-400">
                {error}
              </div>
            )}

            {/* 账户信息 */}
            <div>
              <label className="block text-sm font-medium text-surface-300 mb-1">
                邮箱
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (error) clearError();
                }}
                className="input-field"
                placeholder="your@email.com"
                required
                autoComplete="email"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-surface-300 mb-1">
                密码
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (error) clearError();
                }}
                className="input-field"
                placeholder="至少 8 位字符"
                required
                minLength={8}
                autoComplete="new-password"
              />
            </div>

            {/* 分隔线 */}
            <div className="border-t border-surface-800 pt-4">
              <p className="text-xs text-surface-500 mb-4">健康基础信息</p>
            </div>

            {/* 个人信息 */}
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-sm font-medium text-surface-300 mb-1">
                  姓名
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="input-field"
                  placeholder="你的名字"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-surface-300 mb-1">
                  性别
                </label>
                <select
                  value={gender}
                  onChange={(e) => setGender(e.target.value as Gender)}
                  className="input-field"
                >
                  <option value={Gender.Male}>男</option>
                  <option value={Gender.Female}>女</option>
                  <option value={Gender.Other}>其他</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-surface-300 mb-1">
                  年龄
                </label>
                <input
                  type="number"
                  value={age}
                  onChange={(e) => setAge(Number(e.target.value))}
                  className="input-field"
                  min={1}
                  max={150}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-surface-300 mb-1">
                  身高 (cm)
                </label>
                <input
                  type="number"
                  value={height}
                  onChange={(e) => setHeight(Number(e.target.value))}
                  className="input-field"
                  min={50}
                  max={300}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-surface-300 mb-1">
                  体重 (kg)
                </label>
                <input
                  type="number"
                  value={weight}
                  onChange={(e) => setWeight(Number(e.target.value))}
                  className="input-field"
                  min={20}
                  max={500}
                  step={0.1}
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="btn-primary w-full flex items-center justify-center gap-2"
            >
              {isLoading ? (
                <span className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full" />
              ) : (
                <UserPlus className="h-4 w-4" />
              )}
              {isLoading ? "注册中..." : "创建账户"}
            </button>
          </form>
        </div>

        <p className="text-center text-sm text-surface-500 mt-6">
          已有账户？{" "}
          <Link to="/login" className="text-brand-400 hover:text-brand-300 font-medium">
            立即登录
          </Link>
        </p>
      </div>
    </div>
  );
}
