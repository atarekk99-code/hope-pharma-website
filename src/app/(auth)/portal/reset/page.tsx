import { ResetForm } from "@/components/auth/reset-form";

export const metadata = { title: "Set a new password" };

export default function ResetPasswordPage({
  searchParams,
}: {
  searchParams: { token?: string };
}) {
  return <ResetForm token={(searchParams.token ?? "").trim()} />;
}
