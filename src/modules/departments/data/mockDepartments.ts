export type DeptKey = "design" | "sales" | "pm" | "marketing";

export type DepartmentMember = {
  id: string;
  name: string;
  role: string;
  email?: string;
  avatarUrl?: string;
  employeeId?: string;
  employeeType?: string; // Office/Remote/Full-time...
  status?: "Permanent" | "Active" | "Pending";
};

export type Department = {
  key: DeptKey;
  name: string; // "Design"
  membersCount: number;
  members: DepartmentMember[];
};

const a = (seed: number) => `https://randomuser.me/api/portraits/${seed % 2 === 0 ? "women" : "men"}/${(seed % 70) + 1}.jpg`;

export const mockDepartments: Department[] = [
  {
    key: "design",
    name: "Design",
    membersCount: 20,
    members: [
      { id: "d1", name: "Dianne Russell", role: "Lead UI/UX Designer", avatarUrl: a(1), employeeId: "345321231", employeeType: "Office", status: "Permanent" },
      { id: "d2", name: "Arlene McCoy", role: "Sr. UI/UX Designer", avatarUrl: a(2), employeeId: "671190345", employeeType: "Office", status: "Permanent" },
      { id: "d3", name: "Cody Fisher", role: "Sr. UI/UX Designer", avatarUrl: a(3), employeeId: "453367122", employeeType: "Office", status: "Permanent" },
      { id: "d4", name: "Theresa Webb", role: "UI/UX Designer", avatarUrl: a(4), employeeId: "998118765", employeeType: "Remote", status: "Permanent" },
      { id: "d5", name: "Ronald Richards", role: "UI/UX Designer", avatarUrl: a(5), employeeId: "238870122", employeeType: "Remote", status: "Permanent" },
      { id: "d6", name: "Savannah Nguyen", role: "Sr. UI/UX Designer", avatarUrl: a(6), employeeId: "453677881", employeeType: "Office", status: "Permanent" },
      { id: "d7", name: "Jacob Jones", role: "UX Designer", avatarUrl: a(7), employeeId: "009918765", employeeType: "Remote", status: "Permanent" },
      { id: "d8", name: "Marvin McKinney", role: "UX Designer", avatarUrl: a(8), employeeId: "238870122", employeeType: "Remote", status: "Permanent" },
      { id: "d9", name: "Brooklyn Simmons", role: "UI/UX Designer", avatarUrl: a(9), employeeId: "124335111", employeeType: "Office", status: "Permanent" },
    ],
  },
  {
    key: "sales",
    name: "Sales",
    membersCount: 14,
    members: [
      { id: "s1", name: "Darrell Steward", role: "Sr. Sales Manager", avatarUrl: a(10), employeeId: "987890345", employeeType: "Office", status: "Permanent" },
      { id: "s2", name: "Kristin Watson", role: "Sr. Sales Manager", avatarUrl: a(11), employeeId: "435540099", employeeType: "Office", status: "Permanent" },
      { id: "s3", name: "Courtney Henry", role: "BDM", avatarUrl: a(12), employeeId: "009812890", employeeType: "Office", status: "Permanent" },
      { id: "s4", name: "Kathryn Murphy", role: "BDE", avatarUrl: a(13), employeeId: "009812890", employeeType: "Office", status: "Permanent" },
      { id: "s5", name: "Albert Flores", role: "Sales", avatarUrl: a(14), employeeId: "091233412", employeeType: "Remote", status: "Permanent" },
    ],
  },
  {
    key: "pm",
    name: "Project Manager",
    membersCount: 18,
    members: [
      { id: "p1", name: "Leslie Alexander", role: "Sr. Project Manager", avatarUrl: a(15), employeeId: "124335111", employeeType: "Office", status: "Permanent" },
      { id: "p2", name: "Ronald Richards", role: "Sr. Project Manager", avatarUrl: a(16), employeeId: "238870122", employeeType: "Office", status: "Permanent" },
      { id: "p3", name: "Savannah Nguyen", role: "Project Manager", avatarUrl: a(17), employeeId: "453677881", employeeType: "Remote", status: "Permanent" },
      { id: "p4", name: "Eleanor Pena", role: "Project Manager", avatarUrl: a(18), employeeId: "671190345", employeeType: "Office", status: "Permanent" },
      { id: "p5", name: "Esther Howard", role: "Project Manager", avatarUrl: a(19), employeeId: "435540099", employeeType: "Office", status: "Permanent" },
    ],
  },
  {
    key: "marketing",
    name: "Marketing",
    membersCount: 10,
    members: [
      { id: "m1", name: "Wade Warren", role: "Sr. Marketing Manager", avatarUrl: a(20), employeeId: "345321231", employeeType: "Office", status: "Permanent" },
      { id: "m2", name: "Brooklyn Simmons", role: "Marketing Manager", avatarUrl: a(21), employeeId: "124335111", employeeType: "Office", status: "Permanent" },
      { id: "m3", name: "Kristin Watson", role: "Marketing Coordinator", avatarUrl: a(22), employeeId: "435540099", employeeType: "Office", status: "Permanent" },
      { id: "m4", name: "Jacob Jones", role: "Marketing Coordinator", avatarUrl: a(23), employeeId: "009918765", employeeType: "Remote", status: "Permanent" },
      { id: "m5", name: "Cody Fisher", role: "Marketing", avatarUrl: a(24), employeeId: "453367122", employeeType: "Office", status: "Permanent" },
    ],
  },
];

export function getDepartmentByKey(key: string) {
  return mockDepartments.find((d) => d.key === key);
}

