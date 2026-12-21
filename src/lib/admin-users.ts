import type { Role } from "./auth/routes";

export type Member = {
  _id: string;
  name: string;
  email: string;
  role: Role;
  image?: string | null;
  district?: string;
  farmName?: string;
  isVerified?: boolean;
  createdAt?: string;
};

export const roleNames: Record<Role, string> = { user: "Buyer", operator: "Operator", admin: "Admin" };

export function userListPath(role: string) {
  return role ? "/api/admin/users?role=" + encodeURIComponent(role) : "/api/admin/users";
}

export function verificationRequest(member: Member) {
  if (member.role !== "operator") throw new Error("Only operators can be verified.");
  return {
    url: "/api/admin/users/" + member._id + "/verify",
    data: { isVerified: !member.isVerified },
  };
}

const date = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Dhaka", dateStyle: "medium" });

export function joinedDate(value?: string) {
  const timestamp = value ? Date.parse(value) : NaN;
  return Number.isFinite(timestamp) ? date.format(timestamp) : "Unknown";
}
