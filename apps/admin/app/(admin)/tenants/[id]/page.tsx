import { redirect } from "next/navigation";

export default function TenantManageRedirect() {
  redirect("/billing");
}
