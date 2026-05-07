"use client";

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
import { getPartyColor } from "@/lib/utils";

interface SeatChartProps {
  data: { party: string; seats: number }[];
}

export default function SeatChart({ data }: SeatChartProps) {
  // Show top 10 parties
  const chartData = data.slice(0, 10);

  return (
    <div className="bg-card rounded-xl border border-border p-5">
      <h3 className="text-lg font-semibold mb-4 text-foreground">
        Seats Won by Party
      </h3>
      <div className="h-80">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData} layout="vertical" margin={{ left: 60 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
            <XAxis type="number" stroke="#94a3b8" fontSize={12} />
            <YAxis
              type="category"
              dataKey="party"
              stroke="#94a3b8"
              fontSize={12}
              width={55}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: "#1e293b",
                border: "1px solid #334155",
                borderRadius: "8px",
                color: "#e2e8f0",
              }}
            />
            <Bar dataKey="seats" radius={[0, 4, 4, 0]}>
              {chartData.map((entry, index) => (
                <Cell key={index} fill={getPartyColor(entry.party)} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
