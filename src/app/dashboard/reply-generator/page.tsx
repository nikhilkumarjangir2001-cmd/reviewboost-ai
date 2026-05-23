"use client";

import React, { useState, useEffect, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { 
  Sparkles, 
  Copy, 
  Check, 
  Star, 
  AlertTriangle, 
  ArrowRight, 
  RotateCw, 
  Save, 
  MessageSquare,
  BookOpen,
  ArrowUpRight
} from "lucide-react";
import { store, Review, UserProfile } from "@/lib/store";
import { useToast } from "@/components/ui/Toast";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Alert } from "@/components/ui/Alert";

function ReplyGeneratorContent() {
  const { toast } = useToast();
  const searchParams = useSearchParams();
  const router = useRouter();

  // Settings / Profile
  const [profile, setProfile] = useState<UserProfile | null>(null);

  // Form State
  const [reviewId, setReviewId] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [rating, setRating] = useState(5);
  const [reviewText, setReviewText] = useState("");
  
  // AI Outputs
  const [aiReplies, setAiReplies] = useState<{
    professional: string;
    friendly: string;
    seo: string;
  } | null>(null);
  
  const [activeTab, setActiveTab] = useState<"professional" | "friendly" | "seo">("professional");
  const [isLoading, setIsLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [saving, setSaving] = useState(false);

  // Database list (recent reviews that need replies)
  const [reviewsList, setReviewsList] = useState<Review[]>([]);
  const [listLoading, setListLoading] = useState(true);

  const loadData = async () => {
    try {
      const currentUser = store.getCurrentUser();
      if (!currentUser) return;

      const [fetchedProfile, fetchedReviews] = await Promise.all([
        store.getBusinessSettings(currentUser.uid),
        store.getReviews(currentUser.uid)
      ]);

      setProfile(fetchedProfile);
      setReviewsList(fetchedReviews);
    } catch (err) {
      toast("Error loading dashboard reviews", "error");
    } finally {
      setListLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Pre-fill from URL queries if available
  useEffect(() => {
    const textParam = searchParams.get("review");
    const ratingParam = searchParams.get("rating");
    const nameParam = searchParams.get("name");
    const idParam = searchParams.get("id");

    if (textParam) setReviewText(decodeURIComponent(textParam));
    if (ratingParam) setRating(parseInt(ratingParam, 10));
    if (nameParam) setCustomerName(decodeURIComponent(nameParam));
    if (idParam) setReviewId(idParam);
    
    // Clear URL queries so refreshing doesn't lock values
    if (textParam || ratingParam || nameParam || idParam) {
      // Create empty url
      router.replace("/dashboard/reply-generator");
    }
  }, [searchParams]);

  // Trigger AI Generation
  const handleGenerateReply = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!reviewText) {
      toast("Please paste or write a review to generate replies", "error");
      return;
    }

    setIsLoading(true);
    setAiReplies(null);

    try {
      const res = await fetch("/api/generate-reply", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          reviewText,
          rating,
          businessName: profile?.business_name || "our business",
          businessCategory: profile?.google_place_id ? "Services" : "Cafe & Bakery", // Categories prefilled or dynamic
        }),
      });

      const data = await res.json();
      if (res.ok) {
        setAiReplies(data);
        // Default to SEO for positive ratings, professional for negative
        setActiveTab(rating <= 3 ? "professional" : "seo");
        toast("AI replies generated successfully!");
      } else {
        throw new Error(data.error || "Generation request failed");
      }
    } catch (err: any) {
      toast(err.message || "Failed to generate AI replies", "error");
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopy = () => {
    if (!aiReplies) return;
    const textToCopy = aiReplies[activeTab];
    navigator.clipboard.writeText(textToCopy);
    setCopied(true);
    toast(`${activeTab.toUpperCase()} response copied to clipboard!`);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSaveToDatabase = async () => {
    if (!aiReplies) return;
    
    const currentUser = store.getCurrentUser();
    if (!currentUser) return;

    setSaving(true);
    try {
      if (reviewId) {
        // Update existing review document
        await store.updateReviewReply(reviewId, aiReplies);
        toast("AI replies saved to database!");
      } else {
        // Create a new review record in database
        const newRev = await store.addReview({
          customer_name: customerName || "Anonymous Customer",
          review_text: reviewText,
          rating,
          ai_reply: aiReplies,
          created_at: new Date().toISOString(),
          user_id: currentUser.uid,
        });
        setReviewId(newRev.id);
        toast("New review saved with AI replies!");
      }
      loadData();
    } catch (err) {
      toast("Error saving reply metadata", "error");
    } finally {
      setSaving(false);
    }
  };

  const handleSelectReview = (rev: Review) => {
    setReviewId(rev.id);
    setCustomerName(rev.customer_name);
    setRating(rev.rating);
    setReviewText(rev.review_text);
    if (rev.ai_reply) {
      setAiReplies(rev.ai_reply);
      setActiveTab(rev.rating <= 3 ? "professional" : "seo");
    } else {
      setAiReplies(null);
    }
    toast(`Loaded review from ${rev.customer_name}`);
  };

  const isNegative = rating <= 3;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Column 1: Database of recent reviews */}
      <Card className="lg:col-span-1 shadow-xs max-h-[80vh] overflow-y-auto">
        <CardHeader className="pb-3 border-b border-border/40">
          <CardTitle className="text-base font-bold flex items-center gap-2">
            <BookOpen className="h-5 w-5 text-indigo-500" />
            Reviews Feed
          </CardTitle>
          <CardDescription className="text-xs">Select a review from the database to draft replies</CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          {listLoading ? (
            <div className="p-6 flex justify-center">
              <svg className="animate-spin h-6 w-6 text-indigo-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
              </svg>
            </div>
          ) : reviewsList.length > 0 ? (
            <div className="divide-y divide-border/40">
              {reviewsList.map((rev) => (
                <div
                  key={rev.id}
                  onClick={() => handleSelectReview(rev)}
                  className={`p-4 text-left cursor-pointer transition-all hover:bg-muted/30 select-none ${
                    reviewId === rev.id ? "bg-muted/50 border-l-4 border-l-primary" : ""
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-bold text-foreground truncate max-w-[120px]">{rev.customer_name}</span>
                    <span className="flex text-amber-400">
                      {[...Array(rev.rating)].map((_, i) => (
                        <Star key={i} className="h-3 w-3 fill-current" />
                      ))}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed">
                    "{rev.review_text}"
                  </p>
                  <div className="flex items-center justify-between mt-2">
                    <span className="text-[10px] text-muted-foreground">
                      {new Date(rev.created_at).toLocaleDateString()}
                    </span>
                    {rev.ai_reply ? (
                      <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold">Replied</span>
                    ) : (
                      <span className="text-[10px] text-rose-500 font-semibold flex items-center gap-0.5">
                        Pending <ArrowUpRight className="h-3 w-3" />
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-8 text-center text-xs text-muted-foreground leading-relaxed">
              No customer reviews found. Create a custom mock review below to experiment!
            </div>
          )}
        </CardContent>
      </Card>

      {/* Column 2: Generator inputs and outputs */}
      <div className="lg:col-span-2 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Inputs Section */}
          <Card className="shadow-xs flex flex-col justify-between">
            <CardHeader className="pb-3 border-b border-border/40">
              <CardTitle className="text-base font-bold">1. Review Details</CardTitle>
              <CardDescription className="text-xs">Paste user comments to configure prompts</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 pt-4 flex-1">
              <div>
                <label className="block text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1">
                  Customer Name
                </label>
                <input
                  type="text"
                  placeholder="Anonymous Customer"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="block w-full px-3 py-1.5 border border-border bg-input rounded-md text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-ring transition-all"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1.5 flex items-center justify-between">
                  Star Rating Score
                  <span className="font-mono text-xs font-bold text-amber-500">{rating} Stars</span>
                </label>
                {/* Rating Button selectors */}
                <div className="flex gap-1.5">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      className={`flex-1 h-9 rounded-lg border flex items-center justify-center transition-all cursor-pointer ${
                        rating === star
                          ? "bg-amber-500/10 border-amber-500/30 text-amber-500 shadow-xs"
                          : "border-border bg-input text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      <Star className={`h-4.5 w-4.5 ${rating >= star ? "fill-current" : ""}`} />
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1">
                  Review Text
                </label>
                <textarea
                  rows={4}
                  required
                  placeholder="Paste the customer's Google review comment here..."
                  value={reviewText}
                  onChange={(e) => setReviewText(e.target.value)}
                  className="block w-full px-3 py-2 border border-border bg-input rounded-md text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-ring transition-all resize-none"
                />
              </div>

              <Button
                className="w-full h-10 gap-1.5 shadow-sm mt-2"
                onClick={handleGenerateReply}
                isLoading={isLoading}
              >
                <Sparkles className="h-4 w-4" />
                Generate AI Response
              </Button>
            </CardContent>
          </Card>

          {/* AI Outputs Section */}
          <Card className="shadow-xs flex flex-col">
            <CardHeader className="pb-3 border-b border-border/40">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-base font-bold">2. AI Recommendations</CardTitle>
                  <CardDescription className="text-xs">Select target voice copy</CardDescription>
                </div>
                
                {aiReplies && (
                  <button
                    onClick={() => handleGenerateReply()}
                    className="p-1.5 rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground transition-colors cursor-pointer"
                    title="Regenerate responses"
                  >
                    <RotateCw className="h-4 w-4" />
                  </button>
                )}
              </div>
            </CardHeader>
            <CardContent className="p-4 flex-1 flex flex-col justify-between">
              {isLoading ? (
                /* Sleek Loading Skeleton */
                <div className="flex-1 flex flex-col justify-center space-y-4 py-8">
                  <div className="h-4 bg-muted animate-pulse rounded-md w-3/4 mx-auto" />
                  <div className="h-4 bg-muted animate-pulse rounded-md w-5/6 mx-auto" />
                  <div className="h-4 bg-muted animate-pulse rounded-md w-2/3 mx-auto" />
                  <div className="h-10 w-24 bg-muted animate-pulse rounded-lg mx-auto mt-6" />
                </div>
              ) : aiReplies ? (
                <div className="flex-1 flex flex-col justify-between">
                  {/* Selectors tabs */}
                  <div className="inline-flex w-full rounded-lg border border-border bg-card p-0.5 mb-4">
                    <button
                      onClick={() => setActiveTab("professional")}
                      className={`flex-1 rounded-md py-1.5 text-xs font-semibold cursor-pointer transition-all ${
                        activeTab === "professional" ? "bg-muted text-foreground" : "text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      Professional
                    </button>
                    <button
                      onClick={() => setActiveTab("friendly")}
                      className={`flex-1 rounded-md py-1.5 text-xs font-semibold cursor-pointer transition-all ${
                        activeTab === "friendly" ? "bg-muted text-foreground" : "text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      Friendly
                    </button>
                    <button
                      onClick={() => setActiveTab("seo")}
                      className={`flex-1 rounded-md py-1.5 text-xs font-semibold cursor-pointer transition-all ${
                        activeTab === "seo" ? "bg-muted text-foreground" : "text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      SEO-Optimized
                    </button>
                  </div>

                  {/* Active response text preview */}
                  <div className="flex-1 rounded-lg border border-border bg-muted/30 p-4 text-xs text-foreground whitespace-pre-wrap leading-relaxed shadow-inner mb-4 overflow-y-auto max-h-[220px]">
                    {aiReplies[activeTab]}
                  </div>

                  {/* Save/Copy actions */}
                  <div className="flex gap-2">
                    <Button variant="outline" className="flex-1 h-9 text-xs gap-1.5 font-semibold" onClick={handleCopy}>
                      {copied ? <Check className="h-4 w-4 text-emerald-500" /> : <Copy className="h-4 w-4" />}
                      Copy Reply
                    </Button>
                    <Button variant="primary" className="flex-1 h-9 text-xs gap-1.5 font-semibold" onClick={handleSaveToDatabase} isLoading={saving}>
                      <Save className="h-4 w-4" />
                      Save Response
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="flex-1 flex flex-col items-center justify-center py-16 text-center space-y-3">
                  <MessageSquare className="h-12 w-12 text-muted-foreground/30 animate-bounce duration-1000" />
                  <p className="text-sm font-semibold text-foreground">Awaiting Input</p>
                  <p className="text-xs text-muted-foreground leading-relaxed max-w-xs mx-auto">
                    Fill in the review details on the left, or select a customer review from the sidebar, then click Generate.
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Negative Review Alert Box (Star rating <=3) */}
        {isNegative && reviewText && (
          <Alert 
            variant="warning" 
            pulseBorder 
            title="Critical: Low Star Review Alert System Activated!"
            className="shadow-sm border-l-4 border-l-rose-500"
          >
            <div className="space-y-2 mt-1">
              <p className="text-xs leading-relaxed text-amber-900/80 dark:text-amber-200/80">
                A review with <strong>{rating} Stars</strong> has been detected. Lower scores impact your local search profile rating and client conversions.
              </p>
              <div className="pt-2">
                <h6 className="font-bold text-xs text-foreground">Suggested De-escalation Strategy:</h6>
                <ul className="list-disc list-inside text-xs space-y-0.5 mt-1 opacity-90 pl-1">
                  <li><strong>Acknowledge & Apologize:</strong> Express validation immediately.</li>
                  <li><strong>Resolve Offline:</strong> Never argue in public. Offer support contact support@{profile?.business_name.toLowerCase().replace(/[^a-z]/g, "") || "yourbusiness"}.com.</li>
                  <li><strong>Avoid SEO Keywords:</strong> Do not optimize keywords for negative reviews, to prevent Google from indexing them for bad search queries! (Use the <em>Professional</em> or <em>Friendly</em> replies instead).</li>
                </ul>
              </div>
            </div>
          </Alert>
        )}
      </div>
    </div>
  );
}

export default function ReplyGeneratorPage() {
  return (
    <Suspense fallback={
      <div className="flex h-[60vh] items-center justify-center">
        <svg className="animate-spin h-8 w-8 text-indigo-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
        </svg>
      </div>
    }>
      <ReplyGeneratorContent />
    </Suspense>
  );
}
