"use client";

import React, { useState } from "react";
import Link from "next/link";
import { 
  ArrowRight, 
  Check, 
  Star, 
  MessageSquare, 
  TrendingUp, 
  ShieldAlert, 
  Smartphone, 
  Zap,
  Globe,
  Sparkles,
  HelpCircle,
  ChevronDown
} from "lucide-react";
import ThemeToggle from "@/components/ThemeToggle";

interface FAQItem {
  question: string;
  answer: string;
}

export default function LandingPage() {
  const [billingPeriod, setBillingPeriod] = useState<"monthly" | "annually">("monthly");
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  const toggleFaq = (index: number) => {
    setOpenFaq(openFaq === index ? null : index);
  };

  const faqs: FAQItem[] = [
    {
      question: "How does the AI review reply generator work?",
      answer: "ReviewBoost AI integrates with the Gemini API to analyze the sentiment and text of your customer reviews. It instantly generates three customized response options: Professional (structured and polite), Friendly (warm and casual), and SEO-Optimized (naturally embedding your local business category and keywords to boost local Google search rankings)."
    },
    {
      question: "Can I use my own Google Business review link?",
      answer: "Yes! In your dashboard settings, you can paste your Google Place ID or direct review link. ReviewBoost AI will automatically use it to construct clean, direct-to-review links for all review request messages sent via SMS, email, or WhatsApp."
    },
    {
      question: "How does the negative review alert system work?",
      answer: "If a customer submits or pastes a review rating of 3 stars or lower, the system instantly flags it with a warning badge and sends an alert. It then automatically suggests an empathetic, private recovery response designed to de-escalate the issue and resolve it offline."
    },
    {
      question: "What is the difference between the Starter, Pro, and Agency plans?",
      answer: "The Starter plan ($29/mo) includes basic review request links and dashboard tracking. The Pro plan ($79/mo) unlocks all AI review response generation tools, analytics dashboards, and negative alerts. The Agency plan ($199/mo) is designed for agencies managing multiple locations or clients, offering multi-tenant client views and reporting."
    },
    {
      question: "Is there a setup fee or a lock-in contract?",
      answer: "No, ReviewBoost AI is a subscription service billed month-to-month. You can upgrade, downgrade, or cancel your subscription at any time directly from your settings dashboard with zero fees."
    }
  ];

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground selection:bg-indigo-500/30">
      {/* Header Nav */}
      <header className="sticky top-0 z-40 w-full border-b border-border/40 bg-background/80 backdrop-blur-md">
        <div className="container mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-600 text-white shadow-md shadow-indigo-500/20">
              <Sparkles className="h-5 w-5" />
            </div>
            <span className="text-xl font-bold tracking-tight bg-gradient-to-r from-indigo-500 to-violet-600 bg-clip-text text-transparent">
              ReviewBoost AI
            </span>
          </div>

          <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-muted-foreground">
            <a href="#features" className="hover:text-foreground transition-colors">Features</a>
            <a href="#testimonials" className="hover:text-foreground transition-colors">Testimonials</a>
            <a href="#pricing" className="hover:text-foreground transition-colors">Pricing</a>
            <a href="#faq" className="hover:text-foreground transition-colors">FAQ</a>
          </nav>

          <div className="flex items-center gap-4">
            <ThemeToggle />
            <Link 
              href="/login" 
              className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
            >
              Sign In
            </Link>
            <Link
              href="/signup"
              className="inline-flex h-9 items-center justify-center rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-500 transition-colors shadow-sm cursor-pointer"
            >
              Get Started
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden pt-20 pb-16 md:pt-32 md:pb-24">
        {/* Glow Effects */}
        <div className="absolute top-1/4 left-1/2 -z-10 h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full bg-indigo-500/20 blur-3xl dark:bg-indigo-600/10" />
        <div className="absolute top-1/3 left-1/3 -z-10 h-96 w-96 -translate-x-1/2 -translate-y-1/2 rounded-full bg-violet-500/20 blur-3xl dark:bg-violet-600/10" />

        <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center">
          <div className="mx-auto max-w-3xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-500/10 px-3 py-1.5 text-xs font-semibold leading-none text-indigo-600 dark:text-indigo-400 mb-6">
              <Sparkles className="h-3.5 w-3.5" />
              Powered by Google Gemini API
            </span>
            <h1 className="text-4xl font-extrabold tracking-tight sm:text-6xl text-foreground">
              Grow Your Google Reviews
              <span className="block mt-2 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 bg-clip-text text-transparent">
                Using AI Automation
              </span>
            </h1>
            <p className="mt-6 text-lg text-muted-foreground leading-relaxed max-w-2xl mx-auto">
              Request reviews automatically via SMS and WhatsApp. Draft SEO-friendly response choices, track sentiment analytics, and turn feedback into rankings.
            </p>
            <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link
                href="/signup"
                className="inline-flex h-12 w-full sm:w-auto items-center justify-center rounded-lg bg-indigo-600 px-6 py-3 text-base font-semibold text-white hover:bg-indigo-500 transition-colors shadow-lg shadow-indigo-500/20 cursor-pointer group"
              >
                Start Free Trial
                <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-0.5 transition-transform" />
              </Link>
              <a
                href="#features"
                className="inline-flex h-12 w-full sm:w-auto items-center justify-center rounded-lg border border-border bg-card px-6 py-3 text-base font-semibold text-foreground hover:bg-muted transition-colors cursor-pointer"
              >
                See Features
              </a>
            </div>
            
            {/* Trust badge */}
            <div className="mt-8 flex items-center justify-center gap-6 text-sm text-muted-foreground">
              <span className="flex items-center gap-1"><Check className="h-4 w-4 text-emerald-500" /> No credit card required</span>
              <span className="flex items-center gap-1"><Check className="h-4 w-4 text-emerald-500" /> 14-day free trial</span>
            </div>
          </div>

          {/* Landing page Dashboard Preview */}
          <div className="mt-16 sm:mt-20 md:mt-24 relative rounded-xl border border-border/80 bg-zinc-950 p-3 shadow-2xl dark:shadow-indigo-500/5 max-w-5xl mx-auto overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-tr from-indigo-500/10 via-transparent to-purple-500/10 pointer-events-none" />
            <div className="flex items-center gap-1.5 border-b border-zinc-800 pb-3 px-2 mb-3">
              <span className="h-3 w-3 rounded-full bg-rose-500" />
              <span className="h-3 w-3 rounded-full bg-amber-500" />
              <span className="h-3 w-3 rounded-full bg-emerald-500" />
              <span className="text-[11px] text-zinc-500 font-mono ml-4">dashboard.reviewboostai.com</span>
            </div>
            <img 
              src="https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1200&q=80" 
              alt="ReviewBoost AI Dashboard Mockup" 
              className="w-full rounded-lg opacity-85 object-cover h-[350px] sm:h-[450px]"
            />
          </div>
        </div>
      </section>

      {/* Bento Grid Features Section */}
      <section id="features" className="py-24 border-t border-border/40 bg-card/20">
        <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
              Everything you need to master your online reputation
            </h2>
            <p className="mt-4 text-muted-foreground">
              Empower your local business with AI tools tailored to increase reviews, rank higher on search engines, and convert clients.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Feature 1 */}
            <div className="group relative rounded-xl border border-border bg-card p-8 shadow-sm hover:shadow-md transition-all duration-300">
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 mb-6 group-hover:scale-110 transition-transform">
                <MessageSquare className="h-6 w-6" />
              </div>
              <h3 className="text-xl font-semibold mb-2">AI Reply Assistant</h3>
              <p className="text-muted-foreground text-sm leading-relaxed">
                Paste any review and generate professional, warm, or search-optimized drafts in seconds using the Google Gemini model.
              </p>
            </div>

            {/* Feature 2 */}
            <div className="group relative rounded-xl border border-border bg-card p-8 shadow-sm hover:shadow-md transition-all duration-300">
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 mb-6 group-hover:scale-110 transition-transform">
                <Smartphone className="h-6 w-6" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Multichannel Messaging</h3>
              <p className="text-muted-foreground text-sm leading-relaxed">
                Send review prompts via WhatsApp, SMS, or Email templates with direct-click shortcuts to Google Review forms.
              </p>
            </div>

            {/* Feature 3 */}
            <div className="group relative rounded-xl border border-border bg-card p-8 shadow-sm hover:shadow-md transition-all duration-300">
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-400 mb-6 group-hover:scale-110 transition-transform">
                <ShieldAlert className="h-6 w-6" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Negative Review Alerts</h3>
              <p className="text-muted-foreground text-sm leading-relaxed">
                Instantly flag rating submissions $\le 3$ stars. Receive alerts and custom recovery messages to fix customer problems offline.
              </p>
            </div>

            {/* Feature 4 */}
            <div className="group relative rounded-xl border border-border bg-card p-8 shadow-sm hover:shadow-md transition-all duration-300 md:col-span-2">
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-violet-500/10 text-violet-600 dark:text-violet-400 mb-6 group-hover:scale-110 transition-transform">
                    <TrendingUp className="h-6 w-6" />
                  </div>
                  <h3 className="text-xl font-semibold mb-2">Analytics & Trend Reports</h3>
                  <p className="text-muted-foreground text-sm leading-relaxed max-w-md">
                    Track review count gains, response timings, conversions, and rating averages over time through stunning interactive charts.
                  </p>
                </div>
                <div className="hidden sm:block w-48 h-32 rounded-lg overflow-hidden border border-border/60 bg-zinc-950 p-2">
                  <div className="h-full w-full flex items-end gap-1.5">
                    <div className="h-1/4 w-full bg-indigo-500/40 rounded-t-sm" />
                    <div className="h-2/5 w-full bg-indigo-500/60 rounded-t-sm" />
                    <div className="h-3/5 w-full bg-indigo-500/80 rounded-t-sm" />
                    <div className="h-4/5 w-full bg-indigo-500 rounded-t-sm" />
                  </div>
                </div>
              </div>
            </div>

            {/* Feature 5 */}
            <div className="group relative rounded-xl border border-border bg-card p-8 shadow-sm hover:shadow-md transition-all duration-300">
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-pink-500/10 text-pink-600 dark:text-pink-400 mb-6 group-hover:scale-110 transition-transform">
                <Globe className="h-6 w-6" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Boost Local SEO</h3>
              <p className="text-muted-foreground text-sm leading-relaxed">
                By responding consistently with context-aware, keyword-rich replies, Google rewards your profile with higher local search map rankings.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section id="testimonials" className="py-24">
        <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-3xl font-bold tracking-tight">Loved by local business owners</h2>
            <p className="mt-4 text-muted-foreground">
              See how restaurants, clinics, contractors, and retail shops use AI to grow customer counts.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="rounded-xl border border-border bg-card p-8 shadow-xs">
              <div className="flex gap-1 mb-4 text-amber-500">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="h-4 w-4 fill-current" />
                ))}
              </div>
              <p className="text-sm text-foreground italic mb-6 leading-relaxed">
                "ReviewBoost AI has doubled our weekly review volume. Writing replies was a major chore, but the SEO option does it in 5 seconds and we've already jumped 3 spots on Google Maps!"
              </p>
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-full bg-zinc-200 flex items-center justify-center font-bold text-indigo-600">
                  MC
                </div>
                <div>
                  <h4 className="text-sm font-semibold">Mark C.</h4>
                  <p className="text-xs text-muted-foreground">Owner, The Pizza Loft</p>
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-border bg-card p-8 shadow-xs">
              <div className="flex gap-1 mb-4 text-amber-500">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="h-4 w-4 fill-current" />
                ))}
              </div>
              <p className="text-sm text-foreground italic mb-6 leading-relaxed">
                "The negative review alert has saved us twice. We were flagged on a 2-star review, quickly contacted the patient via a template recovery response, and they changed their score to a 5!"
              </p>
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-full bg-zinc-200 flex items-center justify-center font-bold text-indigo-600">
                  LH
                </div>
                <div>
                  <h4 className="text-sm font-semibold">Dr. Linda H.</h4>
                  <p className="text-xs text-muted-foreground">Founder, Bright Smile Dental</p>
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-border bg-card p-8 shadow-xs">
              <div className="flex gap-1 mb-4 text-amber-500">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="h-4 w-4 fill-current" />
                ))}
              </div>
              <p className="text-sm text-foreground italic mb-6 leading-relaxed">
                "We export our client data to CSV and manage SMS prompts with ease. Using the Whatsapp link helper, customer response rates surged from 4% to 22% in just two months."
              </p>
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-full bg-zinc-200 flex items-center justify-center font-bold text-indigo-600">
                  RJ
                </div>
                <div>
                  <h4 className="text-sm font-semibold">Robert J.</h4>
                  <p className="text-xs text-muted-foreground">Manager, Apex Auto Repair</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="py-24 border-t border-border/40 bg-card/20">
        <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-12">
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">Simple, transparent pricing</h2>
            <p className="mt-4 text-muted-foreground">
              Select the plan that fits your business. Save 20% on annual billing!
            </p>

            {/* Toggle Billing Period */}
            <div className="mt-8 flex items-center justify-center gap-3">
              <span className={`text-sm ${billingPeriod === "monthly" ? "font-semibold text-foreground" : "text-muted-foreground"}`}>
                Monthly Billing
              </span>
              <button
                type="button"
                onClick={() => setBillingPeriod(billingPeriod === "monthly" ? "annually" : "monthly")}
                className="relative inline-flex h-6 w-11 items-center rounded-full bg-indigo-600 transition-colors cursor-pointer"
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                    billingPeriod === "annually" ? "translate-x-6" : "translate-x-1"
                  }`}
                />
              </button>
              <span className={`text-sm ${billingPeriod === "annually" ? "font-semibold text-foreground" : "text-muted-foreground"}`}>
                Annual Billing <span className="text-xs font-semibold text-emerald-500 bg-emerald-500/10 px-2 py-0.5 rounded-full ml-1">Save 20%</span>
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
            {/* Starter Plan */}
            <div className="rounded-xl border border-border bg-card p-8 flex flex-col justify-between shadow-sm relative overflow-hidden">
              <div>
                <h3 className="text-lg font-bold">Starter Plan</h3>
                <p className="text-xs text-muted-foreground mt-1">Perfect for solo business owners getting started.</p>
                <div className="mt-6 flex items-baseline">
                  <span className="text-4xl font-extrabold tracking-tight">
                    ${billingPeriod === "monthly" ? "29" : "23"}
                  </span>
                  <span className="text-sm text-muted-foreground ml-1">/mo</span>
                </div>
                <div className="mt-8 space-y-4 text-sm text-muted-foreground">
                  <div className="flex items-center gap-2">
                    <Check className="h-4.5 w-4.5 text-indigo-500" />
                    <span>Basic review requests</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Check className="h-4.5 w-4.5 text-indigo-500" />
                    <span>Google review link generator</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Check className="h-4.5 w-4.5 text-indigo-500" />
                    <span>SMS & WhatsApp templates</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Check className="h-4.5 w-4.5 text-indigo-500" />
                    <span>Up to 50 review requests/mo</span>
                  </div>
                </div>
              </div>
              <Link
                href="/signup?plan=starter"
                className="mt-8 inline-flex h-10 items-center justify-center rounded-md border border-indigo-600 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-950/20 text-sm font-semibold transition-colors cursor-pointer"
              >
                Get Started
              </Link>
            </div>

            {/* Pro Plan */}
            <div className="rounded-xl border-2 border-indigo-500 bg-card p-8 flex flex-col justify-between shadow-md relative overflow-hidden">
              <div className="absolute top-0 right-0 bg-indigo-500 text-white text-xs font-semibold px-3 py-1 rounded-bl-lg">
                Most Popular
              </div>
              <div>
                <h3 className="text-lg font-bold">Pro Plan</h3>
                <p className="text-xs text-muted-foreground mt-1">Tailored for scaling businesses looking for review automation.</p>
                <div className="mt-6 flex items-baseline">
                  <span className="text-4xl font-extrabold tracking-tight">
                    ${billingPeriod === "monthly" ? "79" : "63"}
                  </span>
                  <span className="text-sm text-muted-foreground ml-1">/mo</span>
                </div>
                <div className="mt-8 space-y-4 text-sm text-muted-foreground">
                  <div className="flex items-center gap-2">
                    <Check className="h-4.5 w-4.5 text-indigo-500" />
                    <span className="text-foreground font-medium">AI review replies (Gemini)</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Check className="h-4.5 w-4.5 text-indigo-500" />
                    <span className="text-foreground font-medium">Negative review alert system</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Check className="h-4.5 w-4.5 text-indigo-500" />
                    <span className="text-foreground font-medium">Advanced dashboard analytics</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Check className="h-4.5 w-4.5 text-indigo-500" />
                    <span>Unlimited review requests</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Check className="h-4.5 w-4.5 text-indigo-500" />
                    <span>CSV export features</span>
                  </div>
                </div>
              </div>
              <Link
                href="/signup?plan=pro"
                className="mt-8 inline-flex h-10 items-center justify-center rounded-md bg-indigo-600 text-white hover:bg-indigo-500 text-sm font-semibold transition-colors cursor-pointer shadow-sm shadow-indigo-500/20"
              >
                Start 14-Day Free Trial
              </Link>
            </div>

            {/* Agency Plan */}
            <div className="rounded-xl border border-border bg-card p-8 flex flex-col justify-between shadow-sm relative overflow-hidden">
              <div>
                <h3 className="text-lg font-bold">Agency Plan</h3>
                <p className="text-xs text-muted-foreground mt-1">For multi-location setups or client marketers.</p>
                <div className="mt-6 flex items-baseline">
                  <span className="text-4xl font-extrabold tracking-tight">
                    ${billingPeriod === "monthly" ? "199" : "159"}
                  </span>
                  <span className="text-sm text-muted-foreground ml-1">/mo</span>
                </div>
                <div className="mt-8 space-y-4 text-sm text-muted-foreground">
                  <div className="flex items-center gap-2">
                    <Check className="h-4.5 w-4.5 text-indigo-500" />
                    <span className="text-foreground font-medium">Multi-business management</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Check className="h-4.5 w-4.5 text-indigo-500" />
                    <span>Custom branding & domain</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Check className="h-4.5 w-4.5 text-indigo-500" />
                    <span>Priority API support</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Check className="h-4.5 w-4.5 text-indigo-500" />
                    <span>Unlimited locations</span>
                  </div>
                </div>
              </div>
              <Link
                href="/signup?plan=agency"
                className="mt-8 inline-flex h-10 items-center justify-center rounded-md border border-indigo-600 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-950/20 text-sm font-semibold transition-colors cursor-pointer"
              >
                Contact Sales
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section id="faq" className="py-24">
        <div className="container mx-auto max-w-3xl px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold tracking-tight">Frequently Asked Questions</h2>
            <p className="mt-4 text-muted-foreground">Have questions about ReviewBoost AI? We've got answers.</p>
          </div>

          <div className="space-y-4">
            {faqs.map((faq, i) => (
              <div 
                key={i} 
                className="rounded-lg border border-border bg-card overflow-hidden transition-colors"
              >
                <button
                  onClick={() => toggleFaq(i)}
                  className="flex w-full items-center justify-between p-5 text-left font-medium text-foreground hover:bg-muted/50 transition-colors cursor-pointer"
                >
                  <span className="flex items-center gap-2.5">
                    <HelpCircle className="h-4.5 w-4.5 text-indigo-500 flex-shrink-0" />
                    {faq.question}
                  </span>
                  <ChevronDown className={`h-5 w-5 text-muted-foreground transition-transform duration-200 ${
                    openFaq === i ? "rotate-180 text-foreground" : ""
                  }`} />
                </button>
                <div 
                  className={`transition-all duration-200 ease-in-out ${
                    openFaq === i ? "max-h-60 border-t border-border/40 p-5 opacity-100" : "max-h-0 opacity-0 pointer-events-none"
                  }`}
                >
                  <p className="text-sm text-muted-foreground leading-relaxed">{faq.answer}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Call To Action */}
      <section className="py-20 bg-indigo-600 text-white relative overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 -z-10 h-[500px] w-[500px] rounded-full bg-indigo-500 blur-3xl opacity-30" />
        <div className="container mx-auto max-w-4xl text-center px-4">
          <h2 className="text-3xl font-extrabold sm:text-4xl tracking-tight">
            Ready to boost your business search rankings?
          </h2>
          <p className="mt-4 text-lg text-indigo-100 max-w-xl mx-auto leading-relaxed">
            Join hundreds of local businesses using AI response loops to secure and keep their customers' trust.
          </p>
          <div className="mt-8 flex justify-center">
            <Link
              href="/signup"
              className="inline-flex h-12 items-center justify-center rounded-lg bg-white px-8 py-3 text-base font-semibold text-indigo-600 hover:bg-indigo-50 transition-colors shadow-lg cursor-pointer"
            >
              Start Your 14-Day Free Trial
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="mt-auto border-t border-border/40 bg-card py-12">
        <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center md:flex md:items-center md:justify-between">
          <div className="flex items-center justify-center gap-2">
            <div className="flex h-6 w-6 items-center justify-center rounded bg-indigo-600 text-white">
              <Sparkles className="h-3 w-3" />
            </div>
            <span className="font-bold tracking-tight text-sm text-foreground">ReviewBoost AI</span>
          </div>
          <p className="mt-4 text-xs text-muted-foreground md:mt-0">
            &copy; {new Date().getFullYear()} ReviewBoost AI. All rights reserved. Built with Next.js, Firebase & Gemini.
          </p>
        </div>
      </footer>
    </div>
  );
}
