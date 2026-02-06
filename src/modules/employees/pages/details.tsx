import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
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

  // Static (for now) - later we can connect backend APIs
  const attendanceRows = [
    { date: "July 01, 2023", checkIn: "09:28 AM", checkOut: "07:00 PM", break: "00:30 Min", hours: "09:02 Hrs", status: "On Time" },
    { date: "July 02, 2023", checkIn: "09:20 AM", checkOut: "07:00 PM", break: "00:20 Min", hours: "09:20 Hrs", status: "On Time" },
    { date: "July 03, 2023", checkIn: "09:25 AM", checkOut: "07:00 PM", break: "00:30 Min", hours: "09:05 Hrs", status: "On Time" },
    { date: "July 04, 2023", checkIn: "09:45 AM", checkOut: "07:00 PM", break: "00:40 Min", hours: "08:35 Hrs", status: "Late" },
    { date: "July 05, 2023", checkIn: "10:00 AM", checkOut: "07:00 PM", break: "00:30 Min", hours: "08:30 Hrs", status: "Late" },
  ];

  const projectRows = [
    { no: 1, name: "Amongus - Discovery Phase", start: "Feb 01, 2023", finish: "Mar 05, 2023", status: "Completed" },
    { no: 2, name: "Wildcard - Development Project", start: "Feb 12, 2023", finish: "April 20, 2023", status: "Completed" },
    { no: 3, name: "Hingutsan Web Development", start: "April 05, 2023", finish: "October 05, 2023", status: "In Process" },
    { no: 4, name: "Montilisiy Ecommerce Platform", start: "May 12, 2023", finish: "August 12, 2023", status: "In Process" },
  ];

  const leaveRows = [
    { date: "July 01, 2023", duration: "July 05 - July 08", days: "3 Days", manager: "Mark Willians", status: "Pending" },
    { date: "Apr 05, 2023", duration: "Apr 06 - Apr 10", days: "4 Days", manager: "Mark Willians", status: "Approved" },
    { date: "Mar 12, 2023", duration: "Mar 14 - Mar 16", days: "2 Days", manager: "Mark Willians", status: "Approved" },
    { date: "Feb 01, 2023", duration: "Feb 02 - Feb 10", days: "8 Days", manager: "Mark Willians", status: "Approved" },
    { date: "Jan 01, 2023", duration: "Jan 16 - Jan 19", days: "3 Days", manager: "Mark Willians", status: "Reject" },
  ];

  return (
    <div className="space-y-6">
      <div className="text-sm text-gray-500 dark:text-gray-400 truncate">
        All Employee &nbsp;›&nbsp; {fullName}
      </div>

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
                      <TableHead>Date</TableHead>
                      <TableHead>Check In</TableHead>
                      <TableHead>Check Out</TableHead>
                      <TableHead>Break</TableHead>
                      <TableHead>Working Hours</TableHead>
                      <TableHead className="text-right">Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {attendanceRows.map((r) => (
                      <TableRow key={r.date}>
                        <TableCell>{r.date}</TableCell>
                        <TableCell>{r.checkIn}</TableCell>
                        <TableCell>{r.checkOut}</TableCell>
                        <TableCell>{r.break}</TableCell>
                        <TableCell>{r.hours}</TableCell>
                        <TableCell className="text-right">
                          <Badge
                            className={
                              r.status === "On Time"
                                ? "bg-green-100 text-green-700 hover:bg-green-100"
                                : "bg-red-100 text-red-700 hover:bg-red-100"
                            }
                          >
                            {r.status}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))}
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
                    {projectRows.map((r) => (
                      <TableRow key={r.no}>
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
                    ))}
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
                    {leaveRows.map((r, idx) => (
                      <TableRow key={`${r.date}-${idx}`}>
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
                    ))}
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

