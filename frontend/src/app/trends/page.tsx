"use client";

import { useState, useEffect } from "react";
import { getTrends } from "@/lib/api";
import { TrendingUp } from "lucide-react";
import { getPartyColor } from "@/lib/utils";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
  BarChart,
  Bar,
  Cell,
} from "recharts";

interface TrendItem {
  party: string;
  years: number[];
  seats: number[];
  vote_shares: number[];
}

export default function TrendsPage() {
  const [trends, setTrends] = useState<TrendItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [chartType, setChartType] = useState<"seats" | "vote_share">("seats");

  useEffect(() => {
    getTrends()
      .then((res) => setTrends(res.trends || []))
      .finally(() => setLoading(false));
  }, []);

  // Transform data for line chart
  const lineChartData = trends.length > 0
    ? trends[0].years.map((year, i) => {
        const point: any = { year };
        trends.forEach((t) => {
          point[t.party + "_seats"] = t.seats[i] || 0;
          point[t.party + "_vs"] = t.vote_shares[i] || 0;
        });
        return point;
      })
    : [];

  // Latest year comparison
  const latestComparison = trends
    .map((t) => ({
      party: t.party,
      seats: t.seats[t.seats.length - 1] || 0,
      prevSeats: t.seats.length > 1 ? t.seats[t.seats.length - 2] : 0,
      change: (t.seats[t.seats.length - 1] || 0) - (t.seats.length > 1 ? t.seats[t.seats.length - 2] : 0),
    }))
    .sort((a, b) => b.seats - a.seats);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground flex items-center gap-2">
            <TrendingUp className="text-accent" />
            Historical Trends
          </h1>
          <p className="text-muted-foreground mt-1">
            Track party performance across elections
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setChartType("seats")}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              chartType === "seats"
                ? "bg-saffron text-primary-foreground"
                : "bg-card border border-border text-muted-foreground hover:text-foreground"
            }`}
          >
            Seats Won
          </button>
          <button
            onClick={() => setChartType("vote_share")}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              chartType === "vote_share"
                ? "bg-saffron text-primary-foreground"
                : "bg-card border border-border text-muted-foreground hover:text-foreground"
            }`}
          >
            Vote Share
          </button>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-64">
          <div className="w-12 h-12 border-4 border-saffron border-t-transparent rounded-full animate-spin" />
        </div>
      ) : (
        <>
          {/* Line Chart */}
          <div className="bg-card rounded-xl border border-border p-5">
            <h3 className="text-lg font-semibold mb-4">
              {chartType === "seats" ? "Seats Won" : "Vote Share (%)"} — Multi-Year Trend
            </h3>
            <div className="h-96">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={lineChartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                  <XAxis dataKey="year" stroke="#94a3b8" fontSize={12} />
                  <YAxis stroke="#94a3b8" fontSize={12} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#1e293b",
                      border: "1px solid #334155",
                      borderRadius: "8px",
                      color: "#e2e8f0",
                    }}
                  />
                  <Legend />
                  {trends.slice(0, 6).map((t) => (
                    <Line
                      key={t.party}
                      type="monotone"
                      dataKey={chartType === "seats" ? `${t.party}_seats` : `${t.party}_vs`}
                      name={t.party}
                      stroke={getPartyColor(t.party)}
                      strokeWidth={2}
                      dot={{ r: 5 }}
                      activeDot={{ r: 7 }}
                    />
                  ))}
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Comparison Cards */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Seat Change */}
            <div className="bg-card rounded-xl border border-border p-5">
              <h3 className="text-lg font-semibold mb-4">
                Seat Change (Latest vs Previous)
              </h3>
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={latestComparison.slice(0, 8)} layout="vertical" margin={{ left: 50 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                    <XAxis type="number" stroke="#94a3b8" fontSize={12} />
                    <YAxis type="category" dataKey="party" stroke="#94a3b8" fontSize={12} width={45} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#1e293b",
                        border: "1px solid #334155",
                        borderRadius: "8px",
                        color: "#e2e8f0",
                      }}
                    />
                    <Bar dataKey="change" radius={[0, 4, 4, 0]}>
                      {latestComparison.slice(0, 8).map((entry, index) => (
                        <Cell
                          key={index}
                          fill={entry.change >= 0 ? "#22c55e" : "#ef4444"}
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Party Cards */}
            <div className="bg-card rounded-xl border border-border p-5">
              <h3 className="text-lg font-semibold mb-4">Party Performance Summary</h3>
              <div className="space-y-3 max-h-72 overflow-y-auto">
                {trends.slice(0, 8).map((t, i) => {
                  const latestSeats = t.seats[t.seats.length - 1] || 0;
                  const prevSeats = t.seats.length > 1 ? t.seats[t.seats.length - 2] : 0;
                  const change = latestSeats - prevSeats;
                  return (
                    <div
                      key={i}
                      className="flex items-center justify-between p-3 rounded-lg bg-muted/20 border border-border/50"
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className="w-3 h-3 rounded-full"
                          style={{ backgroundColor: getPartyColor(t.party) }}
                        />
                        <span className="font-medium">{t.party}</span>
                      </div>
                      <div className="flex items-center gap-4">
                        <span className="text-lg font-bold">{latestSeats}</span>
                        <span
                          className={`text-sm font-medium ${
                            change > 0
                              ? "text-green-400"
                              : change < 0
                              ? "text-red-400"
                              : "text-muted-foreground"
                          }`}
                        >
                          {change > 0 ? "+" : ""}
                          {change}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
