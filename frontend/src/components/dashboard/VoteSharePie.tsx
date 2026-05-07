"use client";

import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { getPartyColor } from "@/lib/utils";

interface VoteSharePieProps {
  data: { party: string; votes: number; vote_share: number }[];
}

export default function VoteSharePie({ data }: VoteSharePieProps) {
  // Top 8 parties + Others
  const top = data.slice(0, 8);
  const othersVotes = data.slice(8).reduce((sum, d) => sum + d.votes, 0);
  const othersShare = data.slice(8).reduce((sum, d) => sum + d.vote_share, 0);

  const chartData = [
    ...top,
    ...(othersVotes > 0
      ? [{ party: "Others", votes: othersVotes, vote_share: Math.round(othersShare * 100) / 100 }]
      : []),
  ];

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const renderLabel = (props: any) => {
    const { party, vote_share } = props;
    if (vote_share < 3) return null;
    return `${party} ${vote_share}%`;
  };

  return (
    <div className="bg-card rounded-xl border border-border p-5">
      <h3 className="text-lg font-semibold mb-4 text-foreground">
        Vote Share Distribution
      </h3>
      <div className="h-80">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={chartData}
              cx="50%"
              cy="50%"
              innerRadius={60}
              outerRadius={110}
              paddingAngle={2}
              dataKey="vote_share"
              nameKey="party"
              label={renderLabel}
              labelLine={false}
              fontSize={11}
            >
              {chartData.map((entry, index) => (
                <Cell key={index} fill={getPartyColor(entry.party)} />
              ))}
            </Pie>
            <Tooltip
              contentStyle={{
                backgroundColor: "#1e293b",
                border: "1px solid #334155",
                borderRadius: "8px",
                color: "#e2e8f0",
              }}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
