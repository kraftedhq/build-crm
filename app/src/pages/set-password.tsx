import { zodResolver } from "@hookform/resolvers/zod";
import { Link } from "@tanstack/react-router";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { AuthLayout } from "@/components/layouts/auth-layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { configProperties } from "@/config";
import { notifyError } from "@/lib/notifications";

const setPasswordSchema = z
  .object({
    password: z.string().min(8, "Use at least 8 characters."),
    confirmPassword: z.string().min(1, "Confirm your new password.")
  })
  .refine((values) => values.password === values.confirmPassword, {
    message: "Passwords do not match.",
    path: ["confirmPassword"]
  });

export function SetPassword() {
  const {
    register,
    handleSubmit,
    formState: { errors }
  } = useForm({
    resolver: zodResolver(setPasswordSchema)
  });

  function onSubmit() {
    notifyError("Password updates are not connected yet.", "Contact support to complete your password reset.");
  }

  return (
    <AuthLayout>
      <Card className="border-auth-border bg-auth-surface text-auth-foreground w-full max-w-[380px] rounded shadow-none">
        <CardHeader className="gap-1 px-6 pt-6 pb-4">
          <CardTitle className="text-auth-foreground text-[15px] leading-6 font-medium tracking-normal">
            Set a new {configProperties.appName} password
          </CardTitle>
          <CardDescription className="text-auth-muted text-[13px] leading-5">
            Choose a new password for your {configProperties.appName} account.
          </CardDescription>
        </CardHeader>

        <CardContent className="px-6 pb-6">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-1">
              <Label htmlFor="new-password" className="text-xs">
                New password
              </Label>
              <Input
                id="new-password"
                type="password"
                autoComplete="new-password"
                aria-invalid={Boolean(errors.password)}
                {...register("password")}
              />
              {errors.password && (
                <p role="alert" className="text-destructive text-xs">
                  {errors.password.message}
                </p>
              )}
            </div>

            <div className="space-y-1">
              <Label htmlFor="confirm-password" className="text-xs">
                Confirm new password
              </Label>
              <Input
                id="confirm-password"
                type="password"
                autoComplete="new-password"
                aria-invalid={Boolean(errors.confirmPassword)}
                {...register("confirmPassword")}
              />
              {errors.confirmPassword && (
                <p role="alert" className="text-destructive text-xs">
                  {errors.confirmPassword.message}
                </p>
              )}
            </div>

            <Button
              type="submit"
              className="bg-primary text-primary-foreground hover:bg-primary/90 h-9 w-full rounded-[4px] px-3 text-xs font-medium">
              Set password
            </Button>

            <p className="text-auth-foreground pt-1 text-center text-xs">
              <Link to="/" className="text-primary-foreground underline-offset-2 hover:underline">
                Back to sign in
              </Link>
            </p>
            <p className="text-auth-muted text-center text-xs">
              Need another reset link?{" "}
              <Link to="/reset-password" className="text-primary-foreground underline-offset-2 hover:underline">
                Request one
              </Link>
            </p>
          </form>
        </CardContent>
      </Card>
    </AuthLayout>
  );
}
