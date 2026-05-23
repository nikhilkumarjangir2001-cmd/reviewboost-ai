"use client";

import React, { useState, useEffect } from "react";
import { 
  TrendingUp, 
  Star, 
  MessageSquare, 
  Send,
  PieChart as PieIcon,
  Smile,
  ShieldCheck
} from "lucide-react";
import { store, DashboardStats, Review } from "@/lib/store";
import { useToast } from "@/components/ui/Toast";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/Card";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  Legend
} from "recharts";

export default function AnalyticsPage() {
  const { toast } = useToast();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);

  // Sentiment counts
  const [sentimentData, setSentimentData] = useState<{ name: string; value: number; color: string }[]>([]);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const currentUser = store.getCurrentUser();
        if (!currentUser) return;

        const [fetchedStats, fetchedReviews] = await Promise.all([
          store.getStats(currentUser.uid),
          store.getReviews(currentUser.uid)
        ]);

        setStats(fetchedStats);
        setReviews(fetchedReviews);

        // Calculate Sentiment Breakdown
        let positive = 0;
        let neutral = 0;
        let negative = 0;

        fetchedReviews.forEach((r) => {
          if (r.rating >= 4) positive++;
          else if (r.rating === 3) neutral++;
          else negative++;
        });

        // Default seeding if database is empty
        if (fetchedReviews.length === 0) {
          positive = 15;
          neutral = 3;
          negative = 2;
        }

        setSentimentData([
          { name: "Positive (4-5 ★)", value: positive, color: "#10b981" }, // Emerald 500
          { name: "Neutral (3 ★)", value: neutral, color: "#f59e0b" }, // Amber 500
          { name: "Negative (1-2 ★)", value: negative, color: "#ef4444" } // Red 500
        ]);

      } catch (err) {
        toast("Error loading analytics data", "error");
      } finally {
        setLoading(false);
      }
    };

    fetchAnalytics();
  }, []);

  if (loading) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <svg className="animate-spin h-8 w-8 text-indigo-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
        </svg>
      </div>
    );
  }

  // Conversion Donut Chart details
  const conversionPieData = [
    { name: "Reviews Received", value: stats?.totalReviewsReceived ?? 0, color: "#6366f1" },
    { name: "Pending / Unanswered Requests", value: Math.max(((stats?.totalRequestsSent ?? 5) - (stats?.totalReviewsReceived ?? 3)), 0), color: "#cbd5e1" }
  ];

  return (
    <div className="space-y-6">
      {/* Key Performance Indicators Row */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-5">
        <Card className="shadow-xs">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Conversion Rate</span>
              <Send className="h-4.5 w-4.5 text-indigo-500" />
            </div>
            <div className="text-2xl font-bold mb-1">{stats?.conversionRate ?? 0}%</div>
            <div className="w-full bg-muted rounded-full h-1.5 mt-2">
              <div 
                className="bg-indigo-500 h-1.5 rounded-full transition-all duration-500"
                style={{ width: `${stats?.conversionRate ?? 0}%` }}
              />
            </div>
            <p className="text-[10px] text-muted-foreground mt-2">Reviews received vs requests sent</p>
          </CardContent>
        </Card>

        <Card className="shadow-xs">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">AI Response Rate</span>
              <MessageSquare className="h-4.5 w-4.5 text-emerald-500" />
            </div>
            <div className="text-2xl font-bold mb-1">{stats?.responseRate ?? 0}%</div>
            <div className="w-full bg-muted rounded-full h-1.5 mt-2">
              <div 
                className="bg-emerald-500 h-1.5 rounded-full transition-all duration-500"
                style={{ width: `${stats?.responseRate ?? 0}%` }}
              />
            </div>
            <p className="text-[10px] text-muted-foreground mt-2">Reviews answered with AI replies</p>
          </CardContent>
        </Card>

        <Card className="shadow-xs">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Average Rating</span>
              <Star className="h-4.5 w-4.5 text-amber-500 fill-amber-500/10" />
            </div>
            <div className="text-2xl font-bold mb-1 flex items-center gap-1.5">
              {stats?.averageRating ?? 0}
              <span className="text-xs text-amber-400 font-semibold flex items-center">
                ★ <span className="text-muted-foreground ml-1">/ 5.0</span>
              </span>
            </div>
            <p className="text-xs text-emerald-600 dark:text-emerald-400 font-semibold flex items-center gap-1 mt-3">
              <ShieldCheck className="h-3.5 w-3.5" /> Good standing
            </p>
          </CardContent>
        </Card>

        <Card className="shadow-xs">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Growth Delta</span>
              <TrendingUp className="h-4.5 w-4.5 text-violet-500" />
            </div>
            <div className="text-2xl font-bold mb-1">
              +{reviews.length > 0 ? reviews.length : 4} New
            </div>
            <p className="text-[10px] text-muted-foreground mt-4">Reviews accumulated in current month</p>
          </CardContent>
        </Card>
      </div>

      {/* Charts Layout Rows */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Growth area chart */}
        <Card className="shadow-xs">
          <CardHeader>
            <CardTitle className="text-base font-bold">Monthly Review Growth</CardTitle>
            <CardDescription className="text-xs">Aggregate count of ratings collected monthly</CardDescription>
          </CardHeader>
          <CardContent className="h-72">
            {stats && stats.growthData ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={stats.growthData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="glowArea" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#6366f1" stopOpacity={0.25} />
                      <stop offset="95%" stopColor="#6366f1" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" />
                  <XAxis dataKey="month" stroke="#888888" fontSize={11} tickLine={false} axisLine={false} />
                  <YAxis stroke="#888888" fontSize={11} tickLine={false} axisLine={false} />
                  <Tooltip contentStyle={{ backgroundColor: "var(--card)", borderColor: "var(--border)", color: "var(--foreground)", fontSize: "12px" }} />
                  <Area type="monotone" dataKey="reviews" stroke="#6366f1" strokeWidth={2.5} fillOpacity={1} fill="url(#glowArea)" name="Reviews Received" />
                </AreaChart>
              </ResponsiveContainer>
            ) : null}
          </CardContent>
        </Card>

        {/* Rating Trend line chart */}
        <Card className="shadow-xs">
          <CardHeader>
            <CardTitle className="text-base font-bold">Average Rating Trend</CardTitle>
            <CardDescription className="text-xs">Star rating score changes over time</CardDescription>
          </CardHeader>
          <CardContent className="h-72">
            {stats && stats.growthData ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={stats.growthData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" />
                  <XAxis dataKey="month" stroke="#888888" fontSize={11} tickLine={false} axisLine={false} />
                  <YAxis domain={[1, 5]} stroke="#888888" fontSize={11} tickLine={false} axisLine={false} />
                  <Tooltip contentStyle={{ backgroundColor: "var(--card)", borderColor: "var(--border)", color: "var(--foreground)", fontSize: "12px" }} />
                  <Line type="monotone" dataKey="rating" stroke="#f59e0b" strokeWidth={3} dot={{ r: 4, stroke: "#f59e0b", fill: "var(--card)", strokeWidth: 2 }} name="Score Average" />
                </LineChart>
              </ResponsiveContainer>
            ) : null}
          </CardContent>
        </Card>

        {/* Conversion rate pie chart */}
        <Card className="shadow-xs flex flex-col justify-between">
          <CardHeader>
            <CardTitle className="text-base font-bold">Request Conversion Funnel</CardTitle>
            <CardDescription className="text-xs">Outbox campaigns conversion rates</CardDescription>
          </CardHeader>
          <CardContent className="h-64 flex flex-col sm:flex-row items-center justify-around">
            <div className="h-full w-full max-w-[200px] relative">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={conversionPieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {conversionPieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <span className="text-2xl font-extrabold text-foreground">{stats?.conversionRate ?? 0}%</span>
                <span className="text-[9px] text-muted-foreground uppercase font-bold tracking-wider">Converted</span>
              </div>
            </div>

            <div className="space-y-3.5 max-w-[220px]">
              {conversionPieData.map((item, i) => (
                <div key={i} className="flex items-start gap-2.5">
                  <span className="h-3.5 w-3.5 rounded-full mt-0.5" style={{ backgroundColor: item.color }} />
                  <div>
                    <p className="text-xs font-semibold text-foreground leading-none">{item.name}</p>
                    <p className="text-[10px] text-muted-foreground mt-1">{item.value} customers logged</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Sentiment breakdown bar chart */}
        <Card className="shadow-xs">
          <CardHeader>
            <CardTitle className="text-base font-bold">Review Sentiment Analysis</CardTitle>
            <CardDescription className="text-xs">Distribution of reviews categorized by rating</CardDescription>
          </CardHeader>
          <CardContent className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={sentimentData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" />
                <XAxis dataKey="name" stroke="#888888" fontSize={10} tickLine={false} axisLine={false} />
                <YAxis stroke="#888888" fontSize={11} tickLine={false} axisLine={false} />
                <Tooltip contentStyle={{ backgroundColor: "var(--card)", borderColor: "var(--border)", color: "var(--foreground)", fontSize: "12px" }} />
                <Bar dataKey="value" radius={[4, 4, 0, 0]} name="Count">
                  {sentimentData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
