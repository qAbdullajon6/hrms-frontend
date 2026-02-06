export type AttendanceRow = {
  id: string;
  name: string;
  email?: string;
  avatarUrl?: string;
  designation: string;
  type: "Office" | "Remote";
  checkInTime: string;
  status: "On Time" | "Late";
};

const a = (seed: number) =>
  `https://randomuser.me/api/portraits/${seed % 2 === 0 ? "women" : "men"}/${(seed % 70) + 1}.jpg`;

export const mockAttendanceRows: AttendanceRow[] = [
  { id: "1", name: "Leasie Watson", avatarUrl: a(31), designation: "Team Lead - Design", type: "Office", checkInTime: "09:27 AM", status: "On Time" },
  { id: "2", name: "Darlene Robertson", avatarUrl: a(32), designation: "Web Designer", type: "Office", checkInTime: "10:15 AM", status: "Late" },
  { id: "3", name: "Jacob Jones", avatarUrl: a(33), designation: "Medical Assistant", type: "Remote", checkInTime: "10:24 AM", status: "Late" },
  { id: "4", name: "Kathryn Murphy", avatarUrl: a(34), designation: "Marketing Coordinator", type: "Office", checkInTime: "09:10 AM", status: "On Time" },
  { id: "5", name: "Leslie Alexander", avatarUrl: a(35), designation: "Data Analyst", type: "Office", checkInTime: "09:15 AM", status: "On Time" },
  { id: "6", name: "Ronald Richards", avatarUrl: a(36), designation: "Phyton Developer", type: "Remote", checkInTime: "09:29 AM", status: "On Time" },
  { id: "7", name: "Guy Hawkins", avatarUrl: a(37), designation: "UI / UX Design", type: "Remote", checkInTime: "09:29 AM", status: "On Time" },
  { id: "8", name: "Albert Flores", avatarUrl: a(38), designation: "React JS", type: "Remote", checkInTime: "09:29 AM", status: "On Time" },
  { id: "9", name: "Savannah Nguyen", avatarUrl: a(39), designation: "IOS Developer", type: "Remote", checkInTime: "10:50 AM", status: "Late" },
  { id: "10", name: "Marvin McKinney", avatarUrl: a(40), designation: "HR", type: "Remote", checkInTime: "09:29 AM", status: "On Time" },
  { id: "11", name: "Jerome Bell", avatarUrl: a(41), designation: "Sales Manager", type: "Remote", checkInTime: "09:29 AM", status: "On Time" },
  { id: "12", name: "Jenny Wilson", avatarUrl: a(42), designation: "React JS Developer", type: "Remote", checkInTime: "11:30 AM", status: "Late" },
  { id: "13", name: "Devon Lane", avatarUrl: a(43), designation: "UI/UX Designer", type: "Office", checkInTime: "09:05 AM", status: "On Time" },
  { id: "14", name: "Brooklyn Simmons", avatarUrl: a(44), designation: "UI/UX Designer", type: "Office", checkInTime: "09:42 AM", status: "Late" },
];

