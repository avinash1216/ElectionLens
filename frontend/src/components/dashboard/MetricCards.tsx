"use client";

import { Users, Vote, Award, Building2 } from "lucide-react";
import { formatNumber } from "@/lib/utils";

interface MetricCardsProps {
  summary: {
    total_seats: number;
    winning_party: string;
    winning_party_seats: number;
    total_candidates: number;
    total_votes: number;
    parties_with_seats: number;
  };
  year: number;
}

export default function MetricCards({ summary, year }: MetricCardsProps) {
  const metrics = [
    {
      label: "Total Seats",
      value: summary.total_seats,
      icon: Building2,
      color: "text-accent",
      bgColor: "bg-accent/10",
    },
    {
      label: "Winning Party",
      value: summary.winning_party,
      subValue: `${summary.winning_party_seats} seats`,
      icon: Award,
      color: "text-saffron",
      bgColor: "bg-saffron/10",
    },
    {
      label: "Total Votes",
      value: formatNumber(summary.total_votes),
      icon: Vote,
      color: "text-india-green",
      bgColor: "bg-india-green/10",
    },
    {
      label: "Candidates",
      value: formatNumber(summary.total_candidates),
      subValue: `${summary.parties_with_seats} parties won seats`,
      icon: Users,
      color: "text-purple-400",
      bgColor: "bg-purple-400/10",
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      {metrics.map((metric, i) => {
        const Icon = metric.icon;
        return (
          <div
            key={i}
            className="bg-card rounded-xl border border-border p-5 hover:border-saffron/30 transition-all duration-300 animate-fade-in"
            style={{ animationDelay: `${i * 100}ms` }}
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm text-muted-foreground">{metric.label}</span>
              <div className={`p-2 rounded-lg ${metric.bgColor}`}>
                <Icon size={18} className={metric.color} />
              </div>
            </div>
            <div className={`text-2xl font-bold ${metric.color}`}>
              {metric.value}
            </div>
            {metric.subValue && (
              <div className="text-xs text-muted-foreground mt-1">
                {metric.subValue}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
