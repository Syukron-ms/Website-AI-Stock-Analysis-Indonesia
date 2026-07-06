"use client";

import { useState, useEffect, use } from "react";
import api from "@/services/api";
import { 
  Loader2, 
  ArrowLeft, 
  TrendingUp, 
  TrendingDown, 
  Clock, 
  BarChart2, 
  Activity, 
  Compass, 
  Layers, 
  Gauge, 
  Volume2, 
  Maximize2 
} from "lucide-react";
import Link from "next/link";

export default function StockDetailPage({ params }: { params: Promise<{ symbol: string }> }) {
  const resolvedParams = use(params);
  const symbol = resolvedParams.symbol;
  const [stock, setStock] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"summary" | "technical">("summary");
  const [technicalData, setTechnicalData] = useState<any>(null);
  const [isLoadingTechnical, setIsLoadingTechnical] = useState(false);

  // Fetch basic stock detail
  useEffect(() => {
    const fetchDetail = async () => {
      try {
        const response = await api.get(`/market/stocks/${symbol}`);
        setStock(response.data);
      } catch (error) {
        console.error("Failed to fetch stock details", error);
      } finally {
        setIsLoading(false);
      }
    };
    
    fetchDetail();
  }, [symbol]);

  // Fetch technical indicators when tab switches
  useEffect(() => {
    if (activeTab === "technical" && !technicalData) {
      const fetchTechnical = async () => {
        try {
          setIsLoadingTechnical(true);
          const response = await api.get(`/market/stocks/${symbol}/technical`);
          setTechnicalData(response.data);
        } catch (error) {
          console.error("Failed to fetch technical indicators", error);
        } finally {
          setIsLoadingTechnical(false);
        }
      };
      
      fetchTechnical();
    }
  }, [activeTab, symbol, technicalData]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <Loader2 className="w-10 h-10 animate-spin text-emerald-500" />
      </div>
    );
  }

  if (!stock) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-white">
        <h1 className="text-2xl font-bold mb-4 text-slate-800">Data Saham Tidak Ditemukan</h1>
        <Link href="/member/dashboard" className="text-emerald-500 hover:underline flex items-center gap-2 font-bold">
          <ArrowLeft className="w-4 h-4" /> Kembali ke Dashboard
        </Link>
      </div>
    );
  }

  const { price_data } = stock;
  const isGainer = price_data && price_data.price_change > 0;
  const isLoser = price_data && price_data.price_change < 0;
  const ColorClass = isGainer ? "text-emerald-500" : isLoser ? "text-red-500" : "text-slate-400";
  const bgBadgeClass = isGainer ? "bg-emerald-50 text-emerald-600 border-emerald-100" : isLoser ? "bg-red-50 text-red-600 border-red-100" : "bg-slate-100 text-slate-500 border-slate-200";

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans pb-12">
      {/* Top Navigation bar */}
      <nav className="border-b border-slate-100 bg-white sticky top-0 z-50">
        <div className="container mx-auto px-6 h-16 flex items-center justify-between">
          <Link href="/member/dashboard" className="text-sm text-slate-500 hover:text-slate-900 flex items-center gap-2 font-semibold">
            <ArrowLeft className="w-4 h-4" /> Kembali ke Dashboard
          </Link>
          <div className="font-bold text-sm tracking-wide text-slate-400 uppercase">Analisis Saham</div>
        </div>
      </nav>

      <main className="container mx-auto px-6 mt-8">
        
        {/* Stock Headline Panel */}
        <div className="bg-white border border-slate-100 rounded-2xl p-6 md:p-8 mb-8 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div className="space-y-1">
            <div className="flex items-center gap-3">
              <h1 className="text-4xl font-extrabold tracking-tight text-slate-900">{stock.symbol.replace('.JK', '')}</h1>
              <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold border uppercase ${bgBadgeClass}`}>
                {price_data && price_data.price_change_percent > 0 ? 'Bullish' : 'Bearish'}
              </span>
            </div>
            <p className="text-base text-slate-400 font-medium">{stock.company_name}</p>
            <div className="flex gap-2 pt-2 text-xs font-bold text-slate-500">
              {stock.sector && <span className="bg-slate-50 border border-slate-100 px-2.5 py-1 rounded-lg">{stock.sector}</span>}
              {stock.industry && <span className="bg-slate-50 border border-slate-100 px-2.5 py-1 rounded-lg">{stock.industry}</span>}
            </div>
          </div>
          
          <div className="text-left md:text-right">
            <h2 className="text-4xl font-black text-slate-900">
              {price_data ? price_data.close.toLocaleString('id-ID') : '-'}
            </h2>
            <div className={`flex items-center md:justify-end gap-2 mt-2 font-bold text-lg ${ColorClass}`}>
              {isGainer && <TrendingUp className="w-5 h-5" />}
              {isLoser && <TrendingDown className="w-5 h-5" />}
              <span>
                {price_data && price_data.price_change > 0 ? '+' : ''}
                {price_data ? price_data.price_change.toLocaleString('id-ID') : '-'}
              </span>
              <span>
                ({price_data && price_data.price_change_percent > 0 ? '+' : ''}
                {price_data ? price_data.price_change_percent.toFixed(2) : '-'}%)
              </span>
            </div>
            {price_data && price_data.last_update && (
              <p className="text-xs text-slate-400 mt-2.5 flex items-center md:justify-end gap-1.5 font-semibold">
                <Clock className="w-3.5 h-3.5" /> Update {new Date(price_data.last_update).toLocaleTimeString("id-ID", {hour: '2-digit', minute:'2-digit'})} - {new Date(price_data.last_update).toLocaleDateString("id-ID")}
              </p>
            )}
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b border-slate-200 mb-8 font-semibold">
          <button
            onClick={() => setActiveTab("summary")}
            className={`py-3.5 px-6 border-b-2 text-sm transition-all ${
              activeTab === "summary" 
                ? "border-emerald-500 text-emerald-600 font-bold" 
                : "border-transparent text-slate-400 hover:text-slate-700"
            }`}
          >
            Ringkasan & Chart
          </button>
          <button
            onClick={() => setActiveTab("technical")}
            className={`py-3.5 px-6 border-b-2 text-sm transition-all ${
              activeTab === "technical" 
                ? "border-emerald-500 text-emerald-600 font-bold" 
                : "border-transparent text-slate-400 hover:text-slate-700"
            }`}
          >
            Technical Analysis
          </button>
        </div>

        {/* TAB CONTENT: Summary */}
        {activeTab === "summary" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Main Chart Placeholder (Light theme curve) */}
            <div className="lg:col-span-2 bg-white border border-slate-100 rounded-2xl p-6 h-[400px] flex flex-col items-center justify-center relative overflow-hidden shadow-sm">
              <div className="absolute inset-0 opacity-[0.03] bg-[linear-gradient(to_right,#10b981_1px,transparent_1px),linear-gradient(to_bottom,#10b981_1px,transparent_1px)] bg-[size:2rem_2rem] pointer-events-none" />
              <div className="w-[80%] h-[150px] relative mt-4">
                <svg className="w-full h-full" viewBox="0 0 400 100">
                  <path
                    d={isGainer ? "M 0 80 Q 100 70, 150 50 T 300 20 T 400 10" : "M 0 20 Q 100 30, 150 50 T 300 80 T 400 90"}
                    fill="none"
                    stroke={isGainer ? "#10B981" : "#EF4444"}
                    strokeWidth="3.5"
                    strokeLinecap="round"
                  />
                  <circle cx="400" cy={isGainer ? 10 : 90} r="4" fill={isGainer ? "#10B981" : "#EF4444"} />
                </svg>
              </div>
              <BarChart2 className="w-12 h-12 text-slate-300 mt-4 mb-2" />
              <h3 className="text-base font-bold text-slate-700">Grafik Pergerakan Historis</h3>
              <p className="text-xs text-slate-400 max-w-sm mt-1 text-center leading-relaxed">
                Grafik lilin (Candlestick) interaktif penuh akan diintegrasikan pada fase berikutnya.
              </p>
            </div>

            {/* Key Statistics */}
            <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm h-fit">
              <h3 className="text-lg font-bold text-slate-800 mb-5 border-b border-slate-50 pb-3">Statistik Hari Ini</h3>
              <div className="space-y-4 text-sm font-semibold">
                <div className="flex justify-between items-center pb-2.5 border-b border-slate-50">
                  <span className="text-slate-400 font-semibold">Open</span>
                  <span className="text-slate-800">{price_data ? price_data.open.toLocaleString('id-ID') : '-'}</span>
                </div>
                <div className="flex justify-between items-center pb-2.5 border-b border-slate-50">
                  <span className="text-slate-400 font-semibold">High</span>
                  <span className="text-emerald-500">{price_data ? price_data.high.toLocaleString('id-ID') : '-'}</span>
                </div>
                <div className="flex justify-between items-center pb-2.5 border-b border-slate-50">
                  <span className="text-slate-400 font-semibold">Low</span>
                  <span className="text-red-500">{price_data ? price_data.low.toLocaleString('id-ID') : '-'}</span>
                </div>
                <div className="flex justify-between items-center pb-2.5 border-b border-slate-50">
                  <span className="text-slate-400 font-semibold">Volume</span>
                  <span className="text-slate-800">{price_data ? (price_data.volume / 1000000).toFixed(2) + ' M' : '-'}</span>
                </div>
                <div className="flex justify-between items-center pb-2.5 border-b border-slate-50">
                  <span className="text-slate-400 font-semibold">Bursa</span>
                  <span className="text-slate-800">{stock.exchange || 'IDX'}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-400 font-semibold">Mata Uang</span>
                  <span className="text-slate-800">{stock.currency || 'IDR'}</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB CONTENT: Technical Analysis */}
        {activeTab === "technical" && (
          <div>
            {isLoadingTechnical ? (
              <div className="h-96 flex flex-col items-center justify-center bg-white border border-slate-100 rounded-2xl shadow-sm">
                <Loader2 className="w-10 h-10 animate-spin text-emerald-500 mb-3" />
                <h4 className="font-bold text-slate-700">Menghitung Indikator Teknikal...</h4>
                <p className="text-xs text-slate-400 mt-1">Mengirim data OHLCV ke AI Engine untuk analisis waktu nyata.</p>
              </div>
            ) : !technicalData ? (
              <div className="h-96 flex flex-col items-center justify-center bg-white border border-slate-100 rounded-2xl shadow-sm text-center p-6">
                <Activity className="w-12 h-12 text-slate-300 mb-3" />
                <h4 className="font-bold text-slate-700">Analisis Gagal Dimuat</h4>
                <p className="text-xs text-slate-400 mt-1 max-w-sm">Pastikan AI Engine telah diaktifkan dan terhubung ke backend server Anda.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                
                {/* 1. Moving Average Card */}
                <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm space-y-4">
                  <div className="flex items-center gap-2.5 border-b border-slate-50 pb-3">
                    <div className="w-8.5 h-8.5 rounded-lg bg-emerald-50 text-emerald-500 flex items-center justify-center">
                      <Layers className="w-5 h-5" />
                    </div>
                    <div className="text-left">
                      <h4 className="font-extrabold text-sm text-slate-800">Moving Averages</h4>
                      <p className="text-[10px] text-slate-400 font-bold uppercase">EMA & SMA</p>
                    </div>
                  </div>
                  
                  {/* Status Tag */}
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-slate-400 font-bold">Tren MA</span>
                    <span className={`px-2 py-0.5 rounded-md font-bold uppercase border ${
                      technicalData.indicators.ema.signal === "Bullish"
                        ? "bg-emerald-50 text-emerald-600 border-emerald-100"
                        : "bg-red-50 text-red-600 border-red-100"
                    }`}>
                      {technicalData.indicators.ema.signal}
                    </span>
                  </div>

                  <div className="space-y-2 text-xs font-semibold">
                    <div className="flex justify-between items-center py-1">
                      <span className="text-slate-500">EMA 20</span>
                      <span className="text-slate-800">{technicalData.indicators.ema.ema20?.toLocaleString("id-ID") || "-"}</span>
                    </div>
                    <div className="flex justify-between items-center py-1">
                      <span className="text-slate-500">EMA 50</span>
                      <span className="text-slate-800">{technicalData.indicators.ema.ema50?.toLocaleString("id-ID") || "-"}</span>
                    </div>
                    <div className="flex justify-between items-center py-1">
                      <span className="text-slate-500">EMA 200</span>
                      <span className="text-slate-800">{technicalData.indicators.ema.ema200?.toLocaleString("id-ID") || "-"}</span>
                    </div>
                    <div className="flex justify-between items-center py-1 border-t border-slate-50 pt-2">
                      <span className="text-slate-500">SMA 20</span>
                      <span className="text-slate-800">{technicalData.indicators.sma.sma20?.toLocaleString("id-ID") || "-"}</span>
                    </div>
                    <div className="flex justify-between items-center py-1">
                      <span className="text-slate-500">SMA 50</span>
                      <span className="text-slate-800">{technicalData.indicators.sma.sma50?.toLocaleString("id-ID") || "-"}</span>
                    </div>
                    <div className="flex justify-between items-center py-1">
                      <span className="text-slate-500">SMA 200</span>
                      <span className="text-slate-800">{technicalData.indicators.sma.sma200?.toLocaleString("id-ID") || "-"}</span>
                    </div>
                  </div>
                </div>

                {/* 2. Momentum Card */}
                <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm space-y-4">
                  <div className="flex items-center gap-2.5 border-b border-slate-50 pb-3">
                    <div className="w-8.5 h-8.5 rounded-lg bg-emerald-50 text-emerald-500 flex items-center justify-center">
                      <Gauge className="w-5 h-5" />
                    </div>
                    <div className="text-left">
                      <h4 className="font-extrabold text-sm text-slate-800">Momentum</h4>
                      <p className="text-[10px] text-slate-400 font-bold uppercase">RSI & MACD & Stochastic</p>
                    </div>
                  </div>

                  {/* RSI details */}
                  <div className="space-y-1.5">
                    <div className="flex justify-between items-center text-xs font-semibold">
                      <span className="text-slate-500">RSI (14)</span>
                      <span className="font-bold text-slate-800">
                        {technicalData.indicators.rsi.value?.toFixed(1) || "-"} 
                        <span className="text-[10px] text-slate-400 font-bold ml-1 uppercase">({technicalData.indicators.rsi.status})</span>
                      </span>
                    </div>
                    {/* RSI Progress Bar */}
                    <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden relative">
                      {/* Oversold limit (30) */}
                      <div className="absolute left-[30%] top-0 bottom-0 w-0.5 bg-slate-300" />
                      {/* Overbought limit (70) */}
                      <div className="absolute left-[70%] top-0 bottom-0 w-0.5 bg-slate-300" />
                      {/* Current value bar */}
                      <div 
                        className={`h-full rounded-full transition-all ${
                          technicalData.indicators.rsi.status === "Oversold" 
                            ? "bg-emerald-500" 
                            : technicalData.indicators.rsi.status === "Overbought" 
                              ? "bg-red-500" 
                              : "bg-emerald-400"
                        }`}
                        style={{ width: `${technicalData.indicators.rsi.value || 50}%` }}
                      />
                    </div>
                  </div>

                  {/* Stochastic Oscillators */}
                  <div className="space-y-1.5 border-t border-slate-50 pt-3">
                    <div className="flex justify-between items-center text-xs font-semibold">
                      <span className="text-slate-500">Stochastic %K / %D</span>
                      <span className="font-bold text-slate-800">
                        {technicalData.indicators.stochastic.k?.toFixed(1)} / {technicalData.indicators.stochastic.d?.toFixed(1)}
                      </span>
                    </div>
                  </div>

                  {/* MACD details */}
                  <div className="space-y-1.5 border-t border-slate-50 pt-3">
                    <div className="flex justify-between items-center text-xs font-semibold">
                      <span className="text-slate-500">MACD Histogram</span>
                      <span className={`font-bold ${
                        technicalData.indicators.macd.histogram >= 0 ? "text-emerald-500" : "text-red-500"
                      }`}>
                        {technicalData.indicators.macd.histogram?.toFixed(2) || "-"}
                      </span>
                    </div>
                    <div className="flex justify-between items-center text-[10px]">
                      <span className="text-slate-400 font-bold">MACD Sinyal</span>
                      <span className="text-slate-600 font-semibold">{technicalData.indicators.macd.status}</span>
                    </div>
                  </div>
                </div>

                {/* 3. Volatility Card */}
                <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm space-y-4">
                  <div className="flex items-center gap-2.5 border-b border-slate-50 pb-3">
                    <div className="w-8.5 h-8.5 rounded-lg bg-emerald-50 text-emerald-500 flex items-center justify-center">
                      <Maximize2 className="w-5 h-5" />
                    </div>
                    <div className="text-left">
                      <h4 className="font-extrabold text-sm text-slate-800">Volatility</h4>
                      <p className="text-[10px] text-slate-400 font-bold uppercase">Bollinger Bands & ATR</p>
                    </div>
                  </div>

                  {/* Bollinger Bands */}
                  <div className="space-y-2 text-xs font-semibold">
                    <div className="flex justify-between items-center text-xs">
                      <span className="text-slate-400 font-bold">Status Pita BB</span>
                      <span className="text-slate-800 font-bold uppercase">{technicalData.indicators.bollinger.status}</span>
                    </div>
                    <div className="flex justify-between items-center py-0.5">
                      <span className="text-slate-500">BB Upper</span>
                      <span className="text-slate-800">{technicalData.indicators.bollinger.upper?.toLocaleString("id-ID") || "-"}</span>
                    </div>
                    <div className="flex justify-between items-center py-0.5">
                      <span className="text-slate-500">BB Middle</span>
                      <span className="text-slate-800">{technicalData.indicators.bollinger.middle?.toLocaleString("id-ID") || "-"}</span>
                    </div>
                    <div className="flex justify-between items-center py-0.5">
                      <span className="text-slate-500">BB Lower</span>
                      <span className="text-slate-800">{technicalData.indicators.bollinger.lower?.toLocaleString("id-ID") || "-"}</span>
                    </div>
                    <div className="flex justify-between items-center py-0.5 border-t border-slate-50 pt-2">
                      <span className="text-slate-500">ATR (14)</span>
                      <span className="text-slate-800">{technicalData.indicators.atr.value?.toLocaleString("id-ID") || "-"}</span>
                    </div>
                  </div>
                </div>

                {/* 4. Volume Card */}
                <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm space-y-4">
                  <div className="flex items-center gap-2.5 border-b border-slate-50 pb-3">
                    <div className="w-8.5 h-8.5 rounded-lg bg-emerald-50 text-emerald-500 flex items-center justify-center">
                      <Volume2 className="w-5 h-5" />
                    </div>
                    <div className="text-left">
                      <h4 className="font-extrabold text-sm text-slate-800">Volume</h4>
                      <p className="text-[10px] text-slate-400 font-bold uppercase">VWAP & OBV & Spike</p>
                    </div>
                  </div>

                  <div className="space-y-2 text-xs font-semibold">
                    <div className="flex justify-between items-center">
                      <span className="text-slate-400 font-bold">Volume Spike</span>
                      <span className={`px-2 py-0.5 rounded-md font-bold uppercase border ${
                        technicalData.indicators.volume_analysis.volume_spike
                          ? "bg-red-50 text-red-600 border-red-100"
                          : "bg-slate-50 text-slate-500 border-slate-100"
                      }`}>
                        {technicalData.indicators.volume_analysis.volume_spike ? "Lonjakan" : "Normal"}
                      </span>
                    </div>
                    <div className="flex justify-between items-center py-0.5">
                      <span className="text-slate-500">VWAP</span>
                      <span className="text-slate-800">{technicalData.indicators.vwap.value?.toLocaleString("id-ID") || "-"}</span>
                    </div>
                    <div className="flex justify-between items-center py-0.5">
                      <span className="text-slate-500">OBV</span>
                      <span className="text-slate-800">{technicalData.indicators.obv.value?.toLocaleString("id-ID") || "-"}</span>
                    </div>
                    <div className="flex justify-between items-center py-0.5">
                      <span className="text-slate-500">Vol Relative</span>
                      <span className="text-slate-800">{technicalData.indicators.volume_analysis.relative_volume?.toFixed(2)}x</span>
                    </div>
                    <div className="flex justify-between items-center py-0.5">
                      <span className="text-slate-500">Tren Volume</span>
                      <span className="text-slate-800">{technicalData.indicators.volume_analysis.volume_trend}</span>
                    </div>
                  </div>
                </div>

                {/* 5. Support & Resistance Card */}
                <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm space-y-4">
                  <div className="flex items-center gap-2.5 border-b border-slate-50 pb-3">
                    <div className="w-8.5 h-8.5 rounded-lg bg-emerald-50 text-emerald-500 flex items-center justify-center">
                      <Compass className="w-5 h-5" />
                    </div>
                    <div className="text-left">
                      <h4 className="font-extrabold text-sm text-slate-800">Support / Resistance</h4>
                      <p className="text-[10px] text-slate-400 font-bold uppercase">Pivot Levels</p>
                    </div>
                  </div>

                  {/* Pivot Ranges */}
                  <div className="space-y-2 text-xs font-semibold">
                    <div className="flex justify-between items-center py-0.5">
                      <span className="text-red-500">Resistance 2</span>
                      <span className="text-slate-800">{technicalData.indicators.support_resistance.r2?.toLocaleString("id-ID") || "-"}</span>
                    </div>
                    <div className="flex justify-between items-center py-0.5">
                      <span className="text-red-400">Resistance 1</span>
                      <span className="text-slate-800">{technicalData.indicators.support_resistance.r1?.toLocaleString("id-ID") || "-"}</span>
                    </div>
                    <div className="flex justify-between items-center py-0.5 border-t border-slate-50 pt-2">
                      <span className="text-emerald-400">Support 1</span>
                      <span className="text-slate-800">{technicalData.indicators.support_resistance.s1?.toLocaleString("id-ID") || "-"}</span>
                    </div>
                    <div className="flex justify-between items-center py-0.5">
                      <span className="text-emerald-500">Support 2</span>
                      <span className="text-slate-800">{technicalData.indicators.support_resistance.s2?.toLocaleString("id-ID") || "-"}</span>
                    </div>
                  </div>
                </div>

                {/* 6. Trend & Strength Card */}
                <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm space-y-4">
                  <div className="flex items-center gap-2.5 border-b border-slate-50 pb-3">
                    <div className="w-8.5 h-8.5 rounded-lg bg-emerald-50 text-emerald-500 flex items-center justify-center">
                      <Activity className="w-5 h-5" />
                    </div>
                    <div className="text-left">
                      <h4 className="font-extrabold text-sm text-slate-800">Trend & Strength</h4>
                      <p className="text-[10px] text-slate-400 font-bold uppercase">Direction & ADX</p>
                    </div>
                  </div>

                  <div className="space-y-3 text-xs font-semibold">
                    <div className="flex justify-between items-center py-0.5">
                      <span className="text-slate-400 font-bold">Tren Pasar</span>
                      <span className={`px-2 py-0.5 rounded-md font-bold uppercase border ${
                        technicalData.indicators.trend_analysis.trend === "Bullish"
                          ? "bg-emerald-50 text-emerald-600 border-emerald-100"
                          : technicalData.indicators.trend_analysis.trend.includes("Bearish")
                            ? "bg-red-50 text-red-600 border-red-100"
                            : "bg-slate-50 text-slate-500 border-slate-100"
                      }`}>
                        {technicalData.indicators.trend_analysis.trend}
                      </span>
                    </div>
                    <div className="flex justify-between items-center py-0.5">
                      <span className="text-slate-500">Nilai ADX</span>
                      <span className="text-slate-800">{technicalData.indicators.trend_analysis.trend_strength?.toFixed(1) || "-"}</span>
                    </div>
                    <div className="flex justify-between items-center py-0.5">
                      <span className="text-slate-500">Status Kekuatan</span>
                      <span className="text-slate-800">{technicalData.indicators.trend_analysis.status}</span>
                    </div>
                    <div className="flex justify-between items-center py-0.5 border-t border-slate-50 pt-2">
                      <span className="text-slate-500">Ichimoku Tenkan</span>
                      <span className="text-slate-800">{technicalData.indicators.ichimoku.tenkan?.toLocaleString("id-ID") || "-"}</span>
                    </div>
                    <div className="flex justify-between items-center py-0.5">
                      <span className="text-slate-500">Ichimoku Cloud</span>
                      <span className="text-slate-800">{technicalData.indicators.ichimoku.status}</span>
                    </div>
                  </div>
                </div>

              </div>
            )}
          </div>
        )}

      </main>
    </div>
  );
}
