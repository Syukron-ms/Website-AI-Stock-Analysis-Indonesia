"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { ArrowRight, BarChart2, Shield, Zap, Target } from "lucide-react";

export default function LandingPage() {
  const fadeIn = {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.5 }
  };

  return (
    <div className="min-h-screen flex flex-col relative overflow-hidden">
      {/* Background gradients */}
      <div className="absolute top-0 left-0 right-0 h-[500px] bg-gradient-to-b from-primary/10 to-transparent pointer-events-none -z-10" />
      <div className="absolute top-[-20%] right-[-10%] w-[50%] h-[50%] rounded-full bg-primary/5 blur-[120px] pointer-events-none -z-10" />

      {/* Navbar */}
      <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/80 backdrop-blur-md">
        <div className="container mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
              <Target className="w-5 h-5 text-[#0B1220]" />
            </div>
            <span className="text-xl font-bold tracking-tight">Stock<span className="text-primary">verse</span></span>
          </div>
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-muted-foreground">
            <Link href="#features" className="hover:text-foreground transition-colors">Features</Link>
            <Link href="#pricing" className="hover:text-foreground transition-colors">Pricing</Link>
            <Link href="#faq" className="hover:text-foreground transition-colors">FAQ</Link>
            <Link href="#contact" className="hover:text-foreground transition-colors">Contact</Link>
          </nav>
          <div className="flex items-center gap-4">
            <Link href="/login" className="text-sm font-medium hover:text-primary transition-colors">
              Login
            </Link>
            <Link href="/register" className="text-sm font-medium bg-primary text-primary-foreground px-4 py-2 rounded-lg hover:bg-primary/90 transition-colors font-semibold">
              Join Membership
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero Section */}
        <section className="container mx-auto px-6 pt-32 pb-24 text-center">
          <motion.h1 
            className="text-5xl md:text-7xl font-extrabold tracking-tight mb-8"
            initial="initial"
            animate="animate"
            variants={fadeIn}
          >
            Screener Saham <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary via-emerald-400 to-white">Berbasis AI</span> <br className="hidden md:block"/> untuk Pasar Indonesia
          </motion.h1>
          <motion.p 
            className="text-xl text-muted-foreground max-w-2xl mx-auto mb-12"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2, duration: 0.8 }}
          >
            Dapatkan rekomendasi cerdas dan analisis teknikal otomatis untuk memaksimalkan profit Anda di IHSG (Bursa Efek Indonesia).
          </motion.p>
          <motion.div 
            className="flex flex-col sm:flex-row items-center justify-center gap-4"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.5 }}
          >
            <Link href="/register" className="flex items-center gap-2 bg-primary text-primary-foreground px-8 py-4 rounded-full font-semibold hover:bg-primary/90 transition-all hover:scale-105">
              Mulai Sekarang <ArrowRight className="w-5 h-5" />
            </Link>
            <Link href="#features" className="flex items-center gap-2 bg-muted text-foreground px-8 py-4 rounded-full font-semibold hover:bg-muted/80 transition-all">
              Pelajari Lebih Lanjut
            </Link>
          </motion.div>
        </section>

        {/* Features Section */}
        <section id="features" className="py-24 bg-muted/30">
          <div className="container mx-auto px-6">
            <div className="text-center mb-16">
              <h2 className="text-3xl font-bold mb-4">Fitur Premium</h2>
              <p className="text-muted-foreground">Teknologi mutakhir untuk keputusan investasi yang lebih baik.</p>
            </div>
            <div className="grid md:grid-cols-3 gap-8">
              {[
                { icon: BarChart2, title: "Technical Analysis", desc: "Perhitungan indikator otomatis seperti EMA, RSI, MACD secara real-time." },
                { icon: Zap, title: "AI Recommendation", desc: "Machine learning untuk mendeteksi momentum dan tren pasar secara akurat." },
                { icon: Shield, title: "Data Aman", desc: "Infrastruktur cloud yang aman dan reliabel dengan tingkat ketersediaan 99.9%." }
              ].map((feature, idx) => (
                <motion.div 
                  key={idx}
                  className="bg-background border border-border p-8 rounded-2xl hover:border-primary/50 transition-colors group"
                  initial="initial"
                  whileInView="animate"
                  viewport={{ once: true }}
                  variants={{
                    initial: { opacity: 0, y: 20 },
                    animate: { opacity: 1, y: 0, transition: { delay: idx * 0.2 } }
                  }}
                >
                  <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mb-6 group-hover:bg-primary/20 transition-colors">
                    <feature.icon className="w-6 h-6 text-primary" />
                  </div>
                  <h3 className="text-xl font-semibold mb-3">{feature.title}</h3>
                  <p className="text-muted-foreground leading-relaxed">{feature.desc}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-border bg-background/50 py-12 mt-auto">
        <div className="container mx-auto px-6 text-center text-muted-foreground">
          <p>© {new Date().getFullYear()} AI Stock Analysis Indonesia. Hak cipta dilindungi.</p>
        </div>
      </footer>
    </div>
  );
}
