"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import NextImage from "next/image";
import { useForm, type UseFormReturn } from "react-hook-form";
import { z } from "zod";
import { Camera, CheckCircle2, Eye, EyeOff, KeyRound, Lock, Mail, ShieldQuestion, User, UserPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Logo } from "@/components/logo";
import { cn } from "@/lib/utils";
import { api, setToken } from "@/lib/api";

const SECURITY_QUESTIONS = [
  "What was the name of your first pet?",
  "What city were you born in?",
  "What is your mother's maiden name?",
  "What was the name of your first school?",
  "What is the name of your favourite movie?",
];

const loginSchema = z.object({
  email: z.string().min(1, "Email is required").email("Enter a valid email"),
  password: z.string().min(1, "Password is required"),
});

const registerSchema = z.object({
  name: z.string().optional(),
  email: z.string().min(1, "Email is required").email("Enter a valid email"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  securityQuestion: z.string().min(1, "Choose a security question"),
  securityAnswer: z.string().min(2, "Security answer must be at least 2 characters"),
});

type LoginValues = z.infer<typeof loginSchema>;
type RegisterValues = z.infer<typeof registerSchema>;
type Mode = "signin" | "register" | "forgot";

function errorMessage(err: unknown): string {
  return err instanceof Error ? err.message : "Something went wrong. Please try again.";
}

function compressImage(file: File, maxDim = 256): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const w = Math.round(img.width * scale);
        const h = Math.round(img.height * scale);
        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d");
        if (!ctx) return reject(new Error("Canvas is not supported"));
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL("image/jpeg", 0.82));
      };
      img.onerror = () => reject(new Error("Could not read that image"));
      img.src = String(reader.result);
    };
    reader.onerror = () => reject(new Error("Could not read that image"));
    reader.readAsDataURL(file);
  });
}

export default function AuthPage() {
  const router = useRouter();
  const [mode, setMode] = useState<Mode>("signin");
  const [serverError, setServerError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const [avatar, setAvatar] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const [showPassword, setShowPassword] = useState(false);

  const login = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  const register = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: { email: "", password: "", securityQuestion: "", securityAnswer: "" },
  });

  const onFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await compressImage(file);
      setAvatar(dataUrl);
    } catch (err) {
      setServerError(errorMessage(err));
    }
  };

  const onLogin = async (values: LoginValues) => {
    setSubmitting(true);
    setServerError("");
    try {
      const { token } = await api.auth.login(values.email, values.password);
      setToken(token);
      router.replace("/");
    } catch (err) {
      setServerError(errorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const onRegister = async (values: RegisterValues) => {
    setSubmitting(true);
    setServerError("");
    try {
      const { token } = await api.auth.register({
        ...values,
        name: values.name?.trim() || undefined,
        image: avatar ?? undefined,
      });
      setToken(token);
      router.replace("/");
    } catch (err) {
      setServerError(errorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-950 px-4 py-10">
      <div className="grid w-full max-w-4xl overflow-hidden rounded-3xl bg-white shadow-2xl shadow-indigo-950/40 ring-1 ring-white/10 dark:bg-slate-900 lg:grid-cols-2">
        {/* Brand panel */}
        <div className="relative hidden flex-col justify-between overflow-hidden bg-gradient-to-br from-indigo-600 via-indigo-500 to-violet-600 p-10 lg:flex">
          <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-white/10 blur-2xl" />
          <div className="pointer-events-none absolute -bottom-20 -left-10 h-64 w-64 rounded-full bg-violet-400/20 blur-2xl" />

          <div className="relative flex items-center gap-3">
            <Logo size={52} white className="rounded-2xl" />
            <span className="text-2xl font-bold tracking-tight text-white">WorkLog</span>
          </div>

          <div className="relative space-y-4">
            <h1 className="text-3xl font-bold leading-tight text-white">
              Track your work,
              <br />
              effortlessly.
            </h1>
            <p className="max-w-xs text-sm leading-relaxed text-indigo-100">
              Log your daily work, review monthly timesheets, and export to Excel or PDF — all
              in one simple, beautiful place.
            </p>
          </div>

          <div className="relative">
            <p className="text-sm font-semibold text-white">Your workday, organised.</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {["Daily logging", "Monthly review", "PDF & Excel export"].map((feature) => (
                <span
                  key={feature}
                  className="rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-medium text-indigo-50 backdrop-blur"
                >
                  {feature}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Form panel */}
        <div className="flex flex-col justify-center p-8 sm:p-12">
          <div className="mb-8 flex flex-col items-center gap-3 text-center lg:hidden">
            <Logo size={72} white className="rounded-3xl" />
            <h1 className="text-3xl font-bold text-white">WorkLog</h1>
          </div>

          <div className="mb-8 grid grid-cols-2 gap-1 rounded-xl bg-slate-100 p-1 dark:bg-slate-800">
            {(["signin", "register"] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => {
                  setMode(m);
                  setServerError("");
                  login.clearErrors();
                  register.clearErrors();
                }}
                className={cn(
                  "flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-sm font-semibold transition-all",
                  mode === m
                    ? "bg-white text-slate-900 shadow-sm dark:bg-slate-700 dark:text-white"
                    : "text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200"
                )}
              >
                {m === "signin" ? <KeyRound className="h-4 w-4" /> : <UserPlus className="h-4 w-4" />}
                {m === "signin" ? "Sign in" : "Create account"}
              </button>
            ))}
          </div>

          {serverError && (
            <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300">
              {serverError}
            </div>
          )}

          {mode === "signin" ? (
            <SignInForm
              register={login}
              submitting={submitting}
              showPassword={showPassword}
              onTogglePassword={() => setShowPassword((s) => !s)}
              onSubmit={onLogin}
              onForgot={() => setMode("forgot")}
            />
          ) : mode === "register" ? (
            <RegisterForm
              register={register}
              submitting={submitting}
              showPassword={showPassword}
              onTogglePassword={() => setShowPassword((s) => !s)}
              onSubmit={onRegister}
              avatar={avatar}
              fileRef={fileRef}
              onFile={onFile}
              onClearAvatar={() => setAvatar(null)}
            />
          ) : (
            <ForgotPasswordForm onDone={() => setMode("signin")} />
          )}

          <p className="mt-6 text-center text-xs text-slate-400 dark:text-slate-500">
            Your timesheets stay organised and accessible across your workspace.
          </p>
        </div>
      </div>
    </div>
  );
}

function Field({
  label,
  children,
  hint,
}: {
  label: string;
  children: React.ReactNode;
  hint?: React.ReactNode;
}) {
  return (
    <div className="space-y-2.5">
      <Label className="text-[13px] font-semibold text-slate-700 dark:text-slate-300">{label}</Label>
      {children}
      {hint}
    </div>
  );
}

function SignInForm({
  register,
  submitting,
  showPassword,
  onTogglePassword,
  onSubmit,
  onForgot,
}: {
  register: UseFormReturn<LoginValues>;
  submitting: boolean;
  showPassword: boolean;
  onTogglePassword: () => void;
  onSubmit: (values: LoginValues) => void;
  onForgot: () => void;
}) {
  const {
    handleSubmit,
    register: field,
    formState: { errors },
  } = register;

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
          Welcome back
        </h2>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Sign in to continue to your workspace.
        </p>
      </div>

      <Field label="Email">
        <div className="relative">
          <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <Input
            type="email"
            autoComplete="username"
            placeholder="you@example.com"
            className="h-11 pl-10"
            disabled={submitting}
            aria-invalid={!!errors.email}
            {...field("email")}
          />
        </div>
        {errors.email && <p className="text-sm text-red-500">{errors.email.message}</p>}
      </Field>

      <Field label="Password">
        <div className="relative">
          <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <Input
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            className="h-11 pl-10 pr-10"
            disabled={submitting}
            aria-invalid={!!errors.password}
            {...field("password")}
          />
          <button
            type="button"
            onClick={onTogglePassword}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 transition-colors hover:text-slate-600 dark:hover:text-slate-300"
            aria-label={showPassword ? "Hide password" : "Show password"}
          >
            {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        </div>
        {errors.password && <p className="text-sm text-red-500">{errors.password.message}</p>}
      </Field>

      <button
        type="button"
        onClick={onForgot}
        className="block text-sm font-medium text-indigo-600 transition-colors hover:text-indigo-700 dark:text-indigo-400 dark:hover:text-indigo-300"
      >
        Forgot password?
      </button>

      <Button type="submit" size="lg" className="w-full text-base" disabled={submitting}>
        {submitting ? "Signing in…" : "Sign in"}
      </Button>
    </form>
  );
}

function RegisterForm({
  register,
  submitting,
  showPassword,
  onTogglePassword,
  onSubmit,
  avatar,
  fileRef,
  onFile,
  onClearAvatar,
}: {
  register: UseFormReturn<RegisterValues>;
  submitting: boolean;
  showPassword: boolean;
  onTogglePassword: () => void;
  onSubmit: (values: RegisterValues) => void;
  avatar: string | null;
  fileRef: React.RefObject<HTMLInputElement | null>;
  onFile: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onClearAvatar: () => void;
}) {
  const {
    handleSubmit,
    register: field,
    formState: { errors },
  } = register;

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
          Create your account
        </h2>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Start logging your work in under a minute.
        </p>
      </div>

      <div className="flex items-center gap-4">
        <div className="relative flex h-16 w-16 items-center justify-center overflow-hidden rounded-full bg-gradient-to-br from-indigo-500 to-violet-600 text-white ring-2 ring-white shadow-sm dark:ring-slate-700">
          {avatar ? (
            <NextImage
              src={avatar}
              alt="Avatar preview"
              fill
              unoptimized
              className="object-cover"
            />
          ) : (
            <User className="h-7 w-7" />
          )}
        </div>
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Button type="button" variant="outline" size="sm" onClick={() => fileRef.current?.click()}>
              <Camera className="h-3.5 w-3.5" />
              Upload photo
            </Button>
            {avatar && (
              <Button type="button" variant="ghost" size="sm" onClick={onClearAvatar}>
                Remove
              </Button>
            )}
          </div>
          <p className="text-xs text-slate-400 dark:text-slate-500">
            PNG or JPG · optional
          </p>
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={onFile}
          />
        </div>
      </div>

      <Field label="Name (optional)">
        <div className="relative">
          <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <Input
            type="text"
            autoComplete="name"
            placeholder="Your name"
            className="h-11 pl-10"
            disabled={submitting}
            {...field("name")}
          />
        </div>
      </Field>

      <Field label="Email">
        <div className="relative">
          <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <Input
            type="email"
            autoComplete="username"
            placeholder="you@example.com"
            className="h-11 pl-10"
            disabled={submitting}
            aria-invalid={!!errors.email}
            {...field("email")}
          />
        </div>
        {errors.email && <p className="text-sm text-red-500">{errors.email.message}</p>}
      </Field>

      <Field label="Password">
        <div className="relative">
          <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <Input
            type={showPassword ? "text" : "password"}
            autoComplete="new-password"
            placeholder="At least 6 characters"
            className="h-11 pl-10 pr-10"
            disabled={submitting}
            aria-invalid={!!errors.password}
            {...field("password")}
          />
          <button
            type="button"
            onClick={onTogglePassword}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 transition-colors hover:text-slate-600 dark:hover:text-slate-300"
            aria-label={showPassword ? "Hide password" : "Show password"}
          >
            {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        </div>
        {errors.password && <p className="text-sm text-red-500">{errors.password.message}</p>}
      </Field>

      <Field label="Security question">
        <Select
          className="h-11"
          disabled={submitting}
          aria-invalid={!!errors.securityQuestion}
          {...field("securityQuestion")}
        >
          <option value="">Choose a question…</option>
          {SECURITY_QUESTIONS.map((q) => (
            <option key={q} value={q}>
              {q}
            </option>
          ))}
        </Select>
        {errors.securityQuestion && (
          <p className="text-sm text-red-500">{errors.securityQuestion.message}</p>
        )}
      </Field>

      <Field label="Security answer" hint={<p className="text-xs text-slate-400 dark:text-slate-500">You will use this to reset your password if you ever forget it.</p>}>
        <Input
          type="text"
          autoComplete="off"
          placeholder="Your answer"
          className="h-11"
          disabled={submitting}
          aria-invalid={!!errors.securityAnswer}
          {...field("securityAnswer")}
        />
        {errors.securityAnswer && (
          <p className="text-sm text-red-500">{errors.securityAnswer.message}</p>
        )}
      </Field>

      <Button type="submit" size="lg" className="w-full text-base" disabled={submitting}>
        {submitting ? "Creating account…" : "Create account"}
      </Button>
    </form>
  );
}

type ForgotStep = "email" | "answer" | "reset" | "done";

function ForgotPasswordForm({ onDone }: { onDone: () => void }) {
  const [step, setStep] = useState<ForgotStep>("email");
  const [email, setEmail] = useState("");
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [resetToken, setResetToken] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const heading =
    step === "email"
      ? "Reset your password"
      : step === "answer"
        ? "Security question"
        : step === "reset"
          ? "Choose a new password"
          : "Password updated";

  const sub =
    step === "email"
      ? "Enter your account email to get started."
      : step === "answer"
        ? question
        : step === "reset"
          ? "Pick a strong password you haven't used before."
          : "Your password has been reset successfully.";

  const askQuestion = async () => {
    setBusy(true);
    setError("");
    try {
      const res = await api.auth.forgotPassword(email);
      setQuestion(res.question);
      setStep("answer");
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const verifyAnswer = async () => {
    setBusy(true);
    setError("");
    try {
      const res = await api.auth.verifySecurityAnswer(email, answer);
      setResetToken(res.resetToken);
      setStep("reset");
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const doReset = async () => {
    if (newPassword.length < 6) {
      setError("Password must be at least 6 characters");
      return;
    }
    if (newPassword !== confirm) {
      setError("Passwords do not match");
      return;
    }
    setBusy(true);
    setError("");
    try {
      await api.auth.resetPassword(email, resetToken, newPassword);
      setStep("done");
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (step === "email") void askQuestion();
        else if (step === "answer") void verifyAnswer();
        else if (step === "reset") void doReset();
      }}
      className="space-y-5"
      noValidate
    >
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
          {heading}
        </h2>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{sub}</p>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300">
          {error}
        </div>
      )}

      {step !== "done" && (
        <ol className="flex items-center gap-1.5 text-xs font-medium text-slate-300 dark:text-slate-600">
          {(["email", "answer", "reset"] as const).map((s, i) => {
            const currentIdx = (["email", "answer", "reset"] as const).indexOf(step);
            return (
              <li key={s} className="flex items-center gap-1.5">
                <span
                  className={cn(
                    "flex h-5 w-5 items-center justify-center rounded-full text-[11px]",
                    currentIdx === i
                      ? "bg-indigo-600 text-white"
                      : currentIdx > i
                        ? "bg-indigo-100 text-indigo-600 dark:bg-indigo-500/20 dark:text-indigo-300"
                        : "bg-slate-100 dark:bg-slate-800"
                  )}
                >
                  {i + 1}
                </span>
                {i < 2 && <span className="h-px w-6 bg-slate-200 dark:bg-slate-700" />}
              </li>
            );
          })}
        </ol>
      )}

      {step === "email" && (
        <Field label="Email">
          <div className="relative">
            <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <Input
              type="email"
              autoComplete="username"
              placeholder="you@example.com"
              className="h-11 pl-10"
              disabled={busy}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
        </Field>
      )}

      {step === "answer" && (
        <Field label="Your answer">
          <div className="relative">
            <ShieldQuestion className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <Input
              type="text"
              autoComplete="off"
              placeholder="Security answer"
              className="h-11 pl-10"
              disabled={busy}
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
            />
          </div>
        </Field>
      )}

      {step === "reset" && (
        <>
          <Field label="New password">
            <Input
              type="password"
              autoComplete="new-password"
              placeholder="At least 6 characters"
              className="h-11"
              disabled={busy}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
            />
          </Field>
          <Field label="Confirm new password">
            <Input
              type="password"
              autoComplete="new-password"
              placeholder="Repeat password"
              className="h-11"
              disabled={busy}
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
            />
          </Field>
        </>
      )}

      {step === "done" ? (
        <div className="space-y-4">
          <div className="flex flex-col items-center gap-3 rounded-2xl bg-emerald-50 px-6 py-8 text-center dark:bg-emerald-500/10">
            <CheckCircle2 className="h-10 w-10 text-emerald-500" />
            <p className="text-sm text-emerald-700 dark:text-emerald-300">
              You can now sign in with your new password.
            </p>
          </div>
          <Button type="button" size="lg" className="w-full text-base" onClick={onDone}>
            Back to sign in
          </Button>
        </div>
      ) : (
        <Button type="submit" size="lg" className="w-full text-base" disabled={busy}>
          {busy
            ? "Please wait…"
            : step === "email"
              ? "Continue"
              : step === "answer"
                ? "Verify answer"
                : "Reset password"}
        </Button>
      )}
    </form>
  );
}