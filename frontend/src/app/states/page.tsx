"use client";

import { useState, useEffect } from "react";
import { getYears, getStates, getStateDetail } from "@/lib/api";
import { MapPin, Calendar, ChevronRight } from "lucide-react";
import { formatNumber, getPartyColor } from "@/lib/utils";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";

export default function StatesPage() {
  const [years, setYears] = useState<number[]>([]);
  const [selectedYear, setSelectedYear] = useState<number>(2024);
  const [stateData, setStateData] = useState<any[]>([]);
  const [selectedState, setSelectedState] = useState<string | null>(null);
  const [constituencies, setConstituencies] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [detailLoading, setDetailLoading] = useState(false);

  useEffect(() => {
    getYears().then((res) => {
      setYears(res.years);
      if (res.years.length > 0) setSelectedYear(res.years[res.years.length - 1]);
    });
  }, []);

  useEffect(() => {
    if (!selectedYear) return;
    setLoading(true);
    setSelectedState(null);
    getStates(selectedYear)
      .then((res) => setStateData(res.states || []))
      .finally(() => setLoading(false));
  }, [selectedYear]);

  const loadStateDetail = async (state: string) => {
    setSelectedState(state);
    setDetailLoading(true);
    try {
      const res = await getStateDetail(state, selectedYear);
      setConstituencies(res.constituencies || []);
    } finally {
      setDetailLoading(false);
    }
  };

  // Prepare chart data for selected state
  const stateChartData = stateData
    .sort((a: any, b: any) => b.total_seats - a.total_seats)
    .slice(0, 15)
    .map((s: any) => ({
      state: s.state.length > 12 ? s.state.substring(0, 12) + "..." : s.state,
      seats: s.total_seats,
      party: s.winning_party,
    }));

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground flex items-center gap-2">
            <MapPin className="text-india-green" />
            State Analysis
          </h1>
          <p className="text-muted-foreground mt-1">
            Explore election results state by state
          </p>
        </div>
        <div className="flex items-center gap-2 bg-card border border-border rounded-lg px-4 py-2">
          <Calendar size={18} className="text-saffron" />
          <select
            value={selectedYear}
            onChange={(e) => setSelectedYear(Number(e.target.value))}
            className="bg-transparent text-foreground font-semibold outline-none cursor-pointer"
          >
            {years.map((y) => (
              <option key={y} value={y} className="bg-card">{y}</option>
            ))}
          </select>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-64">
          <div className="w-12 h-12 border-4 border-saffron border-t-transparent rounded-full animate-spin" />
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* State List */}
          <div className="bg-card rounded-xl border border-border p-5">
            <h3 className="text-lg font-semibold mb-4">States ({stateData.length})</h3>
            <div className="space-y-1 max-h-[600px] overflow-y-auto">
              {stateData
                .sort((a: any, b: any) => b.total_seats - a.total_seats)
                .map((state: any, i: number) => (
                  <button
                    key={i}
                    onClick={() => loadStateDetail(state.state)}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-lg transition-all text-sm ${
                      selectedState === state.state
                        ? "bg-saffron/20 border border-saffron/30"
                        : "hover:bg-muted/30"
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span className="font-medium">{state.state}</span>
                      <span
                        className="px-1.5 py-0.5 rounded text-xs"
                        style={{
                          backgroundColor: getPartyColor(state.winning_party) + "20",
                          color: getPartyColor(state.winning_party),
                        }}
                      >
                        {state.winning_party}
                      </span>
                    </div>
                    <div className="flex items-center gap-1 text-muted-foreground">
                      <span>{state.total_seats} seats</span>
                      <ChevronRight size={14} />
                    </div>
                  </button>
                ))}
            </div>
          </div>

          {/* Chart + Detail */}
          <div className="lg:col-span-2 space-y-6">
            {/* Seats by State Chart */}
            <div className="bg-card rounded-xl border border-border p-5">
              <h3 className="text-lg font-semibold mb-4">Seats by State (Top 15)</h3>
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={stateChartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                    <XAxis dataKey="state" stroke="#94a3b8" fontSize={10} angle={-45} textAnchor="end" height={80} />
                    <YAxis stroke="#94a3b8" fontSize={12} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#1e293b",
                        border: "1px solid #334155",
                        borderRadius: "8px",
                        color: "#e2e8f0",
                      }}
                    />
                    <Bar dataKey="seats" radius={[4, 4, 0, 0]}>
                      {stateChartData.map((entry: any, index: number) => (
                        <Cell key={index} fill={getPartyColor(entry.party)} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Constituency Detail */}
            {selectedState && (
              <div className="bg-card rounded-xl border border-border p-5">
                <h3 className="text-lg font-semibold mb-4">
                  {selectedState} — Constituencies
                </h3>
                {detailLoading ? (
                  <div className="flex justify-center py-8">
                    <div className="w-8 h-8 border-4 border-saffron border-t-transparent rounded-full animate-spin" />
                  </div>
                ) : (
                  <div className="overflow-x-auto max-h-96 overflow-y-auto">
                    <table className="w-full text-sm">
                      <thead className="sticky top-0 bg-card">
                        <tr className="border-b border-border text-muted-foreground">
                          <th className="text-left py-2 px-2">Constituency</th>
                          <th className="text-left py-2 px-2">Winner</th>
                          <th className="text-left py-2 px-2">Party</th>
                          <th className="text-left py-2 px-2">Runner-up</th>
                          <th className="text-right py-2 px-2">Margin</th>
                        </tr>
                      </thead>
                      <tbody>
                        {constituencies.map((c: any, i: number) => (
                          <tr key={i} className="border-b border-border/50 hover:bg-muted/20">
                            <td className="py-2 px-2 font-medium">{c.constituency}</td>
                            <td className="py-2 px-2">{c.winner}</td>
                            <td className="py-2 px-2">
                              <span
                                className="px-2 py-0.5 rounded-full text-xs font-medium"
                                style={{
                                  backgroundColor: getPartyColor(c.winner_party) + "20",
                                  color: getPartyColor(c.winner_party),
                                }}
                              >
                                {c.winner_party}
                              </span>
                            </td>
                            <td className="py-2 px-2 text-muted-foreground">
                              {c.runner_up} ({c.runner_up_party})
                            </td>
                            <td className="py-2 px-2 text-right font-mono text-saffron">
                              {formatNumber(c.margin)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
