import React from "react";
import {
  Apple,
  Bell,
  Briefcase,
  CalendarDays,
  CalendarCheck2,
  ChevronDown,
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
} from "lucide-react";
import { useTheme } from "@/components/theme-provider";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { useEffect, useState, useMemo } from "react";
import { useProfile, useAuth, useLogout } from "@/modules/auth/hooks/useAuth";
import { API_URL } from "@/http";
import { PageHeaderProvider, type PageHeader } from "@/layout/page-header";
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
  const [logoutConfirmOpen, setLogoutConfirmOpen] = useState(false);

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
    if (role === "admin") return "Administrator";
    return "Employee";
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
      if (isProfileDropdownOpen && !target.closest('.profile-dropdown')) {
        setIsProfileDropdownOpen(false);
      }
    };

    if (isProfileDropdownOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [isProfileDropdownOpen]);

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
      {/* Sidebar */}
      <aside className="fixed left-0 top-0 w-64 bg-white dark:bg-gray-800 flex flex-col justify-between h-screen z-40 border-r border-gray-200 dark:border-gray-700">
        <div>
          <div className="p-6 font-bold text-xl flex items-center gap-4">
            <div className="flex items-center justify-center w-9 h-9 bg-primary-color rounded-full">
              <Apple color="white" size={20} />
            </div>
            <span>HRMS</span>
          </div>
          <nav className="flex flex-col gap-1 px-4">
            {menuItems.map((item, i) => (
              <NavLink
                to={item.path}
                key={i}
                className={({ isActive }) =>
                  `flex items-center gap-2 rounded-xl text-sm font-medium w-full transition-all duration-200
        ${isActive ? "bg-[#7152F30D] dark:bg-[#7152F31A] text-primary-color" : "text-gray-700 dark:text-gray-300 hover:bg-[#7152F30D] dark:hover:bg-[#7152F31A] hover:text-primary-color"}`
                }
              >
                {({ isActive }) => (
                  <>
                    <div
                      className={`w-[3px] h-11 rounded-sm transition-all duration-200 ${isActive ? "bg-primary-color" : ""
                        }`}
                    ></div>
                    {item.icon}
                    {item.label}
                  </>
                )}
              </NavLink>
            ))}
          </nav>
        </div>
        <div className="p-4 flex justify-between items-center max-w-[220px] mx-auto w-full">
          <button
            onClick={setLight}
            className={`${theme === "light" ? "bg-primary-color text-white" : "text-black dark:text-white"} flex items-center gap-2 text-sm py-[13px] px-[18px] rounded-md`}
          >
            <Sun className="w-4 h-4" />
            Light
          </button>
          <button
            onClick={setDark}
            className={`${theme === "dark" ? "bg-primary-color text-white" : "text-black dark:text-white"} flex items-center gap-2 text-sm py-[13px] px-[18px] rounded-md`}
          >
            <Moon className="w-4 h-4" />
            Dark
          </button>
        </div>
      </aside>

      <div className="ml-64 flex flex-col min-h-screen">
        <header className="fixed top-0 left-64 right-0 flex justify-between items-center px-6 py-4 bg-white dark:bg-gray-800 z-30 shadow-sm border-b border-gray-200 dark:border-gray-700">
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
            <button
              onClick={() => navigate("/notifications")}
              className="w-12 h-12 flex items-center justify-center rounded-md hover:bg-gray-100 dark:hover:bg-gray-700 transition relative"
              aria-label="Notifications"
            >
              <Bell className="w-5 h-5 text-gray-600 dark:text-gray-300" />
              <span className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full text-xs flex items-center justify-center text-white">
                3
              </span>
            </button>

            {/* Profile dropdown */}
            <div className="relative profile-dropdown">
              <button
                onClick={() => setIsProfileDropdownOpen(!isProfileDropdownOpen)}
                className="flex items-center gap-3 bg-white dark:bg-gray-700 px-3 py-2 rounded-md border border-[#A2A1A833] hover:bg-gray-50 dark:hover:bg-gray-600 transition cursor-pointer"
              >
                <img
                  src={avatarSrc || "https://randomuser.me/api/portraits/men/32.jpg"}
                  alt={userName}
                  className="w-8 h-8 rounded-md object-cover"
                />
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
                      <img
                        src={avatarSrc || "https://randomuser.me/api/portraits/men/32.jpg"}
                        alt={userName}
                        className="w-10 h-10 rounded-md object-cover"
                      />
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
        <main className="flex-1 overflow-y-auto p-6 bg-gray-50 dark:bg-gray-900 mt-20">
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