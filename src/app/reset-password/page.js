import { Suspense } from "react";
import ResetPasswordClient from "./ResetPasswordClient";

export const metadata = {
  title: "Reset Password | GrowMore",
  description: "Set a new password for your GrowMore account.",
  robots: { index: false },
};

export default function Page() {
  return (
    <Suspense fallback={<div className="text-center mt-10">Loading...</div>}>
      <ResetPasswordClient />
    </Suspense>
  );
}
