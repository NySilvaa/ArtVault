"use client";

import Image from "next/image";
import Link from "next/link";
import { useActionState, useState } from "react";

import { leotaroFree } from "@/libs/fonts";
import styles from "@/public/css/signUp.module.css";
import { CreateUser, type SignUpState } from "@/app/actions/CreateUser";
import { ROUTES } from "@/libs/route";
import { PASSWORD_RULES } from "@/libs/auth/PasswordRules";
import BtnEyePwComponent from "./BtnEyePwComponent";
import RippleButton from "@/components/RippleButton";

export default function SignUpComponent() {
  const [state, formAction, isPending] = useActionState<SignUpState, FormData>(CreateUser, null);
  const [password, setPassword] = useState("");
  const [passwordFocused, setPasswordFocused] = useState(false);
  const [hideFormError, setHideFormError] = useState(false);  

  const errors = state?.errors ?? {};
  const showChecklist = passwordFocused || password.length > 0;

  return (
    <>
      <header className={`${styles.headerSignUp} posAbsoluteReset d_flex`}>
        <div className={`${styles.registerWrapperSignUp} d_flexComplet`}>
          <div className={`${styles.newUserSignUp} p_relative`}>Already have an account?</div>
          <Link className={styles.register} href={ROUTES.login} prefetch={false}>Log In</Link>
        </div>
      </header>

      {errors.form && !hideFormError && (
        <section className={styles.box_msgWp} role="alert">
          <div className={styles.box_msg}>
            <svg className={styles.wave} viewBox="0 0 1440 320" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
              {/* mantenha aqui o <path> da onda que você já usa */}
            </svg>
            <div className={styles.icon_container}>
              <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="#9b2424" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M18 6 6 18" /><path d="m6 6 12 12" />
              </svg>
            </div>
            <div className={styles.message_text_container}>
              <p className={styles.message_text}>Error</p>
              <p className={styles.sub_text}>{errors.form}</p>
            </div>
            <button type="button" className={styles.btnCloseMsg} onClick={() => setHideFormError(true)} aria-label="Close message">
              {/* mantenha aqui o SVG da cruz (className={styles.cross_icon}) */}
            </button>
          </div>
        </section>
      )}

      <main className={`${styles.signUpMain} w100 d_flexComplet p_relative`}>
        <Link href={ROUTES.landing} className={`${styles.btnBackPage} d_inlineBlock p_absolute`} aria-label="Back to start">
          <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="m12 19-7-7 7-7" /><path d="M19 12H5" />
          </svg>
        </Link>

        <div className={`${styles.heroWrapperSignUp} p_relative`}>
          <Image width={700} height={700} className={`${styles.hero} p_absolute`} src="/images/svgSignUp.svg" alt="" loading="eager" />
        </div>

        <form className={`${styles.contentWrapperSignUp} d_flex`} action={formAction} onSubmit={() => setHideFormError(false)}>
          <section className={styles.formContent}>
            <div className={`${styles.welcome} w100`}>
              <h1 className={leotaroFree.className}>Register Now!</h1>
              <div className={`${styles.subtitle} txtWhiteSecondary`}>Enter your details below</div>
            </div>

            <div className={`${styles.signUp_wrapper} p_relative d_flex`}>
              <div className={`${styles.signUp} p_relative`}>
                <label htmlFor="user" className="sr-only">Username</label>
                <input id="user" name="user" type="text" placeholder="User" className="w100"
                  autoComplete="username" required minLength={3} maxLength={30}
                  defaultValue={state?.values.user}
                  aria-invalid={!!errors.user} aria-describedby={errors.user ? "user-error" : undefined} />
                <svg data-field-icon aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#212b46" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="8" r="5" /><path d="M20 21a8 8 0 0 0-16 0" />
                </svg>
              </div>
              {errors.user && <p id="user-error" className={styles.fieldError} role="alert">{errors.user}</p>}

              <div className={`${styles.signUp} p_relative`}>
                <label htmlFor="email" className="sr-only">E-mail</label>
                <input id="email" name="email" type="email" placeholder="Email" className="w100"
                  autoComplete="email" required
                  defaultValue={state?.values.email}
                  aria-invalid={!!errors.email} aria-describedby={errors.email ? "email-error" : undefined} />
                <svg data-field-icon aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#212b46" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="m22 7-8.991 5.727a2 2 0 0 1-2.009 0L2 7" /><rect x="2" y="4" width="20" height="16" rx="2" />
                </svg>
              </div>
              {errors.email && <p id="email-error" className={styles.fieldError} role="alert">{errors.email}</p>}

              <div className={`${styles.signUp} p_relative password`}>
                <BtnEyePwComponent
                  pageStyle={`${styles.pwEye}`}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  onFocus={() => setPasswordFocused(true)}
                  onBlur={() => setPasswordFocused(false)}
                  autoComplete="new-password"
                  describedBy="pw-rules"
                  invalid={!!errors.password}
                />
              </div>

              {showChecklist && (
                <ul id="pw-rules" className={styles.pwChecklist} aria-live="polite">
                  {PASSWORD_RULES.map((rule) => {
                    const ok = rule.test(password);
                    return (
                      <li key={rule.id} className={ok ? styles.ruleOk : styles.ruleFail}>
                        <span aria-hidden="true">{ok ? "✓" : "✕"}</span> {rule.label}
                        <span className="sr-only">{ok ? " (met)" : " (not met)"}</span>
                      </li>
                    );
                  })}
                </ul>
              )}
              {errors.password && !showChecklist && <p className={styles.fieldError} role="alert">{errors.password}</p>}
            </div>

            <div className={`${styles.action} d_flexComplet`}>
              <RippleButton type="submit" className="txtBlue bgGold d_inlineBlock" disabled={isPending} aria-busy={isPending}>
                <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" />
                </svg>
                {isPending ? "Creating account..." : "Sign Up"}
              </RippleButton>
            </div>
          </section>
        </form>
      </main>
    </>
  );
}