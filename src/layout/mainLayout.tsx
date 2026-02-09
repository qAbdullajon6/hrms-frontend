import React from "react";
import {
  Apple,
  Bell,
  Briefcase,
  CalendarDays,
  CalendarCheck2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Gift,
  LayoutDashboard,
  Loader,
  Moon,
  Settings,
  Sun,
  Users,
  User,
  LogOut,
  UsersRound,
  Wallet,
  BriefcaseBusiness,
  LockKeyhole,
  MessageCircleWarning,
  UserRound,
} from "lucide-react";
import { useTheme } from "@/components/theme-provider";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { useEffect, useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { useProfile, useAuth, useLogout } from "@/modules/auth/hooks/useAuth";
import { API_URL } from "@/http";
import { PageHeaderProvider, type PageHeader } from "@/layout/page-header";
import { getNotificationsList } from "@/modules/notifications/service/notificationsApi";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { getRoleLabel } from "@/config/roles";

const menuItems = [
  { icon: <LayoutDashboard className="w-5 h-5" />, label: "Dashboard", path: "/" },
  { icon: <Users className="w-5 h-5" />, label: "All Employees", path: "/employees" },
  { icon: <UsersRound className="w-5 h-5" />, label: "All Departments", path: "/departments" },
  { icon: <CalendarCheck2 className="w-5 h-5" />, label: "Attendance", path: "/attendance" },
  { icon: <Wallet className="w-5 h-5" />, label: "Payroll", path: "/payroll" },
  { icon: <Briefcase className="w-5 h-5" />, label: "Jobs", path: "/jobs" },
  { icon: <ClipboardList className="w-5 h-5" />, label: "Candidates", path: "/candidates" },
  { icon: <CalendarDays className="w-5 h-5" />, label: "Leaves", path: "/leaves" },
  { icon: <Gift className="w-5 h-5" />, label: "Holidays", path: "/holidays" },
  { icon: <Settings className="w-5 h-5" />, label: "Settings", path: "/settings" },
];

const MainLayout = React.memo(function MainLayout() {
  const { user, isLoading } = useAuth();
  const logout = useLogout();
  const location = useLocation();
  const navigate = useNavigate();
  const [pageHeaderOverride, setPageHeaderOverride] = useState<PageHeader | null>(null);

  const { theme, setTheme } = useTheme();
  const setLight = () => setTheme("light");
  const setDark = () => setTheme("dark");

  // Profile checking with automatic token refresh
  const { data: profile, isLoading: profileLoading } = useProfile();

  // Dropdown states
  const [isProfileDropdownOpen, setIsProfileDropdownOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [logoutConfirmOpen, setLogoutConfirmOpen] = useState(false);

  // Sidebar collapse (persist in localStorage)
  const [sidebarCollapsed, setSidebarCollapsed] = useState(() => {
    try {
      return localStorage.getItem("sidebarCollapsed") === "true";
    } catch {
      return false;
    }
  });
  const toggleSidebar = () => {
    setSidebarCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem("sidebarCollapsed", String(next));
      } catch {}
      return next;
    });
  };
  const sidebarW = sidebarCollapsed ? "w-20" : "w-64";
  const contentML = sidebarCollapsed ? "ml-20" : "ml-64";
  const headerLeft = sidebarCollapsed ? "left-20" : "left-64";

  const { data: notifications = [] } = useQuery({
    queryKey: ["notifications-header"],
    queryFn: () => getNotificationsList(),
    staleTime: 60 * 1000,
  });
  const unreadCount = notifications.length;
  const recentNotifications = notifications.slice(0, 5);

  function NotificationIcon({ kind }: { kind?: "user" | "briefcase" | "lock" | "alert" }) {
    if (kind === "briefcase") return <BriefcaseBusiness className="h-4 w-4 text-primary-color" />;
    if (kind === "lock") return <LockKeyhole className="h-4 w-4 text-primary-color" />;
    if (kind === "alert") return <MessageCircleWarning className="h-4 w-4 text-primary-color" />;
    return <UserRound className="h-4 w-4 text-primary-color" />;
  }

  // Get user name from profile or email
  const userName = useMemo(() => {
    const p = profile as any;
    const first = p?.firstName || user?.firstName;
    const last = p?.lastName || user?.lastName;
    const full = [first, last].filter(Boolean).join(" ").trim();
    if (full) return full;
    const email = p?.email || user?.email;
    return email?.split("@")[0] || "User";
  }, [profile, user]);

  const userRoleLabel = useMemo(() => {
    const p = profile as any;
    const role = (p?.role || user?.role) as string | undefined;
    return getRoleLabel(role);
  }, [profile, user]);

  const avatarSrc = useMemo(() => {
    const p = profile as any;
    const url: string | undefined | null = p?.avatarUrl || user?.avatarUrl;
    if (!url) return null;
    if (url.startsWith("http")) return url;
    return `${API_URL}${url}`;
  }, [profile, user]);

  const headerMeta = useMemo(() => {
    const pathname = location.pathname;
    if (pathname === "/") {
      return { title: `Hello ${userName} 👋🏻`, subtitle: "Good Morning" };
    }
    if (pathname === "/employees") {
      return { title: "All Employees", subtitle: "All Employee Information" };
    }
    if (pathname.startsWith("/employees/add")) {
      return { title: "Add New Employee", subtitle: "All Employee  ›  Add New Employee" };
    }
    if (pathname === "/departments") {
      return { title: "All Departments", subtitle: "All Departments Information" };
    }
    if (pathname === "/attendance") {
      return { title: "Attendance", subtitle: "Attendance Overview" };
    }
    if (pathname === "/notifications") {
      return { title: "Notifications", subtitle: "All Notifications" };
    }
    if (pathname === "/profile") {
      return { title: "Profile", subtitle: "My Profile" };
    }
    return { title: "HRMS", subtitle: "" };
  }, [location.pathname, userName]);

  // Clear page override on route change (page will set again if needed)
  useEffect(() => {
    setPageHeaderOverride(null);
  }, [location.pathname]);

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Element;
      if (isProfileDropdownOpen && !target.closest(".profile-dropdown")) setIsProfileDropdownOpen(false);
      if (isNotificationsOpen && !target.closest(".notifications-dropdown")) setIsNotificationsOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isProfileDropdownOpen, isNotificationsOpen]);

  // Show loading while checking authentication
  if (isLoading || profileLoading) {
    return (
      <div className="fixed inset-0 bg-white dark:bg-[#16151c] flex items-center justify-center z-50">
        <Loader className="animate-spin w-8 h-8" />
      </div>
    );
  }

  // AuthGuard already handles authentication checks, so we don't need to redirect here
  
  return (
    <PageHeaderProvider setHeader={setPageHeaderOverride}>
    <div className="min-h-screen w-full dark:bg-[#16151c] text-gray-800">
      {/* Sidebar — ochiladi/yopiladi */}
      <aside
        className={`${sidebarW} fixed left-0 top-0 bg-white dark:bg-gray-800 flex flex-col justify-between h-screen z-40 border-r border-gray-200 dark:border-gray-700 transition-[width] duration-300 ease-in-out overflow-hidden`}
      >
        <div>
          <div className="p-4 font-bold text-xl flex items-center gap-3 min-w-0">
            <div className="flex items-center justify-center w-9 h-9 shrink-0 bg-primary-color rounded-full">
              <Apple color="white" size={20} />
            </div>
            {!sidebarCollapsed && <span className="truncate">HRMS</span>}
          </div>
          <nav className="flex flex-col gap-1 px-3 py-2">
            {menuItems.map((item, i) => (
              <NavLink
                to={item.path}
                key={i}
                title={sidebarCollapsed ? item.label : undefined}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-xl text-sm font-medium w-full transition-all duration-200 py-2.5 px-3
        ${isActive ? "bg-[#7152F30D] dark:bg-[#7152F31A] text-primary-color" : "text-gray-700 dark:text-gray-300 hover:bg-[#7152F30D] dark:hover:bg-[#7152F31A] hover:text-primary-color"}
        ${sidebarCollapsed ? "justify-center" : ""}`
                }
              >
                {({ isActive }) => (
                  <>
                    <div
                      className={`shrink-0 w-[3px] h-8 rounded-sm transition-all duration-200 ${isActive ? "bg-primary-color" : ""}`}
                    />
                    <span className="shrink-0">{item.icon}</span>
                    {!sidebarCollapsed && <span className="truncate">{item.label}</span>}
                  </>
                )}
              </NavLink>
            ))}
          </nav>
          <button
            onClick={toggleSidebar}
            className="mt-2 mx-3 flex items-center justify-center gap-2 rounded-xl text-sm text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 py-2 w-full"
            aria-label={sidebarCollapsed ? "Open sidebar" : "Close sidebar"}
          >
            {sidebarCollapsed ? <ChevronRight className="w-5 h-5" /> : <ChevronLeft className="w-5 h-5" />}
          </button>
        </div>
        <div className={`p-3 flex gap-2 ${sidebarCollapsed ? "flex-col items-center" : "justify-between items-center"}`}>
          <button
            onClick={setLight}
            title="Light"
            className={`${theme === "light" ? "bg-primary-color text-white" : "text-black dark:text-white"} flex items-center justify-center gap-2 text-sm py-2 px-3 rounded-md shrink-0`}
          >
            <Sun className="w-4 h-4" />
            {!sidebarCollapsed && <span>Light</span>}
          </button>
          <button
            onClick={setDark}
            title="Dark"
            className={`${theme === "dark" ? "bg-primary-color text-white" : "text-black dark:text-white"} flex items-center justify-center gap-2 text-sm py-2 px-3 rounded-md shrink-0`}
          >
            <Moon className="w-4 h-4" />
            {!sidebarCollapsed && <span>Dark</span>}
          </button>
        </div>
      </aside>

      <div className={`${contentML} flex flex-col min-h-screen transition-[margin-left] duration-300 ease-in-out`}>
        <header className={`fixed top-0 ${headerLeft} right-0 flex justify-between items-center px-6 py-4 bg-white dark:bg-gray-800 z-30 shadow-sm border-b border-gray-200 dark:border-gray-700 transition-[left] duration-300 ease-in-out`}>
          <div>
            <p className="text-xl font-semibold flex items-center gap-1 text-gray-900 dark:text-gray-100">
              {(pageHeaderOverride ?? headerMeta).title}
            </p>
            {(pageHeaderOverride ?? headerMeta).subtitle ? (
              <p className="text-sm text-gray-500 dark:text-gray-400">
                {(pageHeaderOverride ?? headerMeta).subtitle}
              </p>
            ) : null}
          </div>

          <div className="flex items-center gap-4">
            <div className="relative notifications-dropdown">
              <button
                onClick={() => setIsNotificationsOpen(!isNotificationsOpen)}
                className={`w-10 h-10 flex items-center justify-center rounded-lg transition relative border ${
                  isNotificationsOpen
                    ? "bg-primary-color/10 dark:bg-primary-color/20 border-primary-color/30 text-primary-color"
                    : "border-transparent hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-600 dark:text-gray-300"
                }`}
                aria-label="Notifications"
              >
                <Bell className="w-5 h-5" />
                {unreadCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 bg-red-500 rounded-full text-[10px] flex items-center justify-center text-white font-semibold ring-2 ring-white dark:ring-gray-800">
                    {unreadCount > 99 ? "99+" : unreadCount}
                  </span>
                )}
              </button>
              {isNotificationsOpen && (
                <>
                  <div
                    className="fixed inset-0 z-40"
                    aria-hidden
                    onClick={() => setIsNotificationsOpen(false)}
                  />
                  <div className="absolute right-0 mt-2 w-80 z-50 overflow-hidden rounded-xl shadow-xl border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-800">
                    <div className="p-3 border-b border-gray-200 dark:border-gray-600 flex justify-between items-center bg-white dark:bg-gray-800">
                      <span className="font-semibold text-gray-900 dark:text-gray-100">Bildirishnomalar</span>
                      <button
                        onClick={() => { setIsNotificationsOpen(false); navigate("/notifications"); }}
                        className="text-sm text-primary-color hover:underline font-medium"
                      >
                        Barchasi
                      </button>
                    </div>
                    <div className="max-h-72 overflow-y-auto overflow-x-hidden bg-white dark:bg-gray-800 notifications-dropdown-list pr-1">
                      {recentNotifications.length === 0 ? (
                        <div className="p-6 text-center text-sm text-gray-500 dark:text-gray-400 bg-white dark:bg-gray-800">
                          Bildirishnoma yo‘q
                        </div>
                      ) : (
                        recentNotifications.map((n) => (
                          <button
                            key={n.id}
                            onClick={() => { setIsNotificationsOpen(false); navigate("/notifications"); }}
                            className="w-full text-left px-4 py-3 hover:bg-gray-50 dark:hover:bg-gray-700/80 border-b border-gray-100 dark:border-gray-700 last:border-0 transition bg-white dark:bg-gray-800"
                          >
                            <div className="flex gap-3">
                              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary-color/10 dark:bg-primary-color/20">
                                <NotificationIcon kind={n.icon ?? "user"} />
                              </div>
                              <div className="min-w-0 flex-1">
                                <p className="text-sm font-medium text-gray-900 dark:text-gray-100 truncate">{n.title}</p>
                                <p className="text-xs text-gray-500 dark:text-gray-400 truncate mt-0.5">{n.message}</p>
                                <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">{n.time}</p>
                              </div>
                            </div>
                          </button>
                        ))
                      )}
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* Profile dropdown */}
            <div className="relative profile-dropdown">
              <button
                onClick={() => setIsProfileDropdownOpen(!isProfileDropdownOpen)}
                className="flex items-center gap-3 bg-white dark:bg-gray-700 px-3 py-2 rounded-md border border-[#A2A1A833] hover:bg-gray-50 dark:hover:bg-gray-600 transition cursor-pointer"
              >
                {avatarSrc ? (
                  <img
                    src={avatarSrc}
                    alt={userName}
                    className="w-8 h-8 rounded-md object-cover"
                  />
                ) : (
                  <div className="w-8 h-8 rounded-md bg-gray-200 dark:bg-gray-600 flex items-center justify-center text-xs font-medium text-gray-600 dark:text-gray-300">
                    {userName.slice(0, 2).toUpperCase()}
                  </div>
                )}
                <div className="text-sm text-left leading-tight hidden sm:block">
                  <div className="font-medium">{userName}</div>
                  <div className="text-gray-500 text-xs">{userRoleLabel}</div>
                </div>
                <ChevronDown className="w-4 h-4 text-gray-400" />
              </button>

              {/* Profile dropdown menu */}
              {isProfileDropdownOpen && (
                <div className="absolute right-0 mt-2 w-64 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 z-50">
                  <div className="p-4 border-b border-gray-200 dark:border-gray-600">
                    <div className="flex items-center gap-3">
                      {avatarSrc ? (
                        <img
                          src={avatarSrc}
                          alt={userName}
                          className="w-10 h-10 rounded-md object-cover"
                        />
                      ) : (
                        <div className="w-10 h-10 rounded-md bg-gray-200 dark:bg-gray-600 flex items-center justify-center text-sm font-medium text-gray-600 dark:text-gray-300">
                          {userName.slice(0, 2).toUpperCase()}
                        </div>
                      )}
                      <div>
                        <div className="font-medium text-gray-900 dark:text-gray-100">{userName}</div>
                        <div className="text-xs text-gray-500 dark:text-gray-400">{(profile as any)?.email || user?.email}</div>
                      </div>
                    </div>
                  </div>

                  <div className="py-2">
                    <button
                      onClick={() => {
                        setIsProfileDropdownOpen(false);
                        navigate("/profile");
                      }}
                      className="w-full flex items-center gap-3 px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition"
                    >
                      <User className="w-4 h-4" />
                      Profile
                    </button>
                    <button
                      onClick={() => {
                        setIsProfileDropdownOpen(false);
                        navigate("/settings");
                      }}
                      className="w-full flex items-center gap-3 px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition"
                    >
                      <Settings className="w-4 h-4" />
                      Settings
                    </button>
                  </div>

                  <div className="border-t border-gray-200 dark:border-gray-600 py-2">
                    <button
                      onClick={() => {
                        setIsProfileDropdownOpen(false);
                        setLogoutConfirmOpen(true);
                      }}
                      className="w-full flex items-center gap-3 px-4 py-2 text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 transition"
                    >
                      <LogOut className="w-4 h-4" />
                      Logout
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Main content */}
        <main className="flex-1 overflow-y-auto overflow-x-hidden p-6 bg-gray-50 dark:bg-gray-900 mt-20">
          <Outlet />
        </main>
      </div>

      <AlertDialog open={logoutConfirmOpen} onOpenChange={setLogoutConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Logout</AlertDialogTitle>
            <AlertDialogDescription>
              Rostan ham tizimdan chiqmoqchimisiz?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                setLogoutConfirmOpen(false);
                logout();
              }}
            >
              Yes, Logout
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
    </PageHeaderProvider>
  );
});

MainLayout.displayName = 'MainLayout';

export default MainLayout;