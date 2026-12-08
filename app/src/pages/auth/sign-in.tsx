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
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { configProperties } from "@/config";
import { useAuth } from "@/hooks/use-auth";
import { notifyError } from "@/lib/utils";

const signInSchema = z.object({
  email: z.email({ error: "Enter a valid email address." }),
  password: z.string().min(1, "Password is required.")
});

type SignInInputs = z.infer<typeof signInSchema>;

export function SignIn() {
  const { login, isAuthenticated, isValidatingSession } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const form = useForm<SignInInputs>({
    resolver: zodResolver(signInSchema),
    defaultValues: {
      email: "",
      password: ""
    }
  });

  useEffect(() => {
    if (isAuthenticated && !isValidatingSession) {
      void navigate({ to: "/dashboard", replace: true });
    }
  }, [navigate, isAuthenticated, isValidatingSession]);

  async function onSubmit({ email, password }: SignInInputs) {
    setLoading(true);
    try {
      await login(email, password);
      form.reset();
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
          <Form {...form}>
            <form noValidate onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem className="space-y-1">
                    <FormLabel className="text-xs">Email</FormLabel>
                    <FormControl>
                      <Input {...field} type="email" autoComplete="email" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem className="space-y-1">
                    <div className="flex items-center justify-between">
                      <FormLabel className="text-xs">Password</FormLabel>
                      <Link
                        to="/reset-password"
                        className="text-primary-foreground text-[11px] underline-offset-2 hover:underline">
                        Forgot password?
                      </Link>
                    </div>

                    <div className="relative">
                      <FormControl>
                        <Input
                          {...field}
                          type={showPassword ? "text" : "password"}
                          autoComplete="current-password"
                          className="pr-10"
                        />
                      </FormControl>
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
                    <FormMessage />
                  </FormItem>
                )}
              />

              <Button
                type="submit"
                disabled={loading}
                className="bg-primary text-primary-foreground hover:bg-primary/90 h-9 w-full px-3 text-xs font-medium">
                {loading ? "Signing in..." : "Sign in"}
                {!loading && <HugeiconsIcon icon={ArrowRight01Icon} size={15} aria-hidden="true" />}
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>
    </AuthLayout>
  );
}
