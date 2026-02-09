import { useEffect } from "react";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { User, Briefcase, FileText, Lock } from "lucide-react";
import { useProfile } from "@/modules/auth/hooks/useAuth";
import { canManageEmployees } from "@/config/roles";
import { toast } from "sonner";

const steps = [
  { key: "personal", label: "Personal Information", icon: User, path: "/employees/add" },
  { key: "professional", label: "Professional Information", icon: Briefcase, path: "/employees/add/step-two" },
  { key: "documents", label: "Documents", icon: FileText, path: "/employees/add/step-three" },
  { key: "access", label: "Account Access", icon: Lock, path: "/employees/add/step-four" },
] as const;

export default function EmployeesAdd() {
  const location = useLocation();
  const navigate = useNavigate();
  const { data: profile, isLoading: profileLoading } = useProfile();
  const canManage = canManageEmployees(profile?.role);

  useEffect(() => {
    if (profileLoading) return;
    if (!canManage) {
      toast.error("Access denied. Only HR and Admin can add employees.");
      navigate("/employees", { replace: true });
    }
  }, [canManage, profileLoading, navigate]);

  const current = steps.find((s) => s.path === location.pathname) ?? steps[0];

  if (!profileLoading && !canManage) {
    return null;
  }

  return (
    <div className="w-full max-w-5xl mx-auto min-w-0">
      <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl p-6 sm:p-8">
        <Tabs
          value={current.key}
          onValueChange={(value) => {
            const step = steps.find((s) => s.key === value);
            if (step) navigate(step.path);
          }}
        >
          <TabsList className="flex justify-start flex-wrap gap-2 sm:gap-4 w-full h-auto p-2 bg-gray-100 dark:bg-gray-700/50 rounded-xl">
            {steps.map((s) => {
              const Icon = s.icon;
              return (
                <TabsTrigger
                  key={s.key}
                  value={s.key}
                  className="flex items-center gap-2 flex-shrink-0 min-w-0 px-4 py-2.5 rounded-lg data-[state=active]:bg-white dark:data-[state=active]:bg-gray-700 data-[state=active]:shadow-sm"
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="whitespace-nowrap text-sm sm:text-base">{s.label}</span>
                </TabsTrigger>
              );
            })}
          </TabsList>
        </Tabs>

        <div className="pt-6 sm:pt-8 w-full min-w-0">
          <Outlet />
        </div>
      </div>
    </div>
  );
}