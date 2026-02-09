import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { useEmployeeById } from "../hooks/useEmployee";
import { API_URL } from "@/http";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Eye, Download, Mail, Briefcase, User as UserIcon, CalendarCheck2, FolderKanban, Plane, Pencil } from "lucide-react";
import { useDispatch } from "react-redux";
import { prefillEmployeeEdit } from "../utils/prefillEmployeeEdit";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { usePageHeader } from "@/layout/page-header";
import { useProfile } from "@/modules/auth/hooks/useAuth";
import { canManageEmployees } from "@/config/roles";
import { getEmployeeAttendance, getEmployeeLeaves, getEmployeeProjects } from "../service/employeeApi";

function fileNameFromUrl(url: string) {
  try {
    return decodeURIComponent(url.split("/").pop() || url);
  } catch {
    return url;
  }
}

function asFileUrl(url?: string | null) {
  if (!url) return null;
  if (url.startsWith("http")) return url;
  return `${API_URL}${url}`;
}

function KeyValue({ label, value }: { label: string; value?: any }) {
  return (
    <div className="py-3 border-b border-gray-100 dark:border-gray-700">
      <div className="text-xs text-gray-500 dark:text-gray-400">{label}</div>
      <div className="text-sm font-medium text-gray-900 dark:text-gray-100 mt-1">{value || "—"}</div>
    </div>
  );
}

export default function EmployeeDetails() {
  const { id = "" } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { setHeader } = usePageHeader();
  const { data: profile } = useProfile();
  const canManage = canManageEmployees(profile?.role);
  const { data, isLoading, error } = useEmployeeById(id);

  const employee = data as any;
  const prof = employee?.EmployeeProfessional;
  const docs = employee?.EmployeeDocuments || employee?.EmployeeDocument;
  const acc = employee?.EmployeeAccount;

  const fullName = useMemo(() => {
    const n = `${employee?.firstName ?? ""} ${employee?.lastName ?? ""}`.trim();
    return n || "Employee";
  }, [employee?.firstName, employee?.lastName]);

  useEffect(() => {
    if (!fullName) return;
    setHeader({
      title: fullName,
      subtitle: `All Employee > ${fullName}`,
    });
    return () => setHeader(null);
  }, [fullName, setHeader]);

  const avatar = useMemo(() => asFileUrl(employee?.avatarUrl) || "https://randomuser.me/api/portraits/women/44.jpg", [employee?.avatarUrl]);

  const [sideTab, setSideTab] = useState<"profile" | "attendance" | "projects" | "leave">("profile");

  const { data: attendanceData, isLoading: attendanceLoading } = useQuery({
    queryKey: ["employee", id, "attendance"],
    queryFn: () => getEmployeeAttendance(id!, { limit: 50 }),
    enabled: !!id,
  });
  const { data: leavesData, isLoading: leavesLoading } = useQuery({
    queryKey: ["employee", id, "leaves"],
    queryFn: () => getEmployeeLeaves(id!, { limit: 50 }),
    enabled: !!id,
  });
  const { data: projectsData, isLoading: projectsLoading } = useQuery({
    queryKey: ["employee", id, "projects"],
    queryFn: () => getEmployeeProjects(id!),
    enabled: !!id,
  });

  const attendanceRows = attendanceData?.items ?? [];
  const projectRows = projectsData?.items ?? [];
  const leaveRows = leavesData?.items ?? [];

  if (isLoading) {
    return <div className="py-10 text-center text-sm text-gray-500 dark:text-gray-400">Loading...</div>;
  }
  if (error || !employee) {
    return <div className="py-10 text-center text-sm text-red-600 dark:text-red-400">Failed to load employee.</div>;
  }

  const documentsList: { label: string; urls: string[] }[] = [
    { label: "Appointment Letter", urls: docs?.appointmentLetterUrl ? [docs.appointmentLetterUrl] : [] },
    { label: "Salary Slips", urls: Array.isArray(docs?.salarySlipUrls) ? docs.salarySlipUrls : [] },
    { label: "Relieving Letter", urls: Array.isArray(docs?.relievingLetterUrls) ? docs.relievingLetterUrls : [] },
    { label: "Experience Letter", urls: Array.isArray(docs?.experienceLetterUrls) ? docs.experienceLetterUrls : [] },
  ];

  return (
    <div className="space-y-6">

      <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl">
        <div className="p-6 flex items-center justify-between gap-6">
          <div className="flex items-center gap-4 min-w-0">
            <img src={avatar} alt={fullName} className="w-20 h-20 rounded-2xl object-cover border border-gray-200 dark:border-gray-700" />
            <div className="min-w-0">
              <div className="text-xl font-semibold text-gray-900 dark:text-gray-100 truncate">
                {fullName}
              </div>
              <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300 mt-2">
                <Briefcase className="w-4 h-4" />
                <span className="truncate">{prof?.designation || "—"}</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300 mt-1">
                <Mail className="w-4 h-4" />
                <span className="truncate">{employee?.personalEmail || acc?.loginEmail || "—"}</span>
              </div>
            </div>
          </div>

          {canManage && (
            <Button
              className="h-11 rounded-xl w-fit bg-primary-color hover:bg-primary-color/90 text-white flex items-center gap-2"
              onClick={() => {
                prefillEmployeeEdit(dispatch, employee);
                navigate("/employees/add");
              }}
            >
              <Pencil className="w-4 h-4" />
              Edit Profile
            </Button>
          )}
        </div>

        <div className="border-t border-gray-100 dark:border-gray-700" />

        <div className="p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-3">
            <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl overflow-hidden">
              <button
                className={`w-full flex items-center gap-3 px-4 py-3 text-sm font-medium ${
                  sideTab === "profile" ? "bg-primary-color text-white" : "text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700"
                }`}
                onClick={() => setSideTab("profile")}
              >
                <UserIcon className="w-4 h-4" />
                Profile
              </button>
              <button
                className={`w-full flex items-center gap-3 px-4 py-3 text-sm ${
                  sideTab === "attendance" ? "bg-primary-color text-white" : "text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700"
                }`}
                onClick={() => setSideTab("attendance")}
              >
                <CalendarCheck2 className="w-4 h-4" />
                Attendance
              </button>
              <button
                className={`w-full flex items-center gap-3 px-4 py-3 text-sm ${
                  sideTab === "projects" ? "bg-primary-color text-white" : "text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700"
                }`}
                onClick={() => setSideTab("projects")}
              >
                <FolderKanban className="w-4 h-4" />
                Projects
              </button>
              <button
                className={`w-full flex items-center gap-3 px-4 py-3 text-sm ${
                  sideTab === "leave" ? "bg-primary-color text-white" : "text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700"
                }`}
                onClick={() => setSideTab("leave")}
              >
                <Plane className="w-4 h-4" />
                Leave
              </button>
            </div>
          </div>

          <div className="lg:col-span-9 min-w-0">
            {sideTab === "profile" ? (
              <Tabs defaultValue="personal">
                <div className="w-full overflow-x-auto">
                  <TabsList className="inline-flex min-w-max gap-6 justify-start bg-transparent border-b border-gray-200 dark:border-gray-700 rounded-none px-0 pb-0">
                    <TabsTrigger value="personal" className="rounded-none whitespace-nowrap data-[state=active]:text-primary-color">
                      Personal Information
                    </TabsTrigger>
                    <TabsTrigger value="professional" className="rounded-none whitespace-nowrap data-[state=active]:text-primary-color">
                      Professional Information
                    </TabsTrigger>
                    <TabsTrigger value="documents" className="rounded-none whitespace-nowrap data-[state=active]:text-primary-color">
                      Documents
                    </TabsTrigger>
                    <TabsTrigger value="access" className="rounded-none whitespace-nowrap data-[state=active]:text-primary-color">
                      Account Access
                    </TabsTrigger>
                  </TabsList>
                </div>

                <TabsContent value="personal" className="pt-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10">
                    <KeyValue label="First Name" value={employee?.firstName} />
                    <KeyValue label="Last Name" value={employee?.lastName} />
                    <KeyValue label="Mobile Number" value={employee?.mobileNumber} />
                    <KeyValue label="Email Address" value={employee?.personalEmail} />
                    <KeyValue label="Date of Birth" value={employee?.dateOfBirth} />
                    <KeyValue label="Marital Status" value={employee?.maritalStatus} />
                    <KeyValue label="Gender" value={employee?.gender} />
                    <KeyValue label="Nationality" value={employee?.nationality} />
                    <KeyValue label="Address" value={employee?.address} />
                    <KeyValue label="City" value={employee?.city} />
                    <KeyValue label="State" value={employee?.state} />
                    <KeyValue label="Zip Code" value={employee?.zipCode} />
                  </div>
                </TabsContent>

                <TabsContent value="professional" className="pt-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10">
                    <KeyValue label="Employee ID" value={prof?.employeeIdCode} />
                    <KeyValue label="User Name" value={prof?.username} />
                    <KeyValue label="Employee Type" value={prof?.employeeType} />
                    <KeyValue label="Email Address" value={prof?.workEmail} />
                    <KeyValue label="Department" value={prof?.Department?.name} />
                    <KeyValue label="Designation" value={prof?.designation} />
                    <KeyValue label="Working Days" value={Array.isArray(prof?.workingDays) ? prof.workingDays.join(", ") : "—"} />
                    <KeyValue label="Joining Date" value={prof?.joiningDate} />
                    <KeyValue label="Office Location" value={prof?.OfficeLocation?.name} />
                  </div>
                </TabsContent>

                <TabsContent value="documents" className="pt-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {documentsList.flatMap((g) =>
                      g.urls.map((u) => {
                        const href = asFileUrl(u) || "#";
                        return (
                          <div
                            key={u}
                            className="flex items-center justify-between gap-4 border border-gray-200 dark:border-gray-700 rounded-xl px-4 py-3"
                          >
                            <div className="text-sm text-gray-900 dark:text-gray-100 truncate">
                              {fileNameFromUrl(u)}
                            </div>
                            <div className="flex items-center gap-3">
                              <a href={href} target="_blank" rel="noreferrer" className="text-gray-600 hover:text-primary-color dark:text-gray-300">
                                <Eye className="w-4 h-4" />
                              </a>
                              <a href={href} download className="text-gray-600 hover:text-primary-color dark:text-gray-300">
                                <Download className="w-4 h-4" />
                              </a>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                </TabsContent>

                <TabsContent value="access" className="pt-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10">
                    <KeyValue label="Email Address" value={acc?.loginEmail} />
                    <KeyValue label="Slack ID" value={acc?.slackId} />
                    <KeyValue label="Skype ID" value={acc?.skypeId} />
                    <KeyValue label="Github ID" value={acc?.githubId} />
                  </div>
                </TabsContent>
              </Tabs>
            ) : sideTab === "attendance" ? (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="text-gray-900 dark:text-white">Date</TableHead>
                      <TableHead className="text-gray-900 dark:text-white">Check In</TableHead>
                      <TableHead className="text-gray-900 dark:text-white">Check Out</TableHead>
                      <TableHead className="text-gray-900 dark:text-white">Break</TableHead>
                      <TableHead className="text-gray-900 dark:text-white">Working Hours</TableHead>
                      <TableHead className="text-right text-gray-900 dark:text-white">Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {attendanceLoading ? (
                      <TableRow>
                        <TableCell colSpan={6} className="py-8 text-center text-sm text-gray-500 dark:text-gray-300">
                          Yuklanmoqda...
                        </TableCell>
                      </TableRow>
                    ) : attendanceRows.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={6} className="py-8 text-center text-sm text-gray-500 dark:text-gray-300">
                          Ma’lumot topilmadi.
                        </TableCell>
                      </TableRow>
                    ) : (
                      attendanceRows.map((r) => (
                        <TableRow key={r.id}>
                          <TableCell className="text-gray-900 dark:text-white">{r.date}</TableCell>
                          <TableCell className="text-gray-900 dark:text-white">{r.checkIn}</TableCell>
                          <TableCell className="text-gray-900 dark:text-white">{r.checkOut}</TableCell>
                          <TableCell className="text-gray-900 dark:text-white">{r["break"]}</TableCell>
                          <TableCell className="text-gray-900 dark:text-white">{r.hours}</TableCell>
                          <TableCell className="text-right">
                            <Badge
                              className={
                                r.status === "On Time"
                                  ? "bg-green-100 text-green-700 hover:bg-green-100 dark:bg-green-900/40 dark:text-green-300"
                                  : r.status === "Absent"
                                  ? "bg-gray-100 text-gray-700 hover:bg-gray-100 dark:bg-gray-700 dark:text-gray-300"
                                  : "bg-red-100 text-red-700 hover:bg-red-100 dark:bg-red-900/40 dark:text-red-300"
                              }
                            >
                              {r.status}
                            </Badge>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>
            ) : sideTab === "projects" ? (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Sr. No.</TableHead>
                      <TableHead>Project Name</TableHead>
                      <TableHead>Start Date</TableHead>
                      <TableHead>Finish Date</TableHead>
                      <TableHead className="text-right">Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {projectsLoading ? (
                      <TableRow>
                        <TableCell colSpan={5} className="py-8 text-center text-sm text-gray-500 dark:text-gray-400">
                          Yuklanmoqda...
                        </TableCell>
                      </TableRow>
                    ) : projectRows.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={5} className="py-8 text-center text-sm text-gray-500 dark:text-gray-400">
                          Ma’lumot topilmadi.
                        </TableCell>
                      </TableRow>
                    ) : (
                      projectRows.map((r) => (
                        <TableRow key={r.id}>
                          <TableCell>{r.no}</TableCell>
                          <TableCell>{r.name}</TableCell>
                          <TableCell>{r.start}</TableCell>
                          <TableCell>{r.finish}</TableCell>
                          <TableCell className="text-right">
                            <Badge
                              className={
                                r.status === "Completed"
                                  ? "bg-green-100 text-green-700 hover:bg-green-100"
                                  : "bg-amber-100 text-amber-700 hover:bg-amber-100"
                              }
                            >
                              {r.status}
                            </Badge>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Date</TableHead>
                      <TableHead>Duration</TableHead>
                      <TableHead>Days</TableHead>
                      <TableHead>Reporting Manager</TableHead>
                      <TableHead className="text-right">Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {leavesLoading ? (
                      <TableRow>
                        <TableCell colSpan={5} className="py-8 text-center text-sm text-gray-500 dark:text-gray-400">
                          Yuklanmoqda...
                        </TableCell>
                      </TableRow>
                    ) : leaveRows.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={5} className="py-8 text-center text-sm text-gray-500 dark:text-gray-400">
                          Ma’lumot topilmadi.
                        </TableCell>
                      </TableRow>
                    ) : (
                      leaveRows.map((r) => (
                        <TableRow key={r.id}>
                          <TableCell>{r.date}</TableCell>
                          <TableCell>{r.duration}</TableCell>
                          <TableCell>{r.days}</TableCell>
                          <TableCell>{r.manager}</TableCell>
                          <TableCell className="text-right">
                            <Badge
                              className={
                                r.status === "Approved"
                                  ? "bg-green-100 text-green-700 hover:bg-green-100"
                                  : r.status === "Pending"
                                  ? "bg-amber-100 text-amber-700 hover:bg-amber-100"
                                  : "bg-red-100 text-red-700 hover:bg-red-100"
                              }
                            >
                              {r.status}
                            </Badge>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

