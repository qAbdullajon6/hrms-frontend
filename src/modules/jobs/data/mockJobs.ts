export type JobTag = {
  label: string;
  variant?: "default" | "secondary";
};

export type JobCard = {
  id: string;
  title: string;
  department: string; // "Design"
  location: string; // "California, USA"
  amountPerMonth: string; // "$3600/Month"
  tags: JobTag[]; // Design / Full Time / Remote
};

export type JobStatus = "active" | "inactive" | "completed";

export const jobStatusMeta: Record<
  JobStatus,
  { title: string; dotClass: string }
> = {
  active: { title: "Faol vakansiyalar", dotClass: "bg-amber-400" },
  inactive: { title: "Nofaol vakansiyalar", dotClass: "bg-rose-400" },
  completed: { title: "Yakunlangan vakansiyalar", dotClass: "bg-emerald-400" },
};

export const mockJobs: Record<JobStatus, JobCard[]> = {
  active: [
    {
      id: "a1",
      title: "UI/UX Designer",
      department: "Design",
      location: "California, USA",
      amountPerMonth: "$3600/Month",
      tags: [
        { label: "Design" },
        { label: "Full Time", variant: "secondary" },
        { label: "Remote", variant: "secondary" },
      ],
    },
    {
      id: "a2",
      title: "Sr. UX Researcher",
      department: "Design",
      location: "New York, USA",
      amountPerMonth: "$1500/Month",
      tags: [
        { label: "Design" },
        { label: "Full Time", variant: "secondary" },
      ],
    },
    {
      id: "a3",
      title: "BDM",
      department: "Sales",
      location: "New York, USA",
      amountPerMonth: "$1000/Month",
      tags: [{ label: "Sales" }, { label: "Full Time", variant: "secondary" }],
    },
    {
      id: "a4",
      title: "React JS",
      department: "Developer",
      location: "California, USA",
      amountPerMonth: "$2000/Month",
      tags: [{ label: "Developer" }, { label: "Full Time", variant: "secondary" }],
    },
  ],
  inactive: [
    {
      id: "i1",
      title: "Hr Executive",
      department: "HR",
      location: "California, USA",
      amountPerMonth: "$3600/Month",
      tags: [
        { label: "HR" },
        { label: "Full Time", variant: "secondary" },
        { label: "Remote", variant: "secondary" },
      ],
    },
    {
      id: "i2",
      title: "Phyton Developer",
      department: "Developer",
      location: "New York, USA",
      amountPerMonth: "$1500/Month",
      tags: [{ label: "Developer" }, { label: "Full Time", variant: "secondary" }],
    },
  ],
  completed: [
    {
      id: "c1",
      title: "UI/UX Designer",
      department: "Design",
      location: "California, USA",
      amountPerMonth: "$3600/Month",
      tags: [
        { label: "Design" },
        { label: "Full Time", variant: "secondary" },
        { label: "Remote", variant: "secondary" },
      ],
    },
    {
      id: "c2",
      title: "Sr. UX Researcher",
      department: "Design",
      location: "New York, USA",
      amountPerMonth: "$1500/Month",
      tags: [{ label: "Design" }, { label: "Full Time", variant: "secondary" }],
    },
    {
      id: "c3",
      title: "BDM",
      department: "Sales",
      location: "New York, USA",
      amountPerMonth: "$1000/Month",
      tags: [{ label: "Sales" }, { label: "Full Time", variant: "secondary" }],
    },
  ],
};

export const mockJobDepartments = ["Design", "Developer", "Sales", "HR"];
export const mockJobLocations = ["California, USA", "New York, USA", "Texas, USA"];

