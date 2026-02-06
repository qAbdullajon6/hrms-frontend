import { useEffect, useMemo, useState } from "react";
import { Briefcase, CirclePlus, MapPin, Search } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { usePageHeader } from "@/layout/page-header";

import {
  jobStatusMeta,
  mockJobDepartments,
  mockJobLocations,
  mockJobs,
  type JobCard,
  type JobStatus,
} from "../data/mockJobs";

function JobTag({ label, subtle }: { label: string; subtle?: boolean }) {
  return (
    <span
      className={
        subtle
          ? "rounded-md bg-[#7152F30D] px-2 py-1 text-[10px] font-medium text-primary-color"
          : "rounded-md bg-primary-color px-2 py-1 text-[10px] font-medium text-white"
      }
    >
      {label}
    </span>
  );
}

function JobCardView({ job }: { job: JobCard }) {
  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="mt-1 flex h-9 w-9 items-center justify-center rounded-xl bg-[#7152F30D] text-primary-color">
            <Briefcase className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <div className="truncate text-sm font-semibold text-gray-900">{job.title}</div>
            <div className="mt-0.5 text-xs text-gray-500">{job.department}</div>
          </div>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        {job.tags.map((t) => (
          <JobTag key={t.label} label={t.label} subtle={t.variant === "secondary"} />
        ))}
      </div>

      <div className="mt-3 flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2 text-xs text-gray-500">
          <MapPin className="h-3.5 w-3.5" />
          <span className="truncate">{job.location}</span>
        </div>
        <div className="text-sm font-semibold text-gray-900">{job.amountPerMonth}</div>
      </div>
    </div>
  );
}

export default function JobsPage() {
  const { setHeader } = usePageHeader();

  useEffect(() => {
    setHeader({ title: "Jobs", subtitle: "Show All Jobs" });
    return () => setHeader(null);
  }, [setHeader]);

  const [search, setSearch] = useState("");
  const [open, setOpen] = useState(false);

  // modal form (static)
  const [department, setDepartment] = useState<string>("");
  const [jobTitle, setJobTitle] = useState("");
  const [location, setLocation] = useState<string>("");
  const [amount, setAmount] = useState("");
  const [type, setType] = useState<"office" | "wfh">("office");

  const filtered = useMemo(() => {
    const t = search.trim().toLowerCase();
    const filterList = (list: JobCard[]) => {
      if (!t) return list;
      return list.filter((j) => {
        const hay = `${j.title} ${j.department} ${j.location} ${j.tags.map((x) => x.label).join(" ")}`.toLowerCase();
        return hay.includes(t);
      });
    };
    return {
      active: filterList(mockJobs.active),
      inactive: filterList(mockJobs.inactive),
      completed: filterList(mockJobs.completed),
    } satisfies Record<JobStatus, JobCard[]>;
  }, [search]);

  const openModal = () => {
    setDepartment("");
    setJobTitle("");
    setLocation("");
    setAmount("");
    setType("office");
    setOpen(true);
  };

  const submit = () => {
    toast.message("Static UI", {
      description: `Added job: ${jobTitle || "New Job"} (${type === "office" ? "Office" : "Work from Home"})`,
    });
    setOpen(false);
  };

  return (
    <div className="space-y-6">
      <Card className="border border-gray-200 dark:border-gray-800 rounded-2xl shadow-sm">
        <CardContent className="p-5">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="relative w-full max-w-xl">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input
                className="pl-10 h-11 rounded-xl"
                placeholder="Search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <Button
              className="h-11 rounded-xl w-fit bg-primary-color hover:bg-primary-color/90 text-white flex items-center gap-2"
              onClick={openModal}
            >
              <CirclePlus className="w-4 h-4" />
              Add New Job
            </Button>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-6 lg:grid-cols-3">
        {(["active", "inactive", "completed"] as JobStatus[]).map((status) => {
          const meta = jobStatusMeta[status];
          const jobs = filtered[status];
          return (
            <div key={status} className="space-y-4">
              <div className="flex items-center gap-2 text-sm font-medium text-gray-900">
                <span className={`h-2 w-2 rounded-full ${meta.dotClass}`} />
                {meta.title}
              </div>

              <div className="space-y-4">
                {jobs.map((j) => (
                  <JobCardView key={j.id} job={j} />
                ))}
              </div>
            </div>
          );
        })}
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Add New Job</DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            <div className="space-y-2">
              <Select value={department} onValueChange={setDepartment}>
                <SelectTrigger className="h-11 rounded-xl">
                  <SelectValue placeholder="Select Department" />
                </SelectTrigger>
                <SelectContent>
                  {mockJobDepartments.map((d) => (
                    <SelectItem key={d} value={d}>
                      {d}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Input
                className="h-11 rounded-xl"
                placeholder="Enter Job Title"
                value={jobTitle}
                onChange={(e) => setJobTitle(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Select value={location} onValueChange={setLocation}>
                <SelectTrigger className="h-11 rounded-xl">
                  <SelectValue placeholder="Select Location" />
                </SelectTrigger>
                <SelectContent>
                  {mockJobLocations.map((l) => (
                    <SelectItem key={l} value={l}>
                      {l}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Input
                className="h-11 rounded-xl"
                placeholder="Enter Amount"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <div className="text-sm font-semibold text-gray-900">Select Type</div>
              <div className="flex items-center gap-6">
                <label className="flex items-center gap-2 text-sm text-gray-700">
                  <input
                    type="radio"
                    name="job-type"
                    checked={type === "office"}
                    onChange={() => setType("office")}
                    className="h-4 w-4 accent-primary-color"
                  />
                  Office
                </label>
                <label className="flex items-center gap-2 text-sm text-gray-700">
                  <input
                    type="radio"
                    name="job-type"
                    checked={type === "wfh"}
                    onChange={() => setType("wfh")}
                    className="h-4 w-4 accent-primary-color"
                  />
                  Work from Home
                </label>
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <Button variant="outline" className="h-11 rounded-xl w-28" onClick={() => setOpen(false)}>
                Cancel
              </Button>
              <Button className="h-11 rounded-xl w-28 bg-primary-color hover:bg-primary-color/90 text-white" onClick={submit}>
                Add
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

