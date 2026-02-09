import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Apple, Check, Eye, EyeOff } from "lucide-react"
import { z } from "zod"
import { useTheme } from "@/components/theme-provider"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { useLogin, useVerify2FA } from "../hooks/useAuth"
import { NavLink } from "react-router-dom"
import { useEffect, useState, useRef } from "react"
import { toast } from "sonner"
import { useDispatch, useSelector } from "react-redux"
import { reset } from "@/features/forgot-password/emailSlice"
import type { RootState } from "@/app/store"
import authLight from "@/assets/auth-light.png"
import authDark from "@/assets/auth-dark.png"

const formSchema = z.object({
  email: z.string().email({ message: "Iltimos, email kiriting!" }),
  password: z.string().min(6, { message: "Kamida 6 ta belgi bo‘lishi kerak!" }).max(20, { message: "Kopida 20 ta belgi bo‘lishi kerak!" }),
  terms: z.boolean()
})

type Step = "credentials" | "2fa";

export default function LoginPage() {
  const { theme } = useTheme();
  const { mutate, isPending, data: loginData } = useLogin();
  const { mutate: mutateVerify2FA, isPending: isPending2FA } = useVerify2FA();
  const { error } = useSelector((state: RootState) => state.auth);
  const dispatch = useDispatch();
  const [showPassword, setShowPassword] = useState(false);
  const [step, setStep] = useState<Step>("credentials");
  const [emailFor2FA, setEmailFor2FA] = useState("");
  const [pending2FAToken, setPending2FAToken] = useState("");
  const [code, setCode] = useState("");
  const formValuesRef = useRef<any>(null);

  const isDark = theme === "dark";

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      email: "admin@gmail.com",
      password: "password",
      terms: false
    },
    mode: "onChange",
    shouldUnregister: false
  })

  useEffect(() => {
    dispatch(reset())
  }, [])

  // Login sahifasida default qiymatlar ko‘rinsin (bir marta mount da)
  useEffect(() => {
    form.reset({
      email: "admin@gmail.com",
      password: "password",
      terms: false
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  function onSubmit(values: z.infer<typeof formSchema>) {
    if (isPending) return; // Prevent multiple submissions

    // Preserve form values during login process
    formValuesRef.current = values;

    const { email, password } = values
    mutate({ email, password })
  }

  // Show error from auth state
  useEffect(() => {
    if (error) {
      toast.error(error)
      // Don't reset the form on error, let user try again
      // Form values are preserved
    }
  }, [error])

  // When login returns requires2FA, show code step
  useEffect(() => {
    if (loginData && "requires2FA" in loginData && loginData.requires2FA) {
      setStep("2fa");
      setEmailFor2FA(loginData.email);
      setPending2FAToken(loginData.pending2FAToken);
    }
  }, [loginData]);

  const handleVerify2FA = (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim() || !emailFor2FA || !pending2FAToken) return;
    mutateVerify2FA({ email: emailFor2FA, code: code.trim(), pending2FAToken });
  };

  const backToCredentials = () => {
    setStep("credentials");
    setEmailFor2FA("");
    setPending2FAToken("");
    setCode("");
  };

  // Cleanup form values ref when component unmounts or login completes
  useEffect(() => {
    return () => {
      formValuesRef.current = null;
    };
  }, [])

  // Ensure form values are preserved during loading
  useEffect(() => {
    if (isPending && formValuesRef.current) {
      // If form values exist and we're in loading state, ensure they're maintained
      const currentValues = form.getValues();
      if (!currentValues.email && !currentValues.password && formValuesRef.current) {
        // If form was cleared, restore the values
        form.reset({
          ...formValuesRef.current,
          terms: currentValues.terms // Keep terms checkbox state
        });
      }
    }
  }, [isPending, form])

  return (
    <>
      <div className="min-h-screen flex">
        {/* Chap tomon - Rasm va matn */}
        <div className={`hidden lg:flex lg:w-1/2 relative overflow-hidden items-center justify-center p-12 ${
          isDark
            ? "bg-gradient-to-br from-gray-900 via-primary-color/5 to-gray-900"
            : "bg-gradient-to-br from-primary-color/15 via-indigo-50/80 to-purple-100/90"
        }`}>
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,_var(--tw-gradient-stops))] from-primary-color/10 via-transparent to-transparent" />
          <div className="relative z-10 flex flex-col items-center justify-center max-w-lg w-full text-center">
            <div className="rounded-2xl overflow-hidden shadow-2xl ring-1 ring-white/10 w-full max-w-md">
              <img
                src={isDark ? authDark : authLight}
                alt="HRMS - Barcha ma'lumotlar bir joyda"
                className="w-full h-auto object-cover"
              />
            </div>
            <h2 className="mt-8 text-xl font-semibold text-gray-800 dark:text-gray-100">
              Barcha ma’lumotlar bir joyda
            </h2>
            <p className="mt-2 text-sm text-gray-600 dark:text-gray-400 max-w-sm">
              Xodimlar, davomat, lavozimlar va hisobotlar — bitta tizimda
            </p>
          </div>
        </div>

        {/* O'ng tomon - Login Forma */}
        <div className="w-full lg:w-1/2 flex items-center justify-center p-8">
          <div className="w-full max-w-md space-y-8">
            <div>
              <h3 className="flex items-center gap-2">
                <div className="w-12 h-12 flex items-center justify-center rounded-full bg-primary-color">
                  <Apple color="white" size={24} />
                </div>
                <span className="text-2xl font-medium">HRMS</span>
              </h3>
              <p className="text-[30px] font-semibold text-dark pt-10">
                Welcome 👋
              </p>
              <p className="text-gray text-base font-light">Please login here</p>
            </div>

            {step === "2fa" ? (
              <form onSubmit={handleVerify2FA} className="space-y-6">
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  <strong>{emailFor2FA}</strong> manziliga yuborilgan tasdiqlash kodini kiriting.
                </p>
                <div>
                  <label className="text-sm font-medium mb-2 block">Tasdiqlash kodi</label>
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    placeholder="000000"
                    value={code}
                    onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                    className="flex h-11 w-full rounded-xl border border-input bg-background px-3 py-2 text-base ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                    autoFocus
                  />
                </div>
                <div className="flex gap-3">
                  <Button
                    type="button"
                    variant="outline"
                    className="flex-1 rounded-xl"
                    onClick={backToCredentials}
                    disabled={isPending2FA}
                  >
                    Orqaga
                  </Button>
                  <Button
                    type="submit"
                    className="flex-1 rounded-xl"
                    disabled={code.length < 4 || isPending2FA}
                  >
                    {isPending2FA ? (
                      <div className="flex items-center justify-center gap-2">
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        <span>Tekshirilmoqda...</span>
                      </div>
                    ) : (
                      "Tasdiqlash"
                    )}
                  </Button>
                </div>
              </form>
            ) : (
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Email Address</FormLabel>
                      <FormControl>
                        <Input placeholder="example@gmail.com" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="password"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Password</FormLabel>
                      <FormControl>
                        <div className="relative">
                          <Input
                            type={showPassword ? "text" : "password"}
                            placeholder={!showPassword ? "••••••••" : "password"}
                            {...field}
                            autoComplete="current-password"
                            className="pr-10"
                          />
                          <button
                            type="button"
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                            onClick={() => setShowPassword(!showPassword)}
                          >
                            {showPassword ? (
                              <EyeOff className="h-5 w-5" />
                            ) : (
                              <Eye className="h-5 w-5" />
                            )}
                          </button>
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <div className="flex items-center justify-between">
                  <FormField
                    control={form.control}
                    name="terms"
                    render={({ field }) => (
                      <FormItem className="flex items-center space-x-1">
                        <FormControl>
                          <div className="relative flex items-center">
                            <input
                              type="checkbox"
                              id="terms"
                              checked={field.value}
                              onChange={field.onChange}
                              className="peer appearance-none w-6 h-6 border border-gray-300 rounded bg-white checked:bg-primary-color transition-colors"
                            />
                            <Check strokeWidth={3} className="absolute top-[4px] left-[4px] m-auto w-4 h-4 text-white pointer-events-none opacity-0 peer-checked:opacity-100 transition" />
                          </div>
                        </FormControl>
                        <FormLabel htmlFor="terms" className="text-base font-light leading-none">
                          Remember Me
                        </FormLabel>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <NavLink to={'/forgot-password'} className="text-primary-color text-base hover:underline cursor-pointer">Forgot Password?</NavLink>
                </div>
                <Button type="submit" disabled={isPending} className="w-full">
                  {isPending ? (
                    <div className="flex items-center justify-center gap-2">
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      <span>Logging in...</span>
                    </div>
                  ) : (
                    <span>Login</span>
                  )}
                </Button>
              </form>
            </Form>
            )}
          </div>
        </div>
      </div>
    </>
  )
}
