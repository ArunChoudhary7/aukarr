import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Eye, EyeOff, Mail, Lock, Loader2, AlertCircle, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { signIn, signUp, ALLOWED_DOMAIN, isValidAllianceEmail } from "@/lib/supabase";
import { useNavigate } from "react-router-dom";
import { z } from "zod";
import { ForgotPasswordModal } from "./ForgotPasswordModal";
import { cn } from "@/lib/utils";

const authSchema = z.object({
  email: z.string().email("Invalid email address").refine(
    (email) => isValidAllianceEmail(email),
    `Only ${ALLOWED_DOMAIN} emails (and authorized admin emails) are allowed`
  ),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

export function AuthForm() {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    const result = authSchema.safeParse({ email, password });
    if (!result.success) {
      setError(result.error.errors[0].message);
      return;
    }

    setLoading(true);
    try {
      if (isLogin) {
        const { error } = await signIn(email, password);
        if (error) {
          setError(error.message.includes("Invalid login") ? "Invalid email or password" : error.message);
        } else {
          navigate("/");
        }
      } else {
        const { data, error } = await signUp(email, password);
        if (error) {
          setError(error.message.includes("already registered") ? "Already registered. Try logging in." : error.message);
        } else if (data?.user) {
          setSuccess("Verification link sent! Check your inbox.");
        }
      }
    } catch (err) {
      setError("Connection failed. Try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full space-y-5">
      {/* Status Messages */}
      <AnimatePresence mode="wait">
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            className="flex items-center gap-2.5 p-3.5 rounded-xl bg-red-500/8 border border-red-500/12 text-[13px] font-medium text-red-400"
          >
            <AlertCircle className="h-4 w-4 shrink-0" />
            {error}
          </motion.div>
        )}
        {success && (
          <motion.div
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-3.5 rounded-xl bg-emerald-500/8 border border-emerald-500/12 text-[13px] font-medium text-emerald-400"
          >
            {success}
          </motion.div>
        )}
      </AnimatePresence>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Email */}
        <div className="space-y-1.5">
          <Label className="text-[12px] font-medium text-white/35 ml-0.5">Email</Label>
          <div className="relative group">
            <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-white/15 group-focus-within:text-white/40 transition-colors" />
            <Input
              type="email"
              placeholder={`name${ALLOWED_DOMAIN}`}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="pl-10 h-12 bg-white/[0.02] border-white/[0.06] rounded-xl focus:bg-white/[0.04] focus:border-white/[0.1] text-[14px]"
              required
            />
          </div>
        </div>

        {/* Password */}
        <div className="space-y-1.5">
          <div className="flex justify-between items-center">
            <Label className="text-[12px] font-medium text-white/35 ml-0.5">Password</Label>
            {isLogin && (
              <button
                type="button"
                onClick={() => setShowForgotPassword(true)}
                className="text-[12px] font-medium text-primary/70 hover:text-primary transition-colors"
              >
                Forgot?
              </button>
            )}
          </div>
          <div className="relative group">
            <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-white/15 group-focus-within:text-white/40 transition-colors" />
            <Input
              type={showPassword ? "text" : "password"}
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="pl-10 pr-11 h-12 bg-white/[0.02] border-white/[0.06] rounded-xl focus:bg-white/[0.04] focus:border-white/[0.1] text-[14px]"
              required
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-white/15 hover:text-white/50 transition-colors"
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {/* Submit */}
        <Button
          type="submit"
          disabled={loading}
          className={cn(
            "w-full h-12 rounded-xl font-semibold text-[14px] shadow-lg press transition-all",
            "bg-white text-black hover:bg-white/90 shadow-white/10"
          )}
        >
          {loading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <span className="flex items-center gap-2">
              {isLogin ? "Sign in" : "Create account"}
              <ArrowRight className="w-4 h-4" />
            </span>
          )}
        </Button>
      </form>

      {/* Toggle */}
      <div className="text-center pt-1">
        <button
          type="button"
          onClick={() => {
            setIsLogin(!isLogin);
            setError(null);
            setSuccess(null);
          }}
          className="text-[13px] font-medium text-white/30 hover:text-white/60 transition-colors"
        >
          {isLogin ? (
            <>New here? <span className="text-primary/80">Create an account</span></>
          ) : (
            <>Have an account? <span className="text-primary/80">Sign in</span></>
          )}
        </button>
      </div>

      <ForgotPasswordModal
        open={showForgotPassword}
        onOpenChange={setShowForgotPassword}
      />
    </div>
  );
}
