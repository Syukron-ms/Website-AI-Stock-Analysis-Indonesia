"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Target, Loader2, Mail, ArrowLeft } from "lucide-react";
import Link from "next/link";
import api from "@/services/api";

const forgotSchema = z.object({
  email: z.string().email({ message: "Email tidak valid" }),
});

export default function ForgotPasswordPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState("");

  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(forgotSchema),
  });

  const onSubmit = async (data: any) => {
    setIsLoading(true);
    setMessage("");
    try {
      await api.post("/auth/forgot-password", { email: data.email });
      setMessage("Jika email terdaftar, link reset password akan dikirim ke email Anda.");
    } catch (error) {
      setMessage("Jika email terdaftar, link reset password akan dikirim ke email Anda.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-background">
      <div className="w-full max-w-md bg-muted/30 border border-border/50 p-8 rounded-2xl shadow-2xl">
        <div className="text-center mb-8">
          <Target className="w-12 h-12 text-primary mx-auto mb-4" />
          <h1 className="text-2xl font-bold">Lupa Password?</h1>
          <p className="text-muted-foreground text-sm mt-2">
            Masukkan email Anda untuk menerima link reset password.
          </p>
        </div>

        {message && (
          <div className="mb-6 p-4 bg-primary/10 border border-primary/50 text-primary text-sm rounded-lg text-center font-medium">
            {message}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-1">
            <label className="text-sm font-medium">Email Terdaftar</label>
            <div className="relative">
              <Mail className="absolute left-3 top-3 h-5 w-5 text-muted-foreground" />
              <input {...register("email")} className="w-full bg-background border border-border rounded-lg py-2.5 pl-10 pr-4 outline-none focus:border-primary focus:ring-1 focus:ring-primary" placeholder="nama@email.com" />
            </div>
            {errors.email && <p className="text-danger text-xs">{errors.email.message as string}</p>}
          </div>

          <button type="submit" disabled={isLoading} className="w-full bg-primary text-primary-foreground py-3 rounded-lg font-semibold flex items-center justify-center gap-2 hover:bg-primary/90 mt-6">
            {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : "Kirim Link Reset"}
          </button>
        </form>

        <div className="mt-8 text-center">
          <Link href="/login" className="text-sm text-muted-foreground hover:text-foreground flex items-center justify-center gap-2">
            <ArrowLeft className="w-4 h-4" /> Kembali ke Login
          </Link>
        </div>
      </div>
    </div>
  );
}
