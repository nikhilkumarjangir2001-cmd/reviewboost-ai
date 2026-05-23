"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { 
  Send, 
  Star, 
  MessageSquare, 
  Users, 
  TrendingUp, 
  Clock, 
  AlertTriangle,
  ArrowRight,
  Plus,
  ExternalLink
} from "lucide-react";
import { store, Customer, Review, DashboardStats } from "@/lib/store";
import { useToast } from "@/components/ui/Toast";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid
} from "recharts";

export default function DashboardOverview() {
  const { toast } = useToast();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [businessName, setBusinessName] = useState("");

  const loadDashboardData = async () => {
    try {
      const currentUser = store.getCurrentUser();
      if (!currentUser) return;
      
      setBusinessName(currentUser.business_name);
      
      // Load all data parallelly
      const [fetchedStats, fetchedReviews, fetchedCustomers] = await Promise.all([
        store.getStats(currentUser.uid),
        store.getReviews(currentUser.uid),
        store.getCustomers(currentUser.uid)
      ]);

      setStats(fetchedStats);
      // Keep only top 3 reviews for overview
      setReviews(fetchedReviews.slice(0, 3));
      // Keep only top 4 pending customers for quick requests list
      setCustomers(fetchedCustomers.filter(c => !c.review_sent).slice(0, 4));
    } catch (error) {
      console.error("Error loading dashboard content: ", error);
      toast("Error loading dashboard data", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboardData();
  }, []);

  const handleMarkSent = async (customer: Customer) => {
    try {
      await store.updateCustomer(customer.id, { review_sent: true });
      toast(`Sent request logged for ${customer.customer_name}`);
      loadDashboardData();
    } catch (err) {
      toast("Error updating customer status", "error");
    }
  };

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

  const statCards = [
    {
      title: "Review Requests Sent",
      value: stats?.totalRequestsSent ?? 0,
      description: "Invitations dispatched to clients",
      icon: <Send className="h-5 w-5 text-indigo-500" />,
      color: "bg-indigo-500/10"
    },
    {
      title: "Google Reviews",
      value: stats?.totalReviewsReceived ?? 0,
      description: "Total parsed review ratings",
      icon: <MessageSquare className="h-5 w-5 text-emerald-500" />,
      color: "bg-emerald-500/10"
    },
    {
      title: "Average Rating",
      value: (
        <span className="flex items-center gap-1.5">
          {stats?.averageRating ?? 0}
          <span className="flex text-amber-400">
            <Star className="h-4.5 w-4.5 fill-current" />
          </span>
        </span>
      ),
      description: "Google maps score average",
      icon: <Star className="h-5 w-5 text-amber-500 fill-amber-500/10" />,
      color: "bg-amber-500/10"
    },
    {
      title: "Pending Requests",
      value: stats?.pendingRequests ?? 0,
      description: "Customers awaiting outreach",
      icon: <Clock className="h-5 w-5 text-rose-500" />,
      color: "bg-rose-500/10"
    }
  ];

  return (
    <div className="space-y-6">
      {/* Welcome banner */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 p-6 rounded-xl border border-border bg-gradient-to-r from-card to-indigo-500/5 dark:to-indigo-500/10 shadow-xs relative overflow-hidden">
        <div className="space-y-1">
          <h2 className="text-2xl font-bold tracking-tight text-foreground">
            Welcome back, {businessName || "Owner"}!
          </h2>
          <p className="text-sm text-muted-foreground">
            Manage reviews and optimize customer responses with AI recommendations.
          </p>
        </div>
        <div className="flex gap-2">
          <Link href="/dashboard/customers">
            <Button variant="outline" size="sm" className="h-9 gap-1.5">
              <Users className="h-4 w-4" />
              Manage Customers
            </Button>
          </Link>
          <Link href="/dashboard/customers?action=add">
            <Button size="sm" className="h-9 gap-1.5 shadow-sm">
              <Plus className="h-4 w-4" />
              Add Customer
            </Button>
          </Link>
        </div>
      </div>

      {/* Stats Cards Grid */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {statCards.map((stat, i) => (
          <Card key={i} hoverEffect>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-semibold tracking-wide text-muted-foreground uppercase">
                {stat.title}
              </CardTitle>
              <div className={`p-2 rounded-lg ${stat.color}`}>
                {stat.icon}
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold tracking-tight mb-1">{stat.value}</div>
              <p className="text-xs text-muted-foreground">{stat.description}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Main sections */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Charts block */}
        <Card className="lg:col-span-2 shadow-xs">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-base font-bold">Review Growth Overview</CardTitle>
                <CardDescription className="text-xs">Review growth and trends accumulated monthly</CardDescription>
              </div>
              <div className="flex items-center gap-1 text-xs font-semibold text-emerald-500 bg-emerald-500/10 px-2 py-1 rounded-full">
                <TrendingUp className="h-3.5 w-3.5" />
                +{stats?.conversionRate ?? 0}% conversion
              </div>
            </div>
          </CardHeader>
          <CardContent className="h-80 pt-4">
            {stats && stats.growthData && stats.growthData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={stats.growthData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="reviewsGlow" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#6366f1" stopOpacity={0.25} />
                      <stop offset="95%" stopColor="#6366f1" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" />
                  <XAxis 
                    dataKey="month" 
                    stroke="#888888" 
                    fontSize={12} 
                    tickLine={false} 
                    axisLine={false} 
                  />
                  <YAxis 
                    stroke="#888888" 
                    fontSize={12} 
                    tickLine={false} 
                    axisLine={false}
                  />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: "var(--card)", 
                      borderColor: "var(--border)", 
                      borderRadius: "8px",
                      color: "var(--foreground)",
                      fontSize: "12px"
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="reviews"
                    stroke="#6366f1"
                    strokeWidth={2.5}
                    fillOpacity={1}
                    fill="url(#reviewsGlow)"
                    name="Reviews Received"
                  />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full items-center justify-center text-muted-foreground text-sm">
                No monthly charts data available.
              </div>
            )}
          </CardContent>
        </Card>

        {/* Quick Send review requests panel */}
        <Card className="shadow-xs">
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <div>
              <CardTitle className="text-base font-bold">Pending Reviews</CardTitle>
              <CardDescription className="text-xs font-medium">Quick outreach launcher</CardDescription>
            </div>
            <Link href="/dashboard/request" className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline">
              Send Hub
            </Link>
          </CardHeader>
          <CardContent className="px-6">
            {customers.length > 0 ? (
              <div className="divide-y divide-border/40 space-y-4">
                {customers.map((customer) => (
                  <div key={customer.id} className="flex items-center justify-between pt-3 first:pt-0">
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-foreground truncate">{customer.customer_name}</p>
                      <p className="text-xs text-muted-foreground truncate">{customer.phone || customer.email}</p>
                    </div>
                    <div className="flex gap-1.5 ml-4">
                      {/* Open whatsapp web links */}
                      {customer.phone && (
                        <a
                          href={`https://wa.me/${customer.phone.replace(/[^0-9]/g, "")}?text=${encodeURIComponent(
                            `Hi ${customer.customer_name}, thank you for visiting us. We'd appreciate a quick Google review. Here's our review link: ${store.getCurrentUser()?.google_review_link || ""}`
                          )}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={() => handleMarkSent(customer)}
                        >
                          <Button size="sm" variant="outline" className="h-8 w-8 p-0 cursor-pointer" title="Send WhatsApp">
                            <span className="text-[11px] font-bold text-emerald-500">WA</span>
                          </Button>
                        </a>
                      )}
                      <Button
                        size="sm"
                        variant="primary"
                        onClick={() => handleMarkSent(customer)}
                        className="h-8 text-xs font-semibold"
                      >
                        Sent
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-10 text-center space-y-3">
                <Users className="h-8 w-8 text-muted-foreground/50" />
                <p className="text-xs text-muted-foreground leading-relaxed">All customers have been contacted! Good job.</p>
                <Link href="/dashboard/customers">
                  <Button size="sm" variant="outline" className="h-8 text-xs font-semibold">
                    Add Customers
                  </Button>
                </Link>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Reviews feed */}
      <Card className="shadow-xs">
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle className="text-base font-bold">Recent Customer Reviews</CardTitle>
            <CardDescription className="text-xs">Direct feedback collected from your customers</CardDescription>
          </div>
          <Link href="/dashboard/reply-generator" className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1">
            Reply Assistant
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </CardHeader>
        <CardContent className="px-6">
          {reviews.length > 0 ? (
            <div className="divide-y divide-border/40 space-y-5">
              {reviews.map((rev) => {
                const isNegative = rev.rating <= 3;
                return (
                  <div key={rev.id} className="pt-4 first:pt-0">
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-foreground">{rev.customer_name}</span>
                        <span className="text-xs text-muted-foreground">
                          {new Date(rev.created_at).toLocaleDateString()}
                        </span>
                      </div>
                      
                      {/* Rating stars and Warning alert badge */}
                      <div className="flex items-center gap-2">
                        <div className="flex text-amber-400">
                          {[...Array(5)].map((_, i) => (
                            <Star 
                              key={i} 
                              className={`h-3.5 w-3.5 ${
                                i < rev.rating ? "fill-current" : "text-neutral-200 dark:text-neutral-700"
                              }`} 
                            />
                          ))}
                        </div>
                        {isNegative && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-500/10 text-rose-500 border border-rose-500/20 animate-warning-pulse">
                            <AlertTriangle className="h-3 w-3" />
                            Negative Rating Alert
                          </span>
                        )}
                      </div>
                    </div>

                    <p className="text-sm text-muted-foreground leading-relaxed mb-3">
                      "{rev.review_text}"
                    </p>

                    <div className="flex items-center justify-between flex-wrap gap-2">
                      <span className="text-xs">
                        {rev.ai_reply ? (
                          <span className="text-emerald-600 dark:text-emerald-400 font-semibold flex items-center gap-1.5">
                            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                            Replied using AI Recommendation
                          </span>
                        ) : (
                          <span className="text-muted-foreground flex items-center gap-1.5">
                            <span className="h-1.5 w-1.5 rounded-full bg-zinc-400" />
                            No response posted yet
                          </span>
                        )}
                      </span>
                      
                      <Link 
                        href={`/dashboard/reply-generator?review=${encodeURIComponent(rev.review_text)}&rating=${rev.rating}&name=${encodeURIComponent(rev.customer_name)}&id=${rev.id}`}
                      >
                        <Button 
                          size="sm" 
                          variant={isNegative ? "destructive" : "outline"} 
                          className="h-8 text-xs font-semibold"
                        >
                          {isNegative ? "De-escalate with AI" : "Review & AI Reply"}
                        </Button>
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-12 text-center space-y-3">
              <MessageSquare className="h-10 w-10 text-muted-foreground/30" />
              <p className="text-sm font-semibold text-foreground">No customer reviews loaded</p>
              <p className="text-xs text-muted-foreground leading-relaxed max-w-xs mx-auto">
                Once customers start rating your business on Google, their reviews will appear here.
              </p>
              <Link href="/dashboard/reply-generator">
                <Button size="sm" variant="outline" className="h-9 text-xs font-semibold">
                  Open AI Reply Sandbox
                </Button>
              </Link>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
