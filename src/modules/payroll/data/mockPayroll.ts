export type PayrollRow = {
  id: string;
  name: string;
  avatarUrl?: string;
  ctc: string; // "$45000"
  salaryPerMonth: string; // "$3500"
  deduction: string; // "-" or "$100"
  status: "Completed" | "Pending";
};

const a = (seed: number) =>
  `https://randomuser.me/api/portraits/${seed % 2 === 0 ? "women" : "men"}/${(seed % 70) + 1}.jpg`;

export const mockPayrollRows: PayrollRow[] = [
  { id: "1", name: "Leasie Watson", avatarUrl: a(31), ctc: "$45000", salaryPerMonth: "$3500", deduction: "-", status: "Completed" },
  { id: "2", name: "Darlene Robertson", avatarUrl: a(32), ctc: "$78000", salaryPerMonth: "$6400", deduction: "$100", status: "Completed" },
  { id: "3", name: "Jacob Jones", avatarUrl: a(33), ctc: "$60000", salaryPerMonth: "$5000", deduction: "$250", status: "Completed" },
  { id: "4", name: "Kathryn Murphy", avatarUrl: a(34), ctc: "$34000", salaryPerMonth: "$2800", deduction: "-", status: "Pending" },
  { id: "5", name: "Leslie Alexander", avatarUrl: a(35), ctc: "$40000", salaryPerMonth: "$3400", deduction: "-", status: "Pending" },
  { id: "6", name: "Ronald Richards", avatarUrl: a(36), ctc: "$45000", salaryPerMonth: "$3500", deduction: "-", status: "Completed" },
  { id: "7", name: "Guy Hawkins", avatarUrl: a(37), ctc: "$55000", salaryPerMonth: "$4000", deduction: "$50", status: "Pending" },
  { id: "8", name: "Albert Flores", avatarUrl: a(38), ctc: "$60000", salaryPerMonth: "$5000", deduction: "$150", status: "Completed" },
  { id: "9", name: "Savannah Nguyen", avatarUrl: a(39), ctc: "$25000", salaryPerMonth: "$2200", deduction: "-", status: "Pending" },
  { id: "10", name: "Marvin McKinney", avatarUrl: a(40), ctc: "$30000", salaryPerMonth: "$2700", deduction: "-", status: "Completed" },
  { id: "11", name: "Jerome Bell", avatarUrl: a(41), ctc: "$78000", salaryPerMonth: "$6400", deduction: "-", status: "Completed" },
  { id: "12", name: "Jenny Wilson", avatarUrl: a(42), ctc: "$45000", salaryPerMonth: "$3500", deduction: "$100", status: "Pending" },
];

