"use client";

import { Trophy } from "lucide-react";
import { formatNumber, getPartyColor } from "@/lib/utils";

interface TopMarginsProps {
  data: {
    constituency: string;
    state: string;
    winner: string;
    winner_party: string;
    margin: number;
    total_votes: number;
  }[];
}

export default function TopMargins({ data }: TopMarginsProps) {
  return (
    <div className="bg-card rounded-xl border border-border p-5">
      <div className="flex items-center gap-2 mb-4">
        <Trophy size={20} className="text-saffron" />
        <h3 className="text-lg font-semibold text-foreground">
          Top Victory Margins
        </h3>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border text-muted-foreground">
              <th className="text-left py-2 px-2">#</th>
              <th className="text-left py-2 px-2">Constituency</th>
              <th className="text-left py-2 px-2">Winner</th>
              <th className="text-left py-2 px-2">Party</th>
              <th className="text-right py-2 px-2">Margin</th>
            </tr>
          </thead>
          <tbody>
            {data.map((row, i) => (
              <tr
                key={i}
                className="border-b border-border/50 hover:bg-muted/20 transition-colors"
              >
                <td className="py-2 px-2 text-muted-foreground">{i + 1}</td>
                <td className="py-2 px-2">
                  <div className="font-medium">{row.constituency}</div>
                  <div className="text-xs text-muted-foreground">{row.state}</div>
                </td>
                <td className="py-2 px-2">{row.winner}</td>
                <td className="py-2 px-2">
                  <span
                    className="px-2 py-0.5 rounded-full text-xs font-medium"
                    style={{
                      backgroundColor: getPartyColor(row.winner_party) + "20",
                      color: getPartyColor(row.winner_party),
                    }}
                  >
                    {row.winner_party}
                  </span>
                </td>
                <td className="py-2 px-2 text-right font-mono font-bold text-saffron">
                  {formatNumber(row.margin)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
