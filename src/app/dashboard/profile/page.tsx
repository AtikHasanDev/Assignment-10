"use client";

import { useAuth } from "@/providers/auth-provider";

export default function Profile() {
  const { user } = useAuth();
  if (!user) return null;
  const fields = [
    ["Name", user.name], ["Email", user.email], ["Role", user.role ?? "user"],
    ["Phone", user.phone], ["District", user.district], ["Address", user.address],
  ];
  if (user.role === "operator") fields.push(["Farm name", user.farmName]);
  return (
    <>
      <h1 className="text-3xl text-primary">Profile</h1>
      <dl className="mt-6 max-w-2xl divide-y rounded-2xl border bg-card px-6">
        {fields.map(([name, value]) => (
          <div key={name} className="grid gap-1 py-4 sm:grid-cols-[9rem_1fr]">
            <dt className="text-muted-foreground">{name}</dt>
            <dd className="font-medium wrap-anywhere">{value || "Not provided"}</dd>
          </div>
        ))}
      </dl>
    </>
  );
}
