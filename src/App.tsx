/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  AreaChart, 
  Area 
} from 'recharts';
import { 
  TrendingUp, 
  TrendingDown, 
  Activity, 
  Info, 
  BrainCircuit, 
  Calendar, 
  DollarSign,
  ChevronRight,
  AlertTriangle,
  Loader2
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { GOLD_HISTORICAL_DATA, GoldDataPoint } from './constants';
import { getGoldPrediction } from './services/geminiService';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export default function App() {
  const [prediction, setPrediction] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<'historical' | 'prediction'>('historical');

  const stats = useMemo(() => {
    if (GOLD_HISTORICAL_DATA.length === 0) return { current: 0, start: 0, totalReturn: "0", cagr: "0", high: 0, low: 0 };
    const start = GOLD_HISTORICAL_DATA[0].price;
    const end = GOLD_HISTORICAL_DATA[GOLD_HISTORICAL_DATA.length - 1].price;
    const totalReturn = ((end - start) / start) * 100;
    const years = GOLD_HISTORICAL_DATA.length / 12;
    const cagr = (Math.pow(end / start, 1 / years) - 1) * 100;
    
    return {
      current: end,
      start,
      totalReturn: totalReturn.toFixed(2),
      cagr: cagr.toFixed(2),
      high: Math.max(...GOLD_HISTORICAL_DATA.map(d => d.price)),
      low: Math.min(...GOLD_HISTORICAL_DATA.map(d => d.price)),
    };
  }, []);

  const handlePredict = async () => {
    setLoading(true);
    try {
      const result = await getGoldPrediction(GOLD_HISTORICAL_DATA, stats.current);
      setPrediction(result);
      setActiveTab('prediction');
    } catch (error) {
      console.error("Prediction failed", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#E4E3E0] text-[#141414] font-sans selection:bg-[#141414] selection:text-[#E4E3E0]">
      {/* Header */}
      <header className="border-b border-[#141414] px-6 py-4 flex justify-between items-center">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-[#141414] rounded-sm flex items-center justify-center">
            <Activity className="text-[#E4E3E0] w-5 h-5" />
          </div>
          <h1 className="font-serif italic text-xl tracking-tight">GoldPulse <span className="text-xs font-sans not-italic opacity-50 ml-2">v1.1.0</span></h1>
        </div>
        <div className="flex items-center gap-6 text-xs font-mono uppercase tracking-widest opacity-60">
          <span>Market Status: Open</span>
          <span>Last Sync: {new Date().toLocaleTimeString()}</span>
        </div>
      </header>

      <main className="p-6 max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: Stats & Controls */}
        <div className="lg:col-span-4 space-y-6">
          <section className="bg-white border border-[#141414] p-6 shadow-[4px_4px_0px_0px_rgba(20,20,20,1)]">
            <div className="flex items-center gap-2 mb-4 opacity-50 uppercase font-mono text-[10px] tracking-widest">
              <Info className="w-3 h-3" />
              Asset Overview
            </div>
            <div className="space-y-4">
              <div>
                <label className="text-[10px] uppercase font-mono opacity-50">Current Market Price</label>
                <div className="text-4xl font-serif italic">${stats.current.toLocaleString()}</div>
              </div>
              <div className="grid grid-cols-2 gap-4 pt-4 border-t border-[#141414]/10">
                <div>
                  <label className="text-[10px] uppercase font-mono opacity-50">50Y Return</label>
                  <div className="text-lg font-mono text-emerald-600">+{stats.totalReturn}%</div>
                </div>
                <div>
                  <label className="text-[10px] uppercase font-mono opacity-50">CAGR</label>
                  <div className="text-lg font-mono">{stats.cagr}%</div>
                </div>
              </div>
            </div>
          </section>

          <section className="bg-white border border-[#141414] p-6 shadow-[4px_4px_0px_0px_rgba(20,20,20,1)]">
            <div className="flex items-center gap-2 mb-4 opacity-50 uppercase font-mono text-[10px] tracking-widest">
              <BrainCircuit className="w-3 h-3" />
              Predictive Engine
            </div>
            <p className="text-sm mb-6 leading-relaxed">
              Our model utilizes 50 years of monthly historical price cycles combined with Gemini's macroeconomic analysis to forecast future gold performance.
            </p>
            <button 
              onClick={handlePredict}
              disabled={loading}
              className="w-full bg-[#141414] text-[#E4E3E0] py-3 font-mono text-xs uppercase tracking-widest hover:bg-[#2a2a2a] transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Run Predictive Model"}
            </button>
          </section>

          {prediction && (
            <motion.section 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-[#141414] text-[#E4E3E0] p-6 shadow-[4px_4px_0px_0px_rgba(228,227,224,1)]"
            >
              <div className="flex items-center gap-2 mb-4 opacity-50 uppercase font-mono text-[10px] tracking-widest">
                <AlertTriangle className="w-3 h-3" />
                Risk Assessment
              </div>
              <ul className="space-y-2">
                {prediction.riskFactors.map((risk: string, i: number) => (
                  <li key={i} className="text-xs flex gap-2 items-start">
                    <span className="opacity-50">•</span>
                    {risk}
                  </li>
                ))}
              </ul>
            </motion.section>
          )}
        </div>

        {/* Right Column: Charts & Data */}
        <div className="lg:col-span-8 space-y-6">
          <div className="bg-white border border-[#141414] shadow-[4px_4px_0px_0px_rgba(20,20,20,1)] overflow-hidden">
            <div className="border-b border-[#141414] flex">
              <button 
                onClick={() => setActiveTab('historical')}
                className={cn(
                  "px-6 py-3 font-mono text-[10px] uppercase tracking-widest border-r border-[#141414]",
                  activeTab === 'historical' ? "bg-[#141414] text-[#E4E3E0]" : "hover:bg-[#f5f5f5]"
                )}
              >
                Historical Trend (Monthly)
              </button>
              <button 
                onClick={() => prediction && setActiveTab('prediction')}
                disabled={!prediction}
                className={cn(
                  "px-6 py-3 font-mono text-[10px] uppercase tracking-widest border-r border-[#141414]",
                  activeTab === 'prediction' ? "bg-[#141414] text-[#E4E3E0]" : "hover:bg-[#f5f5f5] disabled:opacity-30"
                )}
              >
                AI Forecast (12M)
              </button>
            </div>

            <div className="p-6 h-[400px]">
              <ResponsiveContainer width="100%" height="100%">
                {activeTab === 'historical' ? (
                  <AreaChart data={GOLD_HISTORICAL_DATA}>
                    <defs>
                      <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#141414" stopOpacity={0.1}/>
                        <stop offset="95%" stopColor="#141414" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#14141410" />
                    <XAxis 
                      dataKey="date" 
                      axisLine={false} 
                      tickLine={false} 
                      tick={{ fontSize: 10, fontFamily: 'monospace' }} 
                      dy={10}
                      interval={120} // Show every 10 years approximately
                    />
                    <YAxis 
                      axisLine={false} 
                      tickLine={false} 
                      tick={{ fontSize: 10, fontFamily: 'monospace' }} 
                      dx={-10}
                      tickFormatter={(val) => `$${val}`}
                    />
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: '#141414', 
                        border: 'none', 
                        color: '#E4E3E0',
                        fontFamily: 'monospace',
                        fontSize: '10px'
                      }}
                      itemStyle={{ color: '#E4E3E0' }}
                      cursor={{ stroke: '#141414', strokeWidth: 1 }}
                    />
                    <Area 
                      type="monotone" 
                      dataKey="price" 
                      stroke="#141414" 
                      strokeWidth={1} 
                      fillOpacity={1} 
                      fill="url(#colorPrice)" 
                    />
                  </AreaChart>
                ) : (
                  <LineChart data={prediction?.forecast || []}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#14141410" />
                    <XAxis 
                      dataKey="date" 
                      axisLine={false} 
                      tickLine={false} 
                      tick={{ fontSize: 10, fontFamily: 'monospace' }} 
                      dy={10}
                    />
                    <YAxis 
                      axisLine={false} 
                      tickLine={false} 
                      tick={{ fontSize: 10, fontFamily: 'monospace' }} 
                      dx={-10}
                      tickFormatter={(val) => `$${val}`}
                    />
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: '#141414', 
                        border: 'none', 
                        color: '#E4E3E0',
                        fontFamily: 'monospace',
                        fontSize: '10px'
                      }}
                      itemStyle={{ color: '#E4E3E0' }}
                    />
                    <Line 
                      type="monotone" 
                      dataKey="predictedPrice" 
                      stroke="#141414" 
                      strokeWidth={2} 
                      dot={{ r: 4, fill: '#141414' }}
                      activeDot={{ r: 6 }}
                    />
                  </LineChart>
                )}
              </ResponsiveContainer>
            </div>
          </div>

          <AnimatePresence mode="wait">
            {activeTab === 'prediction' && prediction ? (
              <motion.div 
                key="prediction-details"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="grid grid-cols-1 md:grid-cols-2 gap-6"
              >
                <div className="bg-white border border-[#141414] p-6 shadow-[4px_4px_0px_0px_rgba(20,20,20,1)]">
                  <h3 className="font-serif italic text-lg mb-4">Executive Summary</h3>
                  <p className="text-sm leading-relaxed opacity-80">{prediction.summary}</p>
                </div>
                <div className="bg-white border border-[#141414] p-6 shadow-[4px_4px_0px_0px_rgba(20,20,20,1)]">
                  <h3 className="font-serif italic text-lg mb-4">Forecast Breakdown</h3>
                  <div className="space-y-4">
                    {prediction.forecast.map((f: any, i: number) => (
                      <div key={i} className="flex justify-between items-center border-b border-[#141414]/5 pb-2">
                        <div>
                          <span className="font-mono text-xs">{f.date}</span>
                          <p className="text-[10px] opacity-50 max-w-[200px] truncate">{f.reasoning}</p>
                        </div>
                        <div className="font-mono text-sm">${f.predictedPrice.toLocaleString()}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>
            ) : (
              <motion.div 
                key="historical-data"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="bg-white border border-[#141414] shadow-[4px_4px_0px_0px_rgba(20,20,20,1)]"
              >
                <div className="p-4 border-b border-[#141414] bg-[#f5f5f5] flex justify-between items-center">
                  <span className="font-mono text-[10px] uppercase tracking-widest">Monthly Historical Log</span>
                  <Calendar className="w-3 h-3 opacity-50" />
                </div>
                <div className="max-h-[300px] overflow-y-auto">
                  <table className="w-full text-left text-xs font-mono">
                    <thead className="sticky top-0 bg-white border-b border-[#141414]">
                      <tr>
                        <th className="p-3 uppercase opacity-50 font-normal">Date</th>
                        <th className="p-3 uppercase opacity-50 font-normal">Price (USD)</th>
                        <th className="p-3 uppercase opacity-50 font-normal">MoM Change</th>
                      </tr>
                    </thead>
                    <tbody>
                      {GOLD_HISTORICAL_DATA.slice().reverse().map((d, i, arr) => {
                        const prev = arr[i + 1];
                        const change = prev ? ((d.price - prev.price) / prev.price * 100).toFixed(1) : '0.0';
                        const isUp = parseFloat(change) >= 0;
                        
                        return (
                          <tr key={d.date} className="border-b border-[#141414]/5 hover:bg-[#f9f9f9]">
                            <td className="p-3">{d.date}</td>
                            <td className="p-3">${d.price.toLocaleString()}</td>
                            <td className={cn("p-3 flex items-center gap-1", isUp ? "text-emerald-600" : "text-rose-600")}>
                              {isUp ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                              {change}%
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>

      <footer className="mt-12 border-t border-[#141414] p-6 text-center opacity-40 text-[10px] font-mono uppercase tracking-[0.2em]">
        Data sourced from World Gold Council & LBMA • Model generated by Gemini AI
      </footer>
    </div>
  );
}
