import type { Role } from "@/features/auth/auth-api";

export const rolePath: Record<Role, string> = {
  admin: "/admin/admins",
  mentor: "/admin/mentors",
  assistant: "/admin/assistants",
  student: "/admin/students",
};

export const roleListLabel: Record<Role, string> = {
  admin: "Admins",
  mentor: "Mentors",
  assistant: "Assistants",
  student: "Students",
};
