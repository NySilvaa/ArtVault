"use client";

import { useActionState } from "react";
import { resetPasswordAction } from "@/app/actions/passwordReset";

import "@/public/css/resetPw.css"

export default function ResetPasswordForm({ token }: { token: string }) {
  const [state, formAction, isPending] = useActionState(resetPasswordAction, null);

  return (
    <main className="resetPw">
      {state?.error && <p role="alert">{state.error}</p>}

          <div className="form-box">
          <form className="form" action={formAction}>
                <input type="hidden" name="token" value={token} />

                <span className="title">Reset Password</span>

                <span className="subtitle">Create a New Password</span>
                <div className="form-container">
                  <input type="password" id="newPassword" name="newPassword" className="input" placeholder="Create a Password" required minLength={8} disabled={isPending} />
                  <input type="password" id="confirmPassword" name="confirmPassword" className="input" placeholder="Confirm Password" required minLength={8} disabled={isPending} />
                </div>
                <button disabled={isPending}>{isPending ? "Saving..." : "Reset Password"}</button>
          </form>
          </div>
    </main>
  );
}