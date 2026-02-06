import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ChevronRight, Search } from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { mockDepartments } from "../data/mockDepartments";

function initials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("");
}

export default function DepartmentsIndexPage() {
  const navigate = useNavigate();
  const [q, setQ] = useState("");

  const filtered = useMemo(() => {
    const t = q.trim().toLowerCase();
    if (!t) return mockDepartments;
    return mockDepartments.filter((d) => d.name.toLowerCase().includes(t));
  }, [q]);

  return (
    <div className="space-y-6">
      <div className="w-full rounded-2xl bg-white p-5 shadow-sm">
        <div className="relative max-w-md">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search"
            className="h-10 pl-9"
          />
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {filtered.map((dept) => (
          <Card key={dept.key} className="rounded-2xl border-muted/60 shadow-sm">
            <CardContent className="p-5">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="text-base font-semibold text-foreground">
                    {dept.name} Department
                  </div>
                  <div className="mt-1 text-xs text-muted-foreground">
                    {dept.membersCount} Members
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => navigate(`/departments/${dept.key}`)}
                  className="text-xs font-medium text-primary hover:underline"
                >
                  View All
                </button>
              </div>

              <div className="mt-4 space-y-3">
                {dept.members.slice(0, 5).map((m) => (
                  <div
                    key={m.id}
                    className="flex items-center justify-between gap-3 rounded-xl px-2 py-1 hover:bg-muted/40"
                  >
                    <div className="flex items-center gap-3">
                      <Avatar className="h-8 w-8">
                        <AvatarImage className="rounded-full object-cover" src={m.avatarUrl} alt={m.name} />
                        <AvatarFallback>{initials(m.name)}</AvatarFallback>
                      </Avatar>
                      <div className="min-w-0">
                        <div className="truncate text-sm font-medium text-foreground">
                          {m.name}
                        </div>
                        <div className="truncate text-xs text-muted-foreground">
                          {m.role}
                        </div>
                      </div>
                    </div>
                    <ChevronRight className="h-4 w-4 text-muted-foreground" />
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

