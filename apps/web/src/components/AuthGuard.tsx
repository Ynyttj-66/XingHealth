import { useEffect } from "react";
import { Outlet, Navigate, useLocation } from "react-router-dom";
import { useAuthStore } from "../store/authStore";

export function AuthGuard() {
  const { isAuthenticated, isLoading, restoreSession, token } = useAuthStore();
  const location = useLocation();

  // 页面加载时恢复会话状态
  useEffect(() => {
    if (token && !isAuthenticated) {
      restoreSession();
    }
  }, [token, isAuthenticated, restoreSession]);

  // 加载中：旋转指示器
  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-surface-950">
        <div className="text-center">
          <div className="animate-spin h-10 w-10 border-4 border-brand-500 border-t-transparent rounded-full mx-auto mb-4" />
          <p className="text-surface-400">加载中...</p>
        </div>
      </div>
    );
  }

  // 未登录：重定向到登录页
  if (!token) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // 已登录：渲染子路由
  return <Outlet />;
}
