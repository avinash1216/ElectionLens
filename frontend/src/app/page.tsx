"use client";

import { useState, useEffect } from "react";
import MetricCards from "@/components/dashboard/MetricCards";
import SeatChart from "@/components/dashboard/SeatChart";
import VoteSharePie from "@/components/dashboard/VoteSharePie";
import TopMargins from "@/components/dashboard/TopMargins";
import StateTable from "@/components/dashboard/StateTable";
import {
  getYears,
  getSummary,
  getSeatDistribution,
  getVoteShare,
  getTopMargins,
  getStates,
} from "@/lib/api";
import { Calendar } from "lucide-react";

export default function Dashboard() {
  const [years, setYears] = useState<number[]>([]);
  const [selectedYear, setSelectedYear] = useState<number>(2024);
  const [summary, setSummary] = useState<any>(null);
  const [seatData, setSeatData] = useState<any[]>([]);
  const [voteShareData, setVoteShareData] = useState<any[]>([]);
  const [topMarginsData, setTopMarginsData] = useState<any[]>([]);
  const [stateData, setStateData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getYears().then((res) => {
      setYears(res.years);
      if (res.years.length > 0) {
        setSelectedYear(res.years[res.years.length - 1]);
      }
    });
  }, []);

  useEffect(() => {
    if (!selectedYear) return;
    setLoading(true);

    Promise.all([
      getSummary(selectedYear),
      getSeatDistribution(selectedYear),
      getVoteShare(selectedYear),
      getTopMargins(selectedYear, 10),
      getStates(selectedYear),
    ])
      .then(([summaryRes, seatRes, voteRes, marginsRes, statesRes]) => {
        setSummary(summaryRes);
        setSeatData(seatRes.distribution || []);
        setVoteShareData(voteRes.vote_share || []);
        setTopMarginsData(marginsRes.top_margins || []);
        setStateData(statesRes.states || []);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [selectedYear]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">
            🗳️ Election Dashboard
          </h1>
          <p className="text-muted-foreground mt-1">
            India Lok Sabha Election Results & Insights
          </p>
        </div>

        {/* Year Selector */}
        <div className="flex items-center gap-2 bg-card border border-border rounded-lg px-4 py-2">
          <Calendar size={18} className="text-saffron" />
          <select
            value={selectedYear}
            onChange={(e) => setSelectedYear(Number(e.target.value))}
            className="bg-transparent text-foreground font-semibold outline-none cursor-pointer"
          >
            {years.map((y) => (
              <option key={y} value={y} className="bg-card">
                {y}
              </option>
            ))}
          </select>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-96">
          <div className="text-center">
            <div className="w-12 h-12 border-4 border-saffron border-t-transparent rounded-full animate-spin mx-auto mb-4" />
            <p className="text-muted-foreground">Loading election data...</p>
          </div>
        </div>
      ) : (
        <>
          {/* Metric Cards */}
          {summary && <MetricCards summary={summary} year={selectedYear} />}

          {/* Charts Row */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <SeatChart data={seatData} />
            <VoteSharePie data={voteShareData} />
          </div>

          {/* Bottom Row */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <TopMargins data={topMarginsData} />
            <StateTable data={stateData} />
          </div>
        </>
      )}
    </div>
  );
}
