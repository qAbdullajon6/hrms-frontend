export type CandidateStatus = "Selected" | "In Process" | "Rejected";

export type CandidateRow = {
  id: string;
  name: string;
  avatarUrl?: string;
  appliedFor: string;
  appliedDate: string; // "July 14, 2023"
  email: string;
  mobile: string;
  status: CandidateStatus;
};

const a = (seed: number) =>
  `https://randomuser.me/api/portraits/${seed % 2 === 0 ? "women" : "men"}/${(seed % 70) + 1}.jpg`;

export const mockCandidates: CandidateRow[] = [
  { id: "1", name: "Leasie Watson", avatarUrl: a(31), appliedFor: "UI/UX Designer", appliedDate: "July 14, 2023", email: "leasie.w@demo.com", mobile: "(629) 555-0129", status: "Selected" },
  { id: "2", name: "Floyd Miles", avatarUrl: a(32), appliedFor: "Sales Manager", appliedDate: "July 14, 2023", email: "floyd.m@demo.com", mobile: "(217) 555-0113", status: "In Process" },
  { id: "3", name: "Theresa Webb", avatarUrl: a(33), appliedFor: "Sr. UX Designer", appliedDate: "July 14, 2023", email: "theresa.w@demo.com", mobile: "(219) 555-0114", status: "In Process" },
  { id: "4", name: "Darlene Robertson", avatarUrl: a(34), appliedFor: "Sr. Python Developer", appliedDate: "July 14, 2023", email: "darlene.r@demo.com", mobile: "(505) 555-0125", status: "In Process" },
  { id: "5", name: "Esther Howard", avatarUrl: a(35), appliedFor: "BDE", appliedDate: "July 14, 2023", email: "esther.h@demo.com", mobile: "(405) 555-0128", status: "Rejected" },
  { id: "6", name: "Darrell Steward", avatarUrl: a(36), appliedFor: "HR Executive", appliedDate: "July 14, 2023", email: "darrell.s@demo.com", mobile: "(603) 555-0123", status: "Rejected" },
  { id: "7", name: "Ronald Richards", avatarUrl: a(37), appliedFor: "Project Manager", appliedDate: "July 14, 2023", email: "ronald.r@demo.com", mobile: "(480) 555-0103", status: "Selected" },
  { id: "8", name: "Jacob Jones", avatarUrl: a(38), appliedFor: "Business Analyst", appliedDate: "July 14, 2023", email: "jacob.j@demo.com", mobile: "(208) 555-0112", status: "Selected" },
  { id: "9", name: "Cameron Williamson", avatarUrl: a(39), appliedFor: "Sr. UI/UX Lead", appliedDate: "July 14, 2023", email: "cameron.w@demo.com", mobile: "(671) 555-0110", status: "In Process" },
  { id: "10", name: "Bessie Cooper", avatarUrl: a(40), appliedFor: "BDM", appliedDate: "July 14, 2023", email: "bessie.c@demo.com", mobile: "(225) 555-0118", status: "Rejected" },
  { id: "11", name: "Kathryn Murphy", avatarUrl: a(41), appliedFor: "IOS Developer", appliedDate: "July 14, 2023", email: "kathryn.m@demo.com", mobile: "(239) 555-0108", status: "Rejected" },
  { id: "12", name: "Marvin McKinney", avatarUrl: a(42), appliedFor: "Delivery Head", appliedDate: "July 14, 2023", email: "marvin.m@demo.com", mobile: "(308) 555-0121", status: "Selected" },
];

