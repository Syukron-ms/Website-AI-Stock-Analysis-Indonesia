"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { motion } from "framer-motion";
import { Target, Loader2, ArrowRight, Mail, Lock, CheckCircle2, TrendingUp, Sparkles } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import api from "@/services/api";
import { useAuth } from "@/contexts/AuthContext";

const loginSchema = z.object({
  email: z.string().email({ message: "Email tidak valid" }),
  password: z.string().min(6, { message: "Password minimal 6 karakter" }),
  rememberMe: z.boolean().optional(),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
      rememberMe: false,
    },
  });

  const onSubmit = async (data: LoginFormValues) => {
    setIsLoading(true);
    setErrorMsg("");
    try {
      const res = await api.post("/auth/login", {
        email: data.email,
        password: data.password,
      });
      
      const userRole = res.data.user.role;
      login("", res.data.user);
      
      if (userRole === "admin") {
        router.push("/admin/dashboard");
      } else {
        router.push("/member/dashboard");
      }
    } catch (error: any) {
      setErrorMsg(
        error.response?.data?.detail || "Email atau password salah. Silakan coba lagi."
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex bg-white text-slate-900 overflow-hidden font-sans">
      {/* LEFT PANEL: Clean White Login Form */}
      <div className="w-full lg:w-[45%] flex flex-col justify-between p-8 sm:p-12 md:p-16 relative z-10 bg-white border-r border-slate-100">
        
        {/* Top Logo / Brand */}
        <div className="flex items-center gap-2">
          <Link href="/" className="flex items-center gap-2 group">
            <div className="w-10 h-10 rounded-xl bg-emerald-500 flex items-center justify-center shadow-md shadow-emerald-500/10 group-hover:scale-105 transition-all">
              <Target className="w-5 h-5 text-white" />
            </div>
            <span className="text-2xl font-bold tracking-tight text-slate-900">
              Stock<span className="text-emerald-500">verse</span>
            </span>
          </Link>
        </div>

        {/* Center Login Form */}
        <div className="my-auto py-8 max-w-md w-full mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <div className="mb-8">
              <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 mb-2">Selamat Datang</h1>
              <p className="text-slate-500 text-sm">
                Masuk ke platform analisis saham cerdas Anda.
              </p>
            </div>

            {errorMsg && (
              <motion.div 
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                className="mb-6 p-4 bg-red-50 border border-red-200 text-red-600 text-sm rounded-xl text-center font-medium"
              >
                {errorMsg}
              </motion.div>
            )}

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700">Email</label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-3.5 h-5 w-5 text-slate-400" />
                  <input
                    {...register("email")}
                    className={`w-full bg-slate-50 border ${
                      errors.email 
                        ? 'border-red-400 focus:ring-red-100' 
                        : 'border-slate-200 focus:border-emerald-500 focus:ring-emerald-100'
                    } rounded-xl py-3 pl-11 pr-4 outline-none focus:ring-4 transition-all placeholder:text-slate-400 text-slate-900`}
                    placeholder="nama@email.com"
                  />
                </div>
                {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email.message}</p>}
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-sm font-semibold text-slate-700">Kata Sandi</label>
                  <Link href="/forgot-password" className="text-xs font-semibold text-emerald-600 hover:text-emerald-700 transition-all">
                    Lupa Password?
                  </Link>
                </div>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-3.5 h-5 w-5 text-slate-400" />
                  <input
                    type="password"
                    {...register("password")}
                    className={`w-full bg-slate-50 border ${
                      errors.password 
                        ? 'border-red-400 focus:ring-red-100' 
                        : 'border-slate-200 focus:border-emerald-500 focus:ring-emerald-100'
                    } rounded-xl py-3 pl-11 pr-4 outline-none focus:ring-4 transition-all placeholder:text-slate-400 text-slate-900`}
                    placeholder="••••••••"
                  />
                </div>
                {errors.password && <p className="text-red-500 text-xs mt-1">{errors.password.message}</p>}
              </div>

              <div className="flex items-center justify-between pt-1">
                <div className="flex items-center">
                  <input
                    type="checkbox"
                    id="rememberMe"
                    {...register("rememberMe")}
                    className="w-4.5 h-4.5 rounded border-slate-300 text-emerald-500 focus:ring-emerald-500/20 cursor-pointer"
                  />
                  <label htmlFor="rememberMe" className="ml-2.5 text-sm text-slate-600 cursor-pointer hover:text-slate-800 transition-all select-none">
                    Ingat Saya
                  </label>
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full bg-emerald-500 hover:bg-emerald-600 text-white py-3.5 rounded-xl font-bold flex items-center justify-center gap-2 active:scale-[0.98] transition-all disabled:opacity-75 disabled:cursor-not-allowed shadow-md shadow-emerald-500/10"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Memproses...
                  </>
                ) : (
                  <>
                    Masuk Sekarang <ArrowRight className="w-5 h-5" />
                  </>
                )}
              </button>
            </form>
          </motion.div>
        </div>

        {/* Footer */}
        <div className="text-center text-sm text-slate-500">
          Belum punya keanggotaan?{' '}
          <Link href="/register" className="text-emerald-600 hover:text-emerald-700 hover:underline font-bold transition-all">
            Daftar Sekarang
          </Link>
        </div>
      </div>

      {/* RIGHT PANEL: Pure CSS/SVG Visual Bullish Market Graphic */}
      <div className="hidden lg:flex w-[55%] relative items-center justify-center bg-slate-50 overflow-hidden border-l border-slate-100">
        
        {/* Soft Background Grid */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#10b98106_1px,transparent_1px),linear-gradient(to_bottom,#10b98106_1px,transparent_1px)] bg-[size:3rem_3rem] pointer-events-none" />

        {/* Decorative Green Blobs */}
        <div className="absolute top-1/4 left-1/4 w-[250px] h-[250px] rounded-full bg-emerald-100/40 blur-[100px] pointer-events-none" />
        <div className="absolute bottom-1/4 right-1/4 w-[300px] h-[300px] rounded-full bg-emerald-50/70 blur-[120px] pointer-events-none" />

        <div className="relative z-10 flex flex-col items-center justify-center p-12 max-w-xl text-center">
          
          {/* Main Bullish Chart Visual (SVG only, no external image dependency) */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8 }}
            className="w-[450px] h-[280px] bg-white border border-slate-100 rounded-2xl shadow-xl p-6 relative overflow-hidden flex flex-col justify-between"
          >
            {/* Chart Header */}
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-emerald-50 flex items-center justify-center text-emerald-500">
                  <TrendingUp className="w-4.5 h-4.5" />
                </div>
                <div className="text-left">
                  <div className="text-xs text-slate-400 font-semibold tracking-wider uppercase">Market Sentiment</div>
                  <div className="text-sm font-bold text-slate-800">Bullish Trend Detected</div>
                </div>
              </div>
              <div className="text-right">
                <div className="text-xs text-slate-400 font-semibold">Live Score</div>
                <div className="text-sm font-bold text-emerald-500">+84.5% Bull Power</div>
              </div>
            </div>

            {/* Rising Chart Graphic */}
            <div className="flex-1 w-full relative min-h-[140px] flex items-end">
              <svg className="w-full h-full overflow-visible" viewBox="0 0 400 130">
                {/* SVG Definitions for Gradients */}
                <defs>
                  <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#10B981" stopOpacity="0.25" />
                    <stop offset="100%" stopColor="#10B981" stopOpacity="0.00" />
                  </linearGradient>
                  <linearGradient id="glowFilter" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#34D399" />
                    <stop offset="100%" stopColor="#10B981" />
                  </linearGradient>
                </defs>

                {/* Grid Lines */}
                <line x1="0" y1="30" x2="400" y2="30" stroke="#f1f5f9" strokeWidth="1" />
                <line x1="0" y1="70" x2="400" y2="70" stroke="#f1f5f9" strokeWidth="1" />
                <line x1="0" y1="110" x2="400" y2="110" stroke="#f1f5f9" strokeWidth="1" />

                {/* Fill Area Under the Curve */}
                <path
                  d="M 0 120 Q 50 110, 80 90 T 160 85 T 240 60 T 320 30 T 400 5 Z L 400 130 L 0 130 Z"
                  fill="url(#chartGradient)"
                />

                {/* Main Trend Line */}
                <motion.path
                  d="M 0 120 Q 50 110, 80 90 T 160 85 T 240 60 T 320 30 T 400 5"
                  fill="none"
                  stroke="url(#glowFilter)"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 1.5, ease: "easeInOut" }}
                />

                {/* Candlestick mockup indicators */}
                <g opacity="0.6">
                  {/* Candle 1 */}
                  <line x1="60" y1="95" x2="60" y2="105" stroke="#10b981" strokeWidth="1.5" />
                  <rect x="56" y="97" width="8" height="6" fill="#10b981" rx="1" />
                  {/* Candle 2 */}
                  <line x1="140" y1="80" x2="140" y2="92" stroke="#10b981" strokeWidth="1.5" />
                  <rect x="136" y="82" width="8" height="7" fill="#10b981" rx="1" />
                  {/* Candle 3 */}
                  <line x1="220" y1="58" x2="220" y2="72" stroke="#10b981" strokeWidth="1.5" />
                  <rect x="216" y="60" width="8" height="9" fill="#10b981" rx="1" />
                  {/* Candle 4 */}
                  <line x1="300" y1="28" x2="300" y2="45" stroke="#10b981" strokeWidth="1.5" />
                  <rect x="296" y="32" width="8" height="10" fill="#10b981" rx="1" />
                </g>

                {/* Glowing Active Dot */}
                <circle cx="400" cy="5" r="5" fill="#10B981" />
                <circle cx="400" cy="5" r="10" fill="#10B981" opacity="0.3" className="animate-ping" />
              </svg>
            </div>

            {/* Chart Footer with bullish data points */}
            <div className="flex items-center justify-between text-[11px] text-slate-400 font-semibold pt-2 border-t border-slate-50 mt-2">
              <span>09:00</span>
              <span>11:30</span>
              <span>13:30</span>
              <span>15:00 (Close)</span>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="mt-10 space-y-4"
          >
            {/* Bullish Tag */}
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-100 text-emerald-600 text-xs font-bold uppercase tracking-wider mx-auto">
              <Sparkles className="w-3.5 h-3.5" /> Momentum Analyzer
            </div>

            <h2 className="text-3xl font-extrabold tracking-tight text-slate-900 leading-tight">
              Kuasai Arah Trend <br />
              <span className="text-emerald-500">Pasar Saham Indonesia</span>
            </h2>

            <p className="text-slate-500 text-sm max-w-sm mx-auto leading-relaxed">
              Dapatkan visualisasi momentum real-time dan perhitungan indikator teknikal otomatis yang andal.
            </p>

            {/* Micro Feature Bullet list */}
            <div className="flex items-center justify-center gap-6 pt-4 text-xs font-semibold text-slate-600">
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-500" /> AI-Powered
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-500" /> Real-time
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-500" /> Tanpa Lag
              </span>
            </div>
          </motion.div>

        </div>
      </div>
    </div>
  );
}
