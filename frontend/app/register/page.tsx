"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Target, Loader2, ArrowRight, User, Mail, Phone, Lock } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import api from "@/services/api";

const registerSchema = z.object({
  full_name: z.string().min(3, { message: "Nama minimal 3 karakter" }),
  email: z.string().email({ message: "Email tidak valid" }),
  phone: z.string().min(10, { message: "Nomor HP tidak valid" }),
  password: z.string().min(6, { message: "Password minimal 6 karakter" }),
  confirmPassword: z.string().min(6, { message: "Konfirmasi password minimal 6 karakter" }),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Password tidak cocok",
  path: ["confirmPassword"],
});

type RegisterFormValues = z.infer<typeof registerSchema>;

export default function RegisterPage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [success, setSuccess] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = async (data: RegisterFormValues) => {
    setIsLoading(true);
    setErrorMsg("");
    try {
      await api.post("/auth/register", {
        full_name: data.full_name,
        email: data.email,
        phone: data.phone,
        password: data.password
      });
      setSuccess(true);
    } catch (error: any) {
      setErrorMsg(error.response?.data?.detail || "Terjadi kesalahan. Silakan coba lagi.");
    } finally {
      setIsLoading(false);
    }
  };

  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6 bg-background">
        <div className="bg-muted/30 p-8 rounded-2xl shadow-2xl max-w-md text-center border border-border">
          <div className="w-16 h-16 bg-success/20 text-success rounded-full flex items-center justify-center mx-auto mb-6">
            <Target className="w-8 h-8" />
          </div>
          <h2 className="text-2xl font-bold mb-4">Pengajuan Berhasil</h2>
          <p className="text-muted-foreground mb-8">
            Akun Anda berhasil dibuat dan berstatus <strong>Pending</strong>. 
            Mohon tunggu hingga Administrator menyetujui akun Anda sebelum bisa login.
          </p>
          <Link href="/login" className="bg-primary text-primary-foreground px-6 py-3 rounded-lg font-semibold hover:bg-primary/90 transition-all inline-block">
            Kembali ke Halaman Login
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-6 relative overflow-hidden bg-background">
      <motion.div className="w-full max-w-md" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <div className="flex justify-center mb-8">
          <Link href="/" className="flex items-center gap-2">
            <Target className="w-10 h-10 text-primary" />
            <span className="text-3xl font-bold tracking-tight">AI Stock<span className="text-primary">Indo</span></span>
          </Link>
        </div>

        <div className="bg-muted/30 backdrop-blur-xl border border-border/50 p-8 rounded-2xl shadow-2xl">
          <div className="mb-8 text-center">
            <h1 className="text-2xl font-semibold mb-2">Request Membership</h1>
            <p className="text-muted-foreground text-sm">Bergabung dan mulai analisis cerdas Anda</p>
          </div>

          {errorMsg && (
            <div className="mb-6 p-4 bg-danger/10 border border-danger/50 text-danger text-sm rounded-lg text-center">
              {errorMsg}
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-1">
              <label className="text-sm font-medium">Nama Lengkap</label>
              <div className="relative">
                <User className="absolute left-3 top-3 h-5 w-5 text-muted-foreground" />
                <input {...register("full_name")} className="w-full bg-background border border-border rounded-lg py-2.5 pl-10 pr-4 outline-none focus:border-primary focus:ring-1 focus:ring-primary" placeholder="John Doe" />
              </div>
              {errors.full_name && <p className="text-danger text-xs">{errors.full_name.message}</p>}
            </div>

            <div className="space-y-1">
              <label className="text-sm font-medium">Email</label>
              <div className="relative">
                <Mail className="absolute left-3 top-3 h-5 w-5 text-muted-foreground" />
                <input {...register("email")} className="w-full bg-background border border-border rounded-lg py-2.5 pl-10 pr-4 outline-none focus:border-primary focus:ring-1 focus:ring-primary" placeholder="nama@email.com" />
              </div>
              {errors.email && <p className="text-danger text-xs">{errors.email.message}</p>}
            </div>

            <div className="space-y-1">
              <label className="text-sm font-medium">Nomor HP</label>
              <div className="relative">
                <Phone className="absolute left-3 top-3 h-5 w-5 text-muted-foreground" />
                <input {...register("phone")} className="w-full bg-background border border-border rounded-lg py-2.5 pl-10 pr-4 outline-none focus:border-primary focus:ring-1 focus:ring-primary" placeholder="081234567890" />
              </div>
              {errors.phone && <p className="text-danger text-xs">{errors.phone.message}</p>}
            </div>

            <div className="space-y-1">
              <label className="text-sm font-medium">Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-3 h-5 w-5 text-muted-foreground" />
                <input type="password" {...register("password")} className="w-full bg-background border border-border rounded-lg py-2.5 pl-10 pr-4 outline-none focus:border-primary focus:ring-1 focus:ring-primary" placeholder="••••••••" />
              </div>
              {errors.password && <p className="text-danger text-xs">{errors.password.message}</p>}
            </div>

            <div className="space-y-1">
              <label className="text-sm font-medium">Konfirmasi Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-3 h-5 w-5 text-muted-foreground" />
                <input type="password" {...register("confirmPassword")} className="w-full bg-background border border-border rounded-lg py-2.5 pl-10 pr-4 outline-none focus:border-primary focus:ring-1 focus:ring-primary" placeholder="••••••••" />
              </div>
              {errors.confirmPassword && <p className="text-danger text-xs">{errors.confirmPassword.message}</p>}
            </div>

            <button type="submit" disabled={isLoading} className="w-full bg-primary text-primary-foreground py-3 rounded-lg font-semibold flex items-center justify-center gap-2 hover:bg-primary/90 mt-6">
              {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <>Ajukan Keanggotaan <ArrowRight className="w-5 h-5" /></>}
            </button>
          </form>

          <p className="text-center text-sm text-muted-foreground mt-6">
            Sudah punya akun? <Link href="/login" className="text-primary hover:underline font-medium">Login</Link>
          </p>
        </div>
      </motion.div>
    </div>
  );
}
