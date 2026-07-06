"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import api from "@/services/api";
import { 
  User, 
  ShieldCheck, 
  Clock, 
  Search, 
  TrendingUp, 
  TrendingDown, 
  ChevronRight, 
  Target, 
  LogOut, 
  Loader2, 
  Sparkles,
  BarChart3
} from "lucide-react";
import Link from "next/link";

export default function MemberDashboard() {
  const { user, logout } = useAuth();
  const [stocks, setStocks] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [isLoadingStocks, setIsLoadingStocks] = useState(true);
  const [marketSummary, setMarketSummary] = useState<any>(null);

  // Fetch stocks list and market summary
  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setIsLoadingStocks(true);
        // Get stocks
        const stocksRes = await api.get(`/market/stocks?limit=8&search=${searchQuery}`);
        setStocks(stocksRes.data.items || []);
        
        // Get summary
        const summaryRes = await api.get("/market/summary");
        setMarketSummary(summaryRes.data);
      } catch (error) {
        console.error("Failed to fetch dashboard data", error);
      } finally {
        setIsLoadingStocks(false);
      }
    };

    // Debounce search query
    const delayDebounce = setTimeout(() => {
      fetchDashboardData();
    }, 300);

    return () => clearTimeout(delayDebounce);
  }, [searchQuery]);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans">
      {/* Navbar */}
      <nav className="border-b border-slate-100 bg-white sticky top-0 z-50">
        <div className="container mx-auto px-6 h-16 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-lg bg-emerald-500 flex items-center justify-center shadow-sm shadow-emerald-500/10">
              <Target className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold tracking-tight text-slate-900">
              Stock<span className="text-emerald-500">verse</span>
            </span>
          </div>
          <div className="flex gap-6 items-center text-sm font-semibold">
            <Link href="/member/dashboard" className="text-emerald-600">Dashboard</Link>
            <Link href="/member/profile" className="text-slate-500 hover:text-slate-900 transition-all">Profil</Link>
            <button 
              onClick={logout} 
              className="text-red-500 hover:bg-red-50 px-4 py-2 rounded-lg transition-all flex items-center gap-1.5 border border-transparent hover:border-red-100"
            >
              <LogOut className="w-4 h-4" /> Keluar
            </button>
          </div>
        </div>
      </nav>

      {/* Hero Welcome Panel */}
      <div className="bg-white border-b border-slate-100">
        <div className="container mx-auto px-6 py-8">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-100 text-emerald-600 text-xs font-bold uppercase tracking-wider mb-3">
                <Sparkles className="w-3.5 h-3.5" /> Member Area
              </div>
              <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">
                Selamat Datang, {user?.full_name || "Member"}
              </h1>
              <p className="text-slate-500 text-sm mt-1">
                Jelajahi analisis teknikal saham IDX secara real-time dan terotomatisasi.
              </p>
            </div>
            {/* Quick Stat Cards */}
            <div className="flex items-center gap-3">
              <div className="bg-slate-50 border border-slate-100 rounded-xl px-4 py-3 text-left">
                <div className="text-xs text-slate-400 font-semibold uppercase">Status Keanggotaan</div>
                <div className="text-sm font-bold text-slate-800 flex items-center gap-1.5 mt-0.5">
                  <ShieldCheck className="w-4.5 h-4.5 text-emerald-500" />
                  <span className="capitalize">{user?.status || "Active"}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Grid Content */}
      <main className="container mx-auto px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Left Columns: Stock Screener & Search */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
                <div>
                  <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                    <BarChart3 className="w-5 h-5 text-emerald-500" /> Screener Saham Cerdas
                  </h3>
                  <p className="text-xs text-slate-400">Pilih saham untuk melihat grafik teknikal lengkap dan sinyal tren.</p>
                </div>
                
                {/* Search Bar */}
                <div className="relative w-full sm:w-64">
                  <Search className="absolute left-3 top-2.5 h-4.5 w-4.5 text-slate-400" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Cari simbol saham (e.g. BBCA)..."
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 pl-10 pr-4 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100 transition-all placeholder:text-slate-400"
                  />
                </div>
              </div>

              {/* Stocks Table */}
              {isLoadingStocks ? (
                <div className="h-64 flex flex-col items-center justify-center">
                  <Loader2 className="w-8 h-8 animate-spin text-emerald-500" />
                  <span className="text-xs text-slate-400 mt-2">Memuat daftar saham...</span>
                </div>
              ) : stocks.length === 0 ? (
                <div className="h-64 flex flex-col items-center justify-center border border-dashed border-slate-200 rounded-xl">
                  <Search className="w-10 h-10 text-slate-300 mb-2" />
                  <span className="text-sm font-semibold text-slate-500">Tidak ada saham yang ditemukan</span>
                  <span className="text-xs text-slate-400">Coba gunakan kata kunci pencarian yang lain</span>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-100 text-xs text-slate-400 font-bold uppercase">
                        <th className="pb-3">Simbol</th>
                        <th className="pb-3">Nama Perusahaan</th>
                        <th className="pb-3 text-right">Harga (Rp)</th>
                        <th className="pb-3 text-right">Perubahan</th>
                        <th className="pb-3 text-right">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50 text-sm">
                      {stocks.map((stock) => {
                        const isGainer = stock.price_change && stock.price_change > 0;
                        const isLoser = stock.price_change && stock.price_change < 0;
                        
                        return (
                          <tr key={stock.id} className="hover:bg-slate-50/50 transition-all group">
                            <td className="py-4 font-bold text-slate-800">
                              {stock.symbol.replace(".JK", "")}
                            </td>
                            <td className="py-4 text-slate-500 max-w-[200px] truncate">
                              {stock.company_name || "-"}
                            </td>
                            <td className="py-4 font-semibold text-right text-slate-800">
                              {stock.latest_price ? stock.latest_price.toLocaleString("id-ID") : "-"}
                            </td>
                            <td className={`py-4 text-right font-bold ${
                              isGainer ? "text-emerald-500" : isLoser ? "text-red-500" : "text-slate-400"
                            }`}>
                              <span className="flex items-center justify-end gap-1">
                                {isGainer ? <TrendingUp className="w-3.5 h-3.5" /> : isLoser ? <TrendingDown className="w-3.5 h-3.5" /> : null}
                                {stock.price_change_percent != null ? stock.price_change_percent.toFixed(2) + "%" : "-"}
                              </span>
                            </td>
                            <td className="py-4 text-right">
                              <Link 
                                href={`/stocks/${stock.symbol}`}
                                className="inline-flex items-center gap-1 text-xs font-bold text-emerald-600 bg-emerald-50 hover:bg-emerald-100 px-3 py-1.5 rounded-lg transition-all"
                              >
                                Analisis <ChevronRight className="w-3 h-3" />
                              </Link>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>

          {/* Right Column: Account Status & Market Info */}
          <div className="space-y-6">
            
            {/* Market Info Summary */}
            <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm">
              <h3 className="text-base font-bold text-slate-900 mb-4 flex items-center gap-2">
                <Clock className="w-4.5 h-4.5 text-emerald-500" /> Ringkasan Pasar Saham
              </h3>
              {marketSummary ? (
                <div className="space-y-4">
                  <div className="flex justify-between items-center py-2 border-b border-slate-50">
                    <span className="text-xs text-slate-400 font-semibold uppercase">Status Pasar</span>
                    <span className={`text-xs font-bold px-2 py-0.5 rounded-md ${
                      marketSummary.market_status === "open" ? "bg-emerald-50 text-emerald-600" : "bg-slate-100 text-slate-500"
                    } capitalize`}>
                      {marketSummary.market_status || "Closed"}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-4 py-2">
                    <div className="bg-slate-50 border border-slate-100/50 p-3 rounded-xl">
                      <div className="text-[10px] text-slate-400 font-bold uppercase">Gainer Teratas</div>
                      <div className="text-base font-extrabold text-emerald-500 mt-1 flex items-center gap-1">
                        <TrendingUp className="w-4 h-4" /> {marketSummary.total_gainer || 0}
                      </div>
                    </div>
                    <div className="bg-slate-50 border border-slate-100/50 p-3 rounded-xl">
                      <div className="text-[10px] text-slate-400 font-bold uppercase">Loser Teratas</div>
                      <div className="text-base font-extrabold text-red-500 mt-1 flex items-center gap-1">
                        <TrendingDown className="w-4 h-4" /> {marketSummary.total_loser || 0}
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="h-24 flex items-center justify-center">
                  <span className="text-xs text-slate-400">Data pasar tidak tersedia</span>
                </div>
              )}
            </div>

            {/* Quick Profile Widget */}
            <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm">
              <h3 className="text-base font-bold text-slate-900 mb-4 flex items-center gap-2">
                <User className="w-4.5 h-4.5 text-emerald-500" /> Profil Pengguna
              </h3>
              <div className="space-y-4 text-sm">
                <div className="flex flex-col py-2 border-b border-slate-50">
                  <span className="text-xs text-slate-400 font-semibold uppercase">Nama Lengkap</span>
                  <span className="font-semibold text-slate-800 mt-0.5">{user?.full_name || "Nama tidak tersedia"}</span>
                </div>
                <div className="flex flex-col py-2">
                  <span className="text-xs text-slate-400 font-semibold uppercase">Email Aktif</span>
                  <span className="font-semibold text-slate-800 mt-0.5 truncate">{user?.email || "Email tidak tersedia"}</span>
                </div>
              </div>
            </div>

          </div>

        </div>
      </main>
    </div>
  );
}
