"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, ArrowLeft } from "lucide-react";
import { TextField } from "@/components/ui/TextField";
import { Button } from "@/components/ui/Button";
import { Checkbox } from "@/components/ui/Checkbox";
import { Snackbar } from "@/components/ui/Snackbar";
import { apiFetch } from "@/lib/apiFetch";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  // Loading & Feedback states
  const [loading, setLoading] = useState(false);
  const [emailError, setEmailError] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState("");

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setEmailError("");
    setPasswordError("");

    let hasError = false;

    if (!email) {
      setEmailError("Email address is required");
      hasError = true;
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      setEmailError("Please enter a valid email address");
      hasError = true;
    }

    if (!password) {
      setPasswordError("Password is required");
      hasError = true;
    } else if (password.length < 4) {
      setPasswordError("Password must be at least 4 characters");
      hasError = true;
    }

    if (hasError) return;

    setLoading(true);

    try {
      const data = await apiFetch("/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      localStorage.setItem("jwt_token", data.access_token);
      localStorage.setItem("jwt_email", email || data.user.email);
      localStorage.setItem("current_user", data.user.name);
      localStorage.setItem("user_role", data.user.role || "Owner");

       const redirectPath = data.user.role === "PlatformAdmin" ? "/dashboard/platform-admin" : "/dashboard";
       setSnackbarMessage(`Welcome back, ${data.user.name}! Redirecting...`);
       setSnackbarOpen(true);
 
       setTimeout(() => {
         router.push(redirectPath);
       }, 1000);
    } catch (err: any) {
      setSnackbarMessage(err.message || "Failed to connect to authentication service");
      setSnackbarOpen(true);
    } finally {
      setLoading(false);
    }
  };


  return (
    <div className="h-screen w-screen bg-white flex flex-col md:flex-row font-sans selection:bg-forest selection:text-white overflow-hidden">

      {/* Left: Form Area (50% on desktop, full-width on mobile, scrolls internally if needed) */}
      <div className="w-full md:w-[50%] lg:w-[45%] xl:w-[40%] flex flex-col justify-between p-6 sm:p-10 md:p-12 lg:p-16 order-2 md:order-1 bg-white h-[calc(100vh-16rem)] md:h-full overflow-y-auto">

        {/* Back button */}
        <div className="mb-2">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs text-bark/50 hover:text-forest transition-colors font-semibold cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Home
          </Link>
        </div>

        {/* Form Content container centered vertically */}
        <div className="w-full max-w-sm mx-auto my-auto py-6 space-y-6">

          {/* Greeting */}
          <div className="space-y-2">
            <h1 className="font-serif text-3xl md:text-4xl font-semibold text-forest tracking-tight flex items-center gap-2">
              Welcome Back <span className="animate-bounce">👋</span>
            </h1>
            <p className="text-xs md:text-sm text-bark/60 leading-relaxed">
              Today is a new day. It&apos;s your day. You shape it. Sign in to start managing your terminal.
            </p>
          </div>

          {/* Inputs Form */}
          <form onSubmit={handleLoginSubmit} className="space-y-4">
            <TextField
              label="Email"
              type="email"
              placeholder="Example@email.com"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (emailError) setEmailError("");
              }}
              error={emailError}
              disabled={loading}
              autoComplete="email"
            />

            <div className="relative">
              <TextField
                label="Password"
                type={showPassword ? "text" : "password"}
                placeholder="At least 8 characters"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (passwordError) setPasswordError("");
                }}
                error={passwordError}
                disabled={loading}
                autoComplete="current-password"
                endAdornment={
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="p-1 text-bark/30 hover:text-forest transition-colors cursor-pointer"
                    disabled={loading}
                  >
                    {showPassword ? <EyeOff className="w-4.5 h-4.5" /> : <Eye className="w-4.5 h-4.5" />}
                  </button>
                }
              />

              {/* Forgot Password Link */}
              <div className="flex justify-end mt-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setSnackbarMessage("Password reset instructions requested. Please contact the administrator.");
                    setSnackbarOpen(true);
                  }}
                  className="text-xs text-olive hover:text-olive-light font-medium transition-colors cursor-pointer"
                  disabled={loading}
                >
                  Forgot Password?
                </button>
              </div>
            </div>

            {/* Sign In Button */}
            <Button
              type="submit"
              variant="contained"
              size="md"
              className="w-full py-3.5 bg-forest text-cream font-bold mt-4 rounded-xl cursor-pointer"
              loading={loading}
            >
              Sign in
            </Button>
          </form>




        </div>

        {/* Footer Copyright */}
        <div className="text-[10px] text-bark/30 text-center tracking-wider font-semibold uppercase mt-4">
          &copy; 2026 247Shop. ALL RIGHTS RESERVED
        </div>
      </div>

      {/* Right: Full Page Image (50% width on desktop, 16rem height on mobile) */}
      <div className="w-full md:w-[50%] lg:w-[55%] xl:w-[60%] h-64 md:h-full relative overflow-hidden order-1 md:order-2">
        <img
          src="https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?auto=format&fit=crop&q=80&w=1000"
          className="w-full h-full object-cover object-center"
          alt="Still Life Floral Art"
        />
        <div className="absolute inset-0 bg-bark/5 mix-blend-multiply" />
      </div>

      {/* Snackbar feedback */}
      <Snackbar
        isOpen={snackbarOpen}
        message={snackbarMessage}
        onClose={() => setSnackbarOpen(false)}
        autoHideDuration={4000}
      />
    </div>
  );
}
