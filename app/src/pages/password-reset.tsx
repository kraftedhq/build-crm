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

const passwordResetSchema = z.object({
  email: z.email({ error: "Enter a valid email address." })
});

export function PasswordReset() {
  const {
    register,
    handleSubmit,
    formState: { errors }
  } = useForm({
    resolver: zodResolver(passwordResetSchema)
  });

  function onSubmit() {
    notifyError("Password reset is not connected yet.", "Contact support to regain access to your account.");
  }

  return (
    <AuthLayout>
      <Card className="border-auth-border bg-auth-surface text-auth-foreground w-full max-w-[380px] rounded shadow-none">
        <CardHeader className="gap-1 px-6 pt-6 pb-4">
          <CardTitle className="text-auth-foreground text-[15px] leading-6 font-medium tracking-normal">
            Reset your {configProperties.appName} password
          </CardTitle>
          <CardDescription className="text-auth-muted text-[13px] leading-5">
            Enter the email address associated with your {configProperties.appName} account.
          </CardDescription>
        </CardHeader>

        <CardContent className="px-6 pb-6">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-1">
              <Label htmlFor="reset-email" className="text-xs">
                Email
              </Label>
              <Input
                id="reset-email"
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

            <Button
              type="submit"
              className="bg-primary text-primary-foreground hover:bg-primary/90 h-9 w-full rounded-[4px] px-3 text-xs font-medium">
              Send reset link
            </Button>

            <p className="text-auth-foreground pt-1 text-center text-xs">
              Remembered your password?{" "}
              <Link to="/" className="text-primary-foreground underline-offset-2 hover:underline">
                Sign in
              </Link>
            </p>
          </form>
        </CardContent>
      </Card>
    </AuthLayout>
  );
}
