export type NotificationRow = {
  id: string;
  title: string;
  message: string;
  time: string; // "Just Now", "11:16 AM", "Yesterday"
  avatarUrl?: string;
  icon?: "user" | "briefcase" | "lock" | "alert";
};

const a = (seed: number) =>
  `https://randomuser.me/api/portraits/${seed % 2 === 0 ? "women" : "men"}/${(seed % 70) + 1}.jpg`;

export const mockNotifications: NotificationRow[] = [
  {
    id: "n1",
    title: "Leave Request",
    message: "@Robert Fox has applied for leave",
    time: "Just Now",
    avatarUrl: a(12),
  },
  {
    id: "n2",
    title: "Check In Issue",
    message: "@Alexa shared a message regarding check in issue",
    time: "11:16 AM",
    icon: "alert",
  },
  {
    id: "n3",
    title: "Applied job for “Sales Manager” Position",
    message: "@Shane Watson has applied for job",
    time: "09:00 AM",
    icon: "briefcase",
  },
  {
    id: "n4",
    title: "Robert Fox has share his feedback",
    message: "“It was an amazing experience with your organisation”",
    time: "Yesterday",
    avatarUrl: a(22),
  },
  {
    id: "n5",
    title: "Password Update successfully",
    message: "Your password has been updated successfully",
    time: "Yesterday",
    icon: "lock",
  },
];

