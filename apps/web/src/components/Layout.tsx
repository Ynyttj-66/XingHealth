import { Outlet, NavLink, useLocation, useNavigate } from "react-router-dom";
import { Activity, UtensilsCrossed, Moon, User, Home, LogOut } from "lucide-react";
import { useAuthStore } from "../store/authStore";

const NAV_ITEMS = [
  { to: "/", icon: Home, label: "首页" },
  { to: "/workout", icon: Activity, label: "运动" },
  { to: "/diet", icon: UtensilsCrossed, label: "饮食" },
  { to: "/sleep", icon: Moon, label: "睡眠" },
  { to: "/profile", icon: User, label: "我的" },
];

export function Layout() {
  const location = useLocation();
  const navigate = useNavigate();
  const { profile, logout } = useAuthStore();

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  return (
    <div className="flex h-screen overflow-hidden">
      {/* ---- 侧边导航 ---- */}
      <aside className="hidden md:flex flex-col w-64 bg-surface-900 border-r border-surface-800 p-6">
        {/* Logo */}
        <div className="flex items-center gap-3 mb-10">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-500">
            <Activity className="h-5 w-5 text-white" />
          </div>
          <span className="text-xl font-extrabold tracking-tight">
            Xing<span className="text-brand-400">Health</span>
          </span>
        </div>

        {/* 导航链接 */}
        <nav className="flex flex-col gap-1">
          {NAV_ITEMS.map(({ to, icon: Icon, label }) => {
            const isActive = to === "/"
              ? location.pathname === "/"
              : location.pathname.startsWith(to);
            return (
              <NavLink
                key={to}
                to={to}
                className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-all duration-200 ${
                  isActive
                    ? "bg-brand-500/10 text-brand-400"
                    : "text-surface-400 hover:bg-surface-800 hover:text-surface-200"
                }`}
              >
                <Icon className="h-5 w-5" />
                {label}
              </NavLink>
            );
          })}
        </nav>

        {/* 底部信息 */}
        <div className="mt-auto pt-6 border-t border-surface-800 space-y-3">
          {profile && (
            <p className="text-sm text-surface-400 truncate">
              {profile.name}
            </p>
          )}
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 text-xs text-surface-500 hover:text-red-400 transition-colors w-full"
          >
            <LogOut className="h-4 w-4" />
            退出登录
          </button>
          <p className="text-xs text-surface-600">XingHealth v1.0.0</p>
        </div>
      </aside>

      {/* ---- 主内容区 ---- */}
      <main className="flex-1 overflow-y-auto bg-surface-950">
        <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
          <Outlet />
        </div>
      </main>

      {/* ---- 移动端底部导航 ---- */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-50 flex items-center justify-around
                      bg-surface-900/95 backdrop-blur border-t border-surface-800 px-2 py-3">
        {NAV_ITEMS.map(({ to, icon: Icon, label }) => {
          const isActive = to === "/"
            ? location.pathname === "/"
            : location.pathname.startsWith(to);
          return (
            <NavLink
              key={to}
              to={to}
              className={`flex flex-col items-center gap-1 text-xs font-medium transition-colors ${
                isActive ? "text-brand-400" : "text-surface-500"
              }`}
            >
              <Icon className="h-5 w-5" />
              {label}
            </NavLink>
          );
        })}
      </nav>
    </div>
  );
}
