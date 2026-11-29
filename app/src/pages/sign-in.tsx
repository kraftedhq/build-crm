import { useEffect, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowRight01Icon, Building01Icon, EyeIcon, EyeOffIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { Link, useNavigate } from "@tanstack/react-router";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { AuthLayout } from "@/components/layouts/auth-layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { configProperties } from "@/config";
import { useAuth } from "@/hooks/use-auth";
import { notifyError } from "@/lib/notifications";

const signInSchema = z.object({
  email: z.email({ error: "Enter a valid email address." }),
  password: z.string().min(1, "Password is required.")
});

type SignInInputs = z.infer<typeof signInSchema>;

export function SignIn() {
  const { login, token, userNumber, userRole } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors }
  } = useForm<SignInInputs>({
    resolver: zodResolver(signInSchema)
  });

  useEffect(() => {
    if (token && userNumber && userRole) {
      void navigate({ to: "/dashboard" });
    }
  }, [navigate, token, userNumber, userRole]);

  async function onSubmit({ email, password }: SignInInputs) {
    setLoading(true);
    try {
      await login(email, password);
      reset();
      await navigate({ to: "/dashboard", replace: true });
    } catch (error) {
      notifyError(error instanceof Error ? error.message : "Unable to sign in. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthLayout>
      <Card className="border-auth-border bg-auth-surface text-auth-foreground w-full max-w-[380px] rounded shadow-none">
        <CardHeader className="gap-1 px-6 pt-6 pb-4">
          <div className="text-primary mb-5 flex h-5 items-center">
            <HugeiconsIcon icon={Building01Icon} size={20} aria-hidden="true" />
          </div>
          <CardTitle className="text-auth-foreground text-[15px] leading-6 font-medium tracking-normal">
            Sign in to your {configProperties.appName} account
          </CardTitle>
          <CardDescription className="text-auth-muted text-[13px] leading-5">
            Enter your email and password below to log in
          </CardDescription>
        </CardHeader>

        <CardContent className="px-6 pb-6">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-1">
              <Label htmlFor="signin-email" className="text-xs">
                Email
              </Label>
              <Input
                id="signin-email"
                type="email"
                autoComplete="email"
                aria-invalid={Boolean(errors.email)}
                {...register("email")}
              />
              {errors.email && (
                <p role="alert" className="text-destructive text-xs">
                  {errors.email.message}
                </p>
              )}
            </div>

            <div className="space-y-1">
              <div className="flex items-center justify-between">
                <Label htmlFor="signin-password" className="text-xs">
                  Password
                </Label>
                <Link
                  to="/reset-password"
                  className="text-primary-foreground text-[11px] underline-offset-2 hover:underline">
                  Forgot password?
                </Link>
              </div>

              <div className="relative">
                <Input
                  id="signin-password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  aria-invalid={Boolean(errors.password)}
                  className="pr-10"
                  {...register("password")}
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  className="text-auth-muted absolute top-1/2 right-1 -translate-y-1/2"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  aria-pressed={showPassword}
                  onClick={() => setShowPassword((visible) => !visible)}>
                  <HugeiconsIcon icon={showPassword ? EyeOffIcon : EyeIcon} size={16} aria-hidden="true" />
                </Button>
              </div>
              {errors.password && (
                <p role="alert" className="text-destructive text-xs">
                  {errors.password.message}
                </p>
              )}
            </div>

            <Button
              type="submit"
              disabled={loading}
              className="bg-primary text-primary-foreground hover:bg-primary/90 h-9 w-full rounded-[4px] px-3 text-xs font-medium">
              {loading ? "Signing in..." : "Sign in"}
              {!loading && <HugeiconsIcon icon={ArrowRight01Icon} size={15} aria-hidden="true" />}
            </Button>
          </form>
        </CardContent>
      </Card>
    </AuthLayout>
  );
}
