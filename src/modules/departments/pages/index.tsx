import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { ChevronRight, Search } from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { getDepartmentsWithMembers } from "@/modules/employees/service/lookupsApi";
import { API_URL } from "@/http";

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

  const { data: departments = [], isLoading, isError } = useQuery({
    queryKey: ["departments-with-members", q],
    queryFn: () => getDepartmentsWithMembers(q.trim() || undefined),
  });
  const filtered = departments;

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

      {isLoading ? (
        <div className="text-sm text-muted-foreground">Loading...</div>
      ) : isError ? (
        <div className="text-sm text-red-500">Failed to load departments.</div>
      ) : (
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
                {(dept.members || []).slice(0, 5).map((m) => {
                  const avatarSrc =
                    m.avatarUrl && !m.avatarUrl.startsWith("http") ? `${API_URL}${m.avatarUrl}` : m.avatarUrl ?? undefined;
                  return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => navigate(`/employees/${m.id}`)}
                    className="flex w-full cursor-pointer items-center justify-between gap-3 rounded-xl px-2 py-1 text-left hover:bg-muted/40"
                  >
                    <div className="flex items-center gap-3">
                      <Avatar className="h-8 w-8">
                        <AvatarImage className="rounded-full object-cover" src={avatarSrc} alt={m.name} />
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
                    <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" />
                  </button>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
      )}
    </div>
  );
}

