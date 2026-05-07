"use client";

import { MapPin } from "lucide-react";
import { formatNumber, getPartyColor } from "@/lib/utils";

interface StateTableProps {
  data: {
    state: string;
    total_seats: number;
    winning_party: string;
    winning_party_seats: number;
    total_votes: number;
  }[];
}

export default function StateTable({ data }: StateTableProps) {
  return (
    <div className="bg-card rounded-xl border border-border p-5">
      <div className="flex items-center gap-2 mb-4">
        <MapPin size={20} className="text-india-green" />
        <h3 className="text-lg font-semibold text-foreground">
          State-wise Results
        </h3>
      </div>
      <div className="overflow-y-auto max-h-96">
        <table className="w-full text-sm">
          <thead className="sticky top-0 bg-card">
            <tr className="border-b border-border text-muted-foreground">
              <th className="text-left py-2 px-2">State</th>
              <th className="text-center py-2 px-2">Seats</th>
              <th className="text-left py-2 px-2">Leading Party</th>
              <th className="text-center py-2 px-2">Party Seats</th>
              <th className="text-right py-2 px-2">Total Votes</th>
            </tr>
          </thead>
          <tbody>
            {data.map((row, i) => (
              <tr
                key={i}
                className="border-b border-border/50 hover:bg-muted/20 transition-colors"
              >
                <td className="py-2 px-2 font-medium">{row.state}</td>
                <td className="py-2 px-2 text-center">{row.total_seats}</td>
                <td className="py-2 px-2">
                  <span
                    className="px-2 py-0.5 rounded-full text-xs font-medium"
                    style={{
                      backgroundColor: getPartyColor(row.winning_party) + "20",
                      color: getPartyColor(row.winning_party),
                    }}
                  >
                    {row.winning_party}
                  </span>
                </td>
                <td className="py-2 px-2 text-center font-bold">
                  {row.winning_party_seats}
                </td>
                <td className="py-2 px-2 text-right text-muted-foreground">
                  {formatNumber(row.total_votes)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
