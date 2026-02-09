import $api from "@/http/api";

export interface NotificationRow {
  id: string;
  title: string;
  message: string;
  time: string;
  avatarUrl?: string;
  icon?: "user" | "briefcase" | "lock" | "alert";
}

export async function getNotificationsList(search?: string): Promise<NotificationRow[]> {
  const res = await $api.get<NotificationRow[]>("/notifications", {
    params: search ? { search } : undefined,
  });
  return res.data;
}
