import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ChevronLeft, Eye, EyeOff } from "lucide-react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { useSetPassword } from "../hooks/useAuth";

const formSchema = z
  .object({
    password: z.string().min(6, "Password must be at least 6 characters").max(32, "Password must not exceed 32 characters"),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords don't match",
    path: ["confirmPassword"],
  });

export default function SetPasswordPage() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const token = useMemo(() => params.get("token") || "", [params]);

  const { mutate, isPending } = useSetPassword();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: { password: "", confirmPassword: "" },
  });

  useEffect(() => {
    if (!token) {
      form.setError("root", { message: "Invalid or missing token." });
    }
  }, [form, token]);

  function onSubmit(values: z.infer<typeof formSchema>) {
    if (!token) return;

    mutate(
      { token, newPassword: values.password },
      {
        onSuccess: (data) => {
          toast.success(data?.message || "Password set successfully");
          navigate("/login");
        },
        onError: (error: any) => {
          toast.error(error?.response?.data?.message || error?.message || "Failed to set password");
        },
      }
    );
  }

  return (
    <div className="min-h-screen flex">
      <div className="hidden lg:block lg:w-1/2 bg-indigo-50">
        <div className="h-full flex items-center justify-center p-12">
          <img src="/src/assets/auth-light.png" alt="HRMS illustration" className="max-w-md w-full rounded-4xl" />
        </div>
      </div>

      <div className="w-full lg:w-1/2 flex items-center justify-center p-8">
        <div className="w-full max-w-md space-y-6">
          <div
            onClick={() => navigate(-1)}
            className="flex items-center gap-2 text-sm font-medium cursor-pointer w-fit p-1 hover:bg-accent rounded"
          >
            <ChevronLeft className="h-4 w-4" />
            <span>Back</span>
          </div>

          <div className="space-y-2">
            <h1 className="text-[30px] font-semibold text-dark pt-5">Set Password</h1>
            <p className="text-muted-foreground">Create a password to activate your HRMS account</p>
          </div>

          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              {form.formState.errors.root?.message ? (
                <div className="text-sm text-red-600">{form.formState.errors.root.message}</div>
              ) : null}

              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>New Password</FormLabel>
                    <FormControl>
                      <div className="relative">
                        <Input type={showPassword ? "text" : "password"} placeholder="Enter your new password" className="pr-10" {...field} />
                        <button
                          type="button"
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                          onClick={() => setShowPassword((v) => !v)}
                        >
                          {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                        </button>
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="confirmPassword"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Confirm Password</FormLabel>
                    <FormControl>
                      <div className="relative">
                        <Input
                          type={showConfirmPassword ? "text" : "password"}
                          placeholder="Confirm your new password"
                          className="pr-10"
                          {...field}
                        />
                        <button
                          type="button"
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                          onClick={() => setShowConfirmPassword((v) => !v)}
                        >
                          {showConfirmPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                        </button>
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <Button type="submit" className="w-full" disabled={isPending || !token}>
                {isPending ? "Saving..." : "Set Password"}
              </Button>
            </form>
          </Form>
        </div>
      </div>
    </div>
  );
}

