export type LeaveStatus = "Pending" | "Approved" | "Rejected";

export type LeaveType = "Casual Leave" | "Sick Leave" | "Paid Leave" | "Unpaid Leave";

export type LeaveRow = {
  id: string;
  employeeName: string;
  avatarUrl?: string;
  leaveType: LeaveType;
  from: string; // "Jul 05, 2023"
  to: string; // "Jul 08, 2023"
  days: string; // "3 Days"
  manager: string;
  status: LeaveStatus;
  reason?: string;
};

const a = (seed: number) =>
  `https://randomuser.me/api/portraits/${seed % 2 === 0 ? "women" : "men"}/${(seed % 70) + 1}.jpg`;

export const mockLeaves: LeaveRow[] = [
  {
    id: "l1",
    employeeName: "Brooklyn Simmons",
    avatarUrl: a(21),
    leaveType: "Casual Leave",
    from: "Jul 05, 2023",
    to: "Jul 08, 2023",
    days: "3 Days",
    manager: "Mark Willians",
    status: "Pending",
    reason: "Family function",
  },
  {
    id: "l2",
    employeeName: "Darlene Robertson",
    avatarUrl: a(32),
    leaveType: "Sick Leave",
    from: "Apr 06, 2023",
    to: "Apr 10, 2023",
    days: "4 Days",
    manager: "Mark Willians",
    status: "Approved",
    reason: "Medical rest",
  },
  {
    id: "l3",
    employeeName: "Jacob Jones",
    avatarUrl: a(33),
    leaveType: "Paid Leave",
    from: "Mar 14, 2023",
    to: "Mar 16, 2023",
    days: "2 Days",
    manager: "Mark Willians",
    status: "Approved",
    reason: "Travel",
  },
  {
    id: "l4",
    employeeName: "Kathryn Murphy",
    avatarUrl: a(34),
    leaveType: "Unpaid Leave",
    from: "Feb 02, 2023",
    to: "Feb 10, 2023",
    days: "8 Days",
    manager: "Mark Willians",
    status: "Approved",
  },
  {
    id: "l5",
    employeeName: "Savannah Nguyen",
    avatarUrl: a(39),
    leaveType: "Casual Leave",
    from: "Jan 16, 2023",
    to: "Jan 19, 2023",
    days: "3 Days",
    manager: "Mark Willians",
    status: "Rejected",
    reason: "Project deadline",
  },
  {
    id: "l6",
    employeeName: "Leasie Watson",
    avatarUrl: a(31),
    leaveType: "Paid Leave",
    from: "Aug 01, 2023",
    to: "Aug 02, 2023",
    days: "2 Days",
    manager: "Mark Willians",
    status: "Pending",
  },
  {
    id: "l7",
    employeeName: "Guy Hawkins",
    avatarUrl: a(37),
    leaveType: "Sick Leave",
    from: "Sep 10, 2023",
    to: "Sep 12, 2023",
    days: "3 Days",
    manager: "Mark Willians",
    status: "Pending",
  },
  {
    id: "l8",
    employeeName: "Marvin McKinney",
    avatarUrl: a(40),
    leaveType: "Casual Leave",
    from: "Oct 02, 2023",
    to: "Oct 03, 2023",
    days: "2 Days",
    manager: "Mark Willians",
    status: "Approved",
  },
  {
    id: "l9",
    employeeName: "Ronald Richards",
    avatarUrl: a(16),
    leaveType: "Paid Leave",
    from: "Nov 15, 2023",
    to: "Nov 17, 2023",
    days: "3 Days",
    manager: "Mark Willians",
    status: "Approved",
  },
  {
    id: "l10",
    employeeName: "Theresa Webb",
    avatarUrl: a(4),
    leaveType: "Sick Leave",
    from: "Dec 01, 2023",
    to: "Dec 02, 2023",
    days: "2 Days",
    manager: "Mark Willians",
    status: "Rejected",
  },
];

export const leaveTypes: LeaveType[] = ["Casual Leave", "Sick Leave", "Paid Leave", "Unpaid Leave"];

