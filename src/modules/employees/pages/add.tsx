import { Outlet, useLocation, useNavigate } from "react-router-dom";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { User, Briefcase, FileText, Lock } from "lucide-react";

const steps = [
  { key: "personal", label: "Personal Information", icon: User, path: "/employees/add" },
  { key: "professional", label: "Professional Information", icon: Briefcase, path: "/employees/add/step-two" },
  { key: "documents", label: "Documents", icon: FileText, path: "/employees/add/step-three" },
  { key: "access", label: "Account Access", icon: Lock, path: "/employees/add/step-four" },
] as const;

export default function EmployeesAdd() {
  const location = useLocation();
  const navigate = useNavigate();

  const current = steps.find((s) => s.path === location.pathname) ?? steps[0];

  return (
    <div className="w-full">
      <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl p-6">
        <Tabs
          value={current.key}
          onValueChange={(value) => {
            const step = steps.find((s) => s.key === value);
            if (step) navigate(step.path);
          }}
        >
          <TabsList className="flex gap-6 justify-start w-full">
            {steps.map((s) => {
              const Icon = s.icon;
              return (
                <TabsTrigger key={s.key} value={s.key} className="flex items-center gap-2">
                  <Icon className="w-4 h-4" />
                  <span className="hidden md:inline">{s.label}</span>
                </TabsTrigger>
              );
            })}
          </TabsList>
        </Tabs>

        <div className="pt-6">
          <Outlet />
        </div>
      </div>
    </div>
  );
}