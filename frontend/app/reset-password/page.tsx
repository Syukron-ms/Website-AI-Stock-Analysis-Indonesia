"use client";

import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Target, Loader2, Lock, ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import api from "@/services/api";

const resetSchema = z.object({
  password: z.string().min(6, { message: "Password minimal 6 karakter" }),
  confirmPassword: z.string().min(6, { message: "Konfirmasi password minimal 6 karakter" }),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Password tidak cocok",
  path: ["confirmPassword"],
});

export default function ResetPasswordPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [token, setToken] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [isSuccess, setIsSuccess] = useState(false);

  useEffect(() => {
    const t = searchParams.get("token");
    if (t) setToken(t);
  }, [searchParams]);

  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(resetSchema),
  });

  const onSubmit = async (data: any) => {
    setIsLoading(true);
    setMessage("");
    try {
      await api.post("/auth/reset-password", { token, new_password: data.password });
      setIsSuccess(true);
      setMessage("Password berhasil direset. Silakan login dengan password baru.");
    } catch (error: any) {
      setMessage(error.response?.data?.detail || "Link reset tidak valid atau sudah kadaluarsa.");
    } finally {
      setIsLoading(false);
    }
  };

  if (!token) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6 bg-background">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">Token Tidak Valid</h1>
          <Link href="/login" className="text-primary hover:underline">Kembali ke Login</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-background">
      <div className="w-full max-w-md bg-muted/30 border border-border/50 p-8 rounded-2xl shadow-2xl">
        <div className="text-center mb-8">
          <Target className="w-12 h-12 text-primary mx-auto mb-4" />
          <h1 className="text-2xl font-bold">Buat Password Baru</h1>
        </div>

        {message && (
          <div className={`mb-6 p-4 rounded-lg text-center font-medium text-sm border ${isSuccess ? 'bg-success/10 border-success/50 text-success' : 'bg-danger/10 border-danger/50 text-danger'}`}>
            {message}
          </div>
        )}

        {!isSuccess && (
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-1">
              <label className="text-sm font-medium">Password Baru</label>
              <div className="relative">
                <Lock className="absolute left-3 top-3 h-5 w-5 text-muted-foreground" />
                <input type="password" {...register("password")} className="w-full bg-background border border-border rounded-lg py-2.5 pl-10 pr-4 outline-none focus:border-primary focus:ring-1 focus:ring-primary" placeholder="••••••••" />
              </div>
              {errors.password && <p className="text-danger text-xs">{errors.password.message as string}</p>}
            </div>

            <div className="space-y-1">
              <label className="text-sm font-medium">Konfirmasi Password Baru</label>
              <div className="relative">
                <Lock className="absolute left-3 top-3 h-5 w-5 text-muted-foreground" />
                <input type="password" {...register("confirmPassword")} className="w-full bg-background border border-border rounded-lg py-2.5 pl-10 pr-4 outline-none focus:border-primary focus:ring-1 focus:ring-primary" placeholder="••••••••" />
              </div>
              {errors.confirmPassword && <p className="text-danger text-xs">{errors.confirmPassword.message as string}</p>}
            </div>

            <button type="submit" disabled={isLoading} className="w-full bg-primary text-primary-foreground py-3 rounded-lg font-semibold flex items-center justify-center gap-2 hover:bg-primary/90 mt-6">
              {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : "Simpan Password Baru"}
            </button>
          </form>
        )}

        <div className="mt-8 text-center">
          <Link href="/login" className="text-sm text-muted-foreground hover:text-foreground flex items-center justify-center gap-2">
            <ArrowLeft className="w-4 h-4" /> Kembali ke Login
          </Link>
        </div>
      </div>
    </div>
  );
}
