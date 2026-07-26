"use client";

import { useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowRight,
  ArrowLeft,
  Mail,
  Lock,
  Eye,
  EyeOff,
  User,
  Check,
  Sparkles,
  ShieldAlert,
  CheckCircle2,
  Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { AuthService } from "@/services/auth.service";

function SignInContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl") || "/";
  const initialError = searchParams.get("error");

  // Step state: 1 = Email/Method, 2 = Credentials (Password/Name), 3 = Success Redirect
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [mode, setMode] = useState<"signin" | "signup">("signin");

  // Form states
  const [email, setEmail] = useState("demouser@personalos.local");
  const [name, setName] = useState("Demo User");
  const [password, setPassword] = useState("Demo#12345");
  const [confirmPassword, setConfirmPassword] = useState("Demo#12345");
  const [rememberMe, setRememberMe] = useState(true);

  // UI state
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(
    initialError
      ? initialError === "OAuthSignin" || initialError === "OAuthCallback"
        ? "Failed to authenticate with GitHub provider. Please try demo login."
        : "An authentication error occurred. Please try again."
      : null
  );

  // Email format validation helper
  const isValidEmail = (val: string) =>
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val.trim());

  // Handle Step 1 -> Step 2
  const handleProceedToStep2 = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!email.trim()) {
      setErrorMessage("Please enter your email address.");
      return;
    }

    if (!isValidEmail(email)) {
      setErrorMessage("Please enter a valid email address.");
      return;
    }

    setStep(2);
  };

  // Handle GitHub OAuth sign-in via AuthService
  const handleGithubAuth = async () => {
    setLoading(true);
    setErrorMessage(null);

    try {
      const result = await AuthService.handleGithubSignIn();
      if (!result.status) {
        setErrorMessage(result.message || "Failed to sign in with GitHub.");
        setLoading(false);
      }
    } catch (err: unknown) {
      console.error(err);
      setErrorMessage("An unexpected error occurred during GitHub login.");
      setLoading(false);
    }
  };

  // Handle Credentials submission (Sign In or Sign Up) via AuthService
  const handleCredentialsSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMessage(null);

    try {
      if (mode === "signin") {
        const result = await AuthService.handleCredentialsSignIn({
          email: email.trim(),
          password,
          rememberMe,
          callbackURL: callbackUrl,
        });

        if (result.status) {
          setStep(3);
          setTimeout(() => {
            router.push(callbackUrl);
          }, 1200);
        } else {
          setErrorMessage(
            result.message || "Invalid credentials. Please try again."
          );
          setLoading(false);
        }
      } else {
        // Sign up flow
        if (password !== confirmPassword) {
          setErrorMessage("Passwords do not match!");
          setLoading(false);
          return;
        }

        const result = await AuthService.handleCredentialsSignUp({
          name: name.trim(),
          email: email.trim(),
          password,
          confirm: confirmPassword,
          rememberMe,
          callbackURL: callbackUrl,
        });

        if (result.status) {
          setStep(3);
          setTimeout(() => {
            router.push(callbackUrl);
          }, 1200);
        } else {
          setErrorMessage(
            result.message || "Failed to create account. Please try again."
          );
          setLoading(false);
        }
      }
    } catch (err: unknown) {
      console.error(err);
      setErrorMessage("An unexpected error occurred during authentication.");
      setLoading(false);
    }
  };

  // Password strength calculation helper for sign-up
  const getPasswordStrength = (pass: string) => {
    let score = 0;
    if (pass.length >= 6) score += 33;
    if (pass.length >= 10) score += 33;
    if (/[A-Z]/.test(pass) && /[0-9]/.test(pass)) score += 34;
    return score;
  };

  const passStrength = getPasswordStrength(password);

  return (
    <div className="flex min-h-[85vh] flex-col items-center justify-center py-8 px-4 sm:px-6">
      <div className="w-full max-w-md space-y-6">
        {/* Header Branding */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full border border-primary/20 bg-primary/10 text-xs font-semibold text-primary shadow-xs">
            <Sparkles className="size-3.5 text-primary animate-pulse" />
            <span>Personal OS Identity</span>
          </div>
          <h1 className="text-3xl font-bold tracking-tight bg-gradient-to-r from-foreground via-foreground to-muted-foreground bg-clip-text text-transparent">
            {step === 3
              ? "Welcome to Personal OS"
              : mode === "signin"
              ? "Sign in to your workspace"
              : "Create your account"}
          </h1>
          <p className="text-sm text-muted-foreground">
            {step === 1 && "Choose your sign-in method to get started."}
            {step === 2 &&
              (mode === "signin"
                ? "Enter your password to verify your account."
                : "Fill in your details to set up your new workspace.")}
            {step === 3 && "Redirecting you to your dashboard..."}
          </p>
        </div>

        {/* Step Progress Bar */}
        {step !== 3 && (
          <div className="space-y-1.5 px-1">
            <div className="flex justify-between text-xs font-medium text-muted-foreground">
              <span>Step {step} of 2</span>
              <span>{step === 1 ? "Identifier" : "Security"}</span>
            </div>
            <Progress value={step === 1 ? 50 : 100} className="h-1.5" />
          </div>
        )}

        {/* Error Alert */}
        {errorMessage && (
          <div className="flex items-start gap-3 rounded-xl border border-destructive/30 bg-destructive/10 p-4 text-xs text-destructive shadow-xs animate-in fade-in duration-200">
            <ShieldAlert className="size-5 shrink-0 mt-0.5" />
            <div className="flex-1">
              <p className="font-semibold">Authentication Notice</p>
              <p className="mt-0.5 leading-relaxed">{errorMessage}</p>
            </div>
          </div>
        )}

        {/* Auth Card */}
        <Card className="border-border/80 shadow-xl backdrop-blur-xl bg-card/90 overflow-hidden relative transition-all duration-300">
          {/* Mode Switcher Tabs (Only on Step 1) */}
          {step === 1 && (
            <div className="grid grid-cols-2 p-1.5 bg-muted/50 border-b border-border/50 text-xs font-medium text-center">
              <button
                type="button"
                onClick={() => {
                  setMode("signin");
                  setErrorMessage(null);
                }}
                className={`py-2 rounded-lg transition-all ${
                  mode === "signin"
                    ? "bg-background text-foreground shadow-xs font-semibold"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode("signup");
                  setErrorMessage(null);
                }}
                className={`py-2 rounded-lg transition-all ${
                  mode === "signup"
                    ? "bg-background text-foreground shadow-xs font-semibold"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                Create Account
              </button>
            </div>
          )}

          {/* STEP 1: Email & OAuth Flow */}
          {step === 1 && (
            <div className="animate-in fade-in slide-in-from-left duration-300">
              <CardHeader className="space-y-1 pb-4">
                <CardTitle className="text-lg">
                  {mode === "signin" ? "Welcome back" : "Get started"}
                </CardTitle>
                <CardDescription>
                  Enter your email address or use GitHub single sign-on.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* GitHub Social Button */}
                <Button
                  type="button"
                  variant="outline"
                  className="w-full h-11 justify-center gap-3 font-medium hover:bg-accent/80 transition-colors shadow-2xs"
                  onClick={handleGithubAuth}
                  disabled={loading}
                >
                  {loading ? (
                    <Loader2 className="size-4 animate-spin" />
                  ) : (
                    <svg className="size-5 fill-current" viewBox="0 0 24 24">
                      <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z" />
                    </svg>
                  )}
                  <span>Continue with GitHub</span>
                </Button>

                <div className="relative my-4">
                  <div className="absolute inset-0 flex items-center">
                    <span className="w-full border-t border-border/60" />
                  </div>
                  <div className="relative flex justify-center text-[11px] uppercase tracking-wider">
                    <span className="bg-card px-3 text-muted-foreground font-medium">
                      Or continue with email
                    </span>
                  </div>
                </div>

                <form onSubmit={handleProceedToStep2} className="space-y-4">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <Label htmlFor="email" className="text-xs font-medium">
                        Email address
                      </Label>
                      <button
                        type="button"
                        onClick={() => setEmail("demouser@personalos.local")}
                        className="text-[11px] text-primary hover:underline font-medium"
                      >
                        Use Demo Email
                      </button>
                    </div>
                    <div className="relative">
                      <Mail className="absolute left-3 top-3.5 size-4 text-muted-foreground" />
                      <Input
                        id="email"
                        type="email"
                        placeholder="you@example.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="pl-9 h-11"
                        required
                        autoFocus
                      />
                    </div>
                  </div>

                  <Button
                    type="submit"
                    className="w-full h-11 font-medium gap-2 shadow-sm group"
                  >
                    <span>Continue with Email</span>
                    <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
                  </Button>
                </form>
              </CardContent>
            </div>
          )}

          {/* STEP 2: Password & Credentials Flow */}
          {step === 2 && (
            <div className="animate-in fade-in slide-in-from-right duration-300">
              <CardHeader className="space-y-2 pb-4">
                <div className="flex items-center justify-between">
                  <Badge variant="secondary" className="gap-1.5 px-3 py-1 font-normal text-xs">
                    <Mail className="size-3 text-muted-foreground" />
                    <span className="truncate max-w-[200px]">{email}</span>
                  </Badge>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="text-xs text-muted-foreground hover:text-foreground h-7 px-2"
                    onClick={() => {
                      setStep(1);
                      setErrorMessage(null);
                    }}
                  >
                    Change
                  </Button>
                </div>
                <CardTitle className="text-lg pt-1">
                  {mode === "signin" ? "Enter your password" : "Complete registration"}
                </CardTitle>
                <CardDescription>
                  {mode === "signin"
                    ? "Enter password associated with your account."
                    : "Set up your profile name and password."}
                </CardDescription>
              </CardHeader>

              <CardContent className="space-y-4">
                <form onSubmit={handleCredentialsSubmit} className="space-y-4">
                  {/* Name field for Sign Up */}
                  {mode === "signup" && (
                    <div className="space-y-2">
                      <Label htmlFor="name" className="text-xs font-medium">
                        Full Name
                      </Label>
                      <div className="relative">
                        <User className="absolute left-3 top-3.5 size-4 text-muted-foreground" />
                        <Input
                          id="name"
                          type="text"
                          placeholder="Demo User"
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          className="pl-9 h-11"
                          required
                          autoFocus
                        />
                      </div>
                    </div>
                  )}

                  {/* Password Field */}
                  <div className="space-y-2">
                    <Label htmlFor="password" className="text-xs font-medium">
                      Password
                    </Label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-3.5 size-4 text-muted-foreground" />
                      <Input
                        id="password"
                        type={showPassword ? "text" : "password"}
                        placeholder="••••••••"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="pl-9 pr-10 h-11"
                        required
                        autoFocus={mode === "signin"}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-3.5 text-muted-foreground hover:text-foreground transition-colors"
                      >
                        {showPassword ? (
                          <EyeOff className="size-4" />
                        ) : (
                          <Eye className="size-4" />
                        )}
                      </button>
                    </div>

                    {/* Live Strength bar for Signup */}
                    {mode === "signup" && password.length > 0 && (
                      <div className="space-y-1 pt-1">
                        <Progress value={passStrength} className="h-1" />
                        <p className="text-[10px] text-muted-foreground">
                          Password strength:{" "}
                          <span className="font-semibold text-foreground">
                            {passStrength <= 33
                              ? "Weak"
                              : passStrength <= 66
                              ? "Medium"
                              : "Strong"}
                          </span>
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Confirm Password Field for Signup */}
                  {mode === "signup" && (
                    <div className="space-y-2">
                      <Label htmlFor="confirmPassword" className="text-xs font-medium">
                        Confirm Password
                      </Label>
                      <div className="relative">
                        <Lock className="absolute left-3 top-3.5 size-4 text-muted-foreground" />
                        <Input
                          id="confirmPassword"
                          type={showConfirmPassword ? "text" : "password"}
                          placeholder="••••••••"
                          value={confirmPassword}
                          onChange={(e) => setConfirmPassword(e.target.value)}
                          className="pl-9 pr-10 h-11"
                          required
                        />
                        <button
                          type="button"
                          onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                          className="absolute right-3 top-3.5 text-muted-foreground hover:text-foreground transition-colors"
                        >
                          {showConfirmPassword ? (
                            <EyeOff className="size-4" />
                          ) : (
                            <Eye className="size-4" />
                          )}
                        </button>
                      </div>
                      {confirmPassword && password !== confirmPassword && (
                        <p className="text-[11px] text-destructive font-medium">
                          Passwords do not match
                        </p>
                      )}
                    </div>
                  )}

                  {/* Remember Me Checkbox */}
                  <div className="flex items-center space-x-2 pt-1">
                    <Checkbox
                      id="rememberMe"
                      checked={rememberMe}
                      onCheckedChange={(val) => setRememberMe(!!val)}
                    />
                    <Label
                      htmlFor="rememberMe"
                      className="text-xs font-normal text-muted-foreground cursor-pointer select-none"
                    >
                      Remember me on this device
                    </Label>
                  </div>

                  {/* Buttons */}
                  <div className="flex items-center gap-3 pt-2">
                    <Button
                      type="button"
                      variant="outline"
                      className="w-1/3 h-11 font-medium gap-1.5"
                      onClick={() => {
                        setStep(1);
                        setErrorMessage(null);
                      }}
                      disabled={loading}
                    >
                      <ArrowLeft className="size-4" />
                      <span>Back</span>
                    </Button>
                    <Button
                      type="submit"
                      className="w-2/3 h-11 font-medium gap-2 shadow-sm"
                      disabled={loading}
                    >
                      {loading ? (
                        <>
                          <Loader2 className="size-4 animate-spin" />
                          <span>
                            {mode === "signin" ? "Signing in..." : "Creating account..."}
                          </span>
                        </>
                      ) : (
                        <>
                          <span>
                            {mode === "signin" ? "Sign In" : "Create Account"}
                          </span>
                          <Check className="size-4" />
                        </>
                      )}
                    </Button>
                  </div>
                </form>
              </CardContent>
            </div>
          )}

          {/* STEP 3: Success & Redirecting State */}
          {step === 3 && (
            <div className="p-8 text-center space-y-4 animate-in zoom-in-95 duration-300">
              <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-primary/10 text-primary">
                <CheckCircle2 className="size-8 text-primary animate-bounce" />
              </div>
              <div className="space-y-1">
                <h3 className="text-xl font-bold">Authentication Complete!</h3>
                <p className="text-xs text-muted-foreground">
                  Setting up your workspace session...
                </p>
              </div>
              <div className="flex justify-center pt-2">
                <Loader2 className="size-5 animate-spin text-primary" />
              </div>
            </div>
          )}

          <CardFooter className="flex flex-col space-y-2 text-center text-xs text-muted-foreground border-t bg-muted/20 pt-3 pb-3 rounded-b-xl">
            <p>Protected by multi-tenant workspace isolation.</p>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
}

export default function SignInPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[85vh] items-center justify-center">
          <Loader2 className="size-6 animate-spin text-primary" />
        </div>
      }
    >
      <SignInContent />
    </Suspense>
  );
}
