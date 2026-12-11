import "server-only";
import { redirect } from "next/navigation";
import { getCurrentUser } from "./auth";

/** Recheck in pages before accessing data: layouts persist across navigation. */
export async function requireAdmin() {
  const user = await getCurrentUser();
  if (user?.role !== "admin") redirect("/account/login?next=/admin");
  return user;
}
