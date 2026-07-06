"use client";

import { useState, useEffect } from "react";
import api from "@/services/api";
import { Loader2, Search, TrendingUp, TrendingDown, Clock, Activity } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { formatDistanceToNow } from "date-fns";
import { id } from "date-fns/locale";

export default function MarketPage() {
  const router = useRouter();
  const [stocks, setStocks] = useState<any[]>([]);
  const [summary, setSummary] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [page, setPage] = useState(0);
  const limit = 20;

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const [stocksRes, summaryRes] = await Promise.all([
        api.get(`/market/stocks?skip=${page * limit}&limit=${limit}&search=${searchTerm}`),
        api.get('/market/summary')
      ]);
      setStocks(stocksRes.data.items);
      setSummary(summaryRes.data);
    } catch (error) {
      console.error("Error fetching market data", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      fetchData();
    }, 500);
    return () => clearTimeout(delayDebounceFn);
  }, [searchTerm, page]);

  return (
    <div className="min-h-screen bg-background">
      <nav className="border-b border-border bg-muted/20 px-6 py-4 flex justify-between items-center sticky top-0 z-10 backdrop-blur-md">
        <div className="font-bold text-xl flex items-center gap-2">
          <Activity className="text-primary w-6 h-6" /> AI Stock<span className="text-primary">Indo</span>
        </div>
        <div className="flex gap-6 items-center text-sm">
          <Link href="/market" className="text-primary font-semibold">Market</Link>
          <Link href="/member/dashboard" className="text-muted-foreground hover:text-foreground">Dashboard</Link>
        </div>
      </nav>

      <main className="container mx-auto p-6 mt-4">
        {/* Market Summary */}
        {summary && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
            <div className="p-4 rounded-xl border border-border bg-muted/20 flex flex-col justify-center">
              <p className="text-xs text-muted-foreground uppercase font-semibold">Status Market</p>
              <h3 className={`text-xl font-bold capitalize ${summary.market_status === 'open' ? 'text-success' : 'text-muted-foreground'}`}>
                {summary.market_status}
              </h3>
            </div>
            <div className="p-4 rounded-xl border border-border bg-success/10 flex flex-col justify-center">
              <p className="text-xs text-success uppercase font-semibold">Gainers</p>
              <h3 className="text-xl font-bold text-success">{summary.total_gainer} Saham</h3>
            </div>
            <div className="p-4 rounded-xl border border-border bg-danger/10 flex flex-col justify-center">
              <p className="text-xs text-danger uppercase font-semibold">Losers</p>
              <h3 className="text-xl font-bold text-danger">{summary.total_loser} Saham</h3>
            </div>
            <div className="p-4 rounded-xl border border-border bg-muted/20 flex flex-col justify-center">
              <p className="text-xs text-muted-foreground uppercase font-semibold">Last Update</p>
              <h3 className="text-sm font-medium mt-1 flex items-center gap-2">
                <Clock className="w-4 h-4" /> 
                {summary.last_update ? formatDistanceToNow(new Date(summary.last_update), { addSuffix: true, locale: id }) : 'Belum ada data'}
              </h3>
            </div>
          </div>
        )}

        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold">Daftar Saham</h1>
          <div className="relative w-64">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
            <input 
              type="text" 
              placeholder="Cari kode atau nama saham..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-background border border-border rounded-lg py-2 pl-10 pr-4 text-sm outline-none focus:border-primary"
            />
          </div>
        </div>

        <div className="bg-muted/10 border border-border rounded-xl overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-muted-foreground uppercase bg-muted/30 border-b border-border">
                <tr>
                  <th className="px-6 py-4 font-medium">Kode</th>
                  <th className="px-6 py-4 font-medium">Nama Perusahaan</th>
                  <th className="px-6 py-4 font-medium text-right">Harga (Rp)</th>
                  <th className="px-6 py-4 font-medium text-right">Perubahan</th>
                  <th className="px-6 py-4 font-medium text-right">Persentase</th>
                  <th className="px-6 py-4 font-medium text-right">Volume</th>
                </tr>
              </thead>
              <tbody>
                {isLoading ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-12 text-center">
                      <Loader2 className="w-8 h-8 animate-spin mx-auto text-primary" />
                    </td>
                  </tr>
                ) : stocks.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-12 text-center text-muted-foreground">
                      Tidak ada data saham ditemukan.
                    </td>
                  </tr>
                ) : (
                  stocks.map((stock) => {
                    const isGainer = stock.price_change > 0;
                    const isLoser = stock.price_change < 0;
                    const ColorClass = isGainer ? "text-success" : isLoser ? "text-danger" : "";
                    
                    return (
                      <tr 
                        key={stock.id} 
                        onClick={() => router.push(`/stocks/${stock.symbol}`)}
                        className="border-b border-border hover:bg-muted/30 cursor-pointer transition-colors"
                      >
                        <td className="px-6 py-4 font-bold text-primary">{stock.symbol.replace('.JK', '')}</td>
                        <td className="px-6 py-4 text-muted-foreground truncate max-w-xs">{stock.company_name}</td>
                        <td className="px-6 py-4 text-right font-medium">
                          {stock.latest_price ? stock.latest_price.toLocaleString('id-ID') : '-'}
                        </td>
                        <td className={`px-6 py-4 text-right font-medium flex items-center justify-end gap-1 ${ColorClass}`}>
                          {isGainer && <TrendingUp className="w-4 h-4" />}
                          {isLoser && <TrendingDown className="w-4 h-4" />}
                          {stock.price_change ? (stock.price_change > 0 ? '+' : '') + stock.price_change.toLocaleString('id-ID') : '-'}
                        </td>
                        <td className={`px-6 py-4 text-right font-bold ${ColorClass}`}>
                          {stock.price_change_percent ? (stock.price_change_percent > 0 ? '+' : '') + stock.price_change_percent.toFixed(2) + '%' : '-'}
                        </td>
                        <td className="px-6 py-4 text-right text-muted-foreground">
                          {stock.volume ? (stock.volume / 1000000).toFixed(2) + 'M' : '-'}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
        
        {/* Pagination Controls */}
        <div className="flex justify-between items-center mt-6">
          <button 
            onClick={() => setPage(p => Math.max(0, p - 1))}
            disabled={page === 0 || isLoading}
            className="px-4 py-2 border border-border rounded-lg disabled:opacity-50 text-sm font-medium hover:bg-muted/30 transition-colors"
          >
            Sebelumnya
          </button>
          <span className="text-sm text-muted-foreground">Halaman {page + 1}</span>
          <button 
            onClick={() => setPage(p => p + 1)}
            disabled={stocks.length < limit || isLoading}
            className="px-4 py-2 border border-border rounded-lg disabled:opacity-50 text-sm font-medium hover:bg-muted/30 transition-colors"
          >
            Selanjutnya
          </button>
        </div>
      </main>
    </div>
  );
}
