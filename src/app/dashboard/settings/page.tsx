"use client";

import React, { useState, useEffect } from "react";
import { 
  Save, 
  Building, 
  MapPin, 
  Link2, 
  ShieldCheck, 
  Sparkles,
  CreditCard,
  Check
} from "lucide-react";
import { store, UserProfile } from "@/lib/store";
import { useToast } from "@/components/ui/Toast";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";

export default function SettingsPage() {
  const { toast } = useToast();

  // State
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Form fields
  const [businessName, setBusinessName] = useState("");
  const [email, setEmail] = useState("");
  const [googlePlaceId, setGooglePlaceId] = useState("");
  const [googleReviewLink, setGoogleReviewLink] = useState("");
  const [category, setCategory] = useState("");

  const loadSettings = async () => {
    try {
      const currentUser = store.getCurrentUser();
      if (!currentUser) return;

      const fetched = await store.getBusinessSettings(currentUser.uid);
      setProfile(fetched);

      // Pre-fill
      setBusinessName(fetched.business_name || "");
      setEmail(fetched.email || "");
      setGooglePlaceId(fetched.google_place_id || "");
      setGoogleReviewLink(fetched.google_review_link || "");
      
      // Category fallback / mock extraction
      setCategory(fetched.google_place_id ? "Services" : "Cafe & Bakery");
    } catch (err) {
      toast("Error loading settings details", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSettings();
  }, []);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;
    if (!businessName) {
      toast("Business name is required", "error");
      return;
    }

    setSaving(true);
    try {
      const updated = await store.updateBusinessSettings(profile.uid, {
        business_name: businessName,
        google_place_id: googlePlaceId,
        google_review_link: googleReviewLink,
      });

      setProfile(updated);
      toast("Business settings saved successfully!");
    } catch (err) {
      toast("Failed to save settings details", "error");
    } finally {
      setSaving(false);
    }
  };

  const handleUpgradePlan = async (targetPlan: UserProfile["plan"]) => {
    if (!profile) return;
    if (profile.plan === targetPlan) return;

    try {
      const updated = await store.updateBusinessSettings(profile.uid, {
        plan: targetPlan,
      });
      setProfile(updated);
      toast(`Successfully switched plan to ${targetPlan.toUpperCase()}!`);
    } catch (err) {
      toast("Failed to update subscription tier", "error");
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

  const plans = [
    {
      id: "starter" as const,
      name: "Starter",
      price: "$29",
      period: "mo",
      description: "Basic review request message campaigns",
      features: [
        "Request link generator",
        "SMS & WhatsApp templates",
        "Up to 50 review requests/mo"
      ]
    },
    {
      id: "pro" as const,
      name: "Pro",
      price: "$79",
      period: "mo",
      description: "AI review replies and alerts automation",
      features: [
        "AI replies (Gemini API)",
        "Negative review warning alerts",
        "Full dashboard analytics",
        "Unlimited review requests"
      ],
      popular: true
    },
    {
      id: "agency" as const,
      name: "Agency",
      price: "$199",
      period: "mo",
      description: "Multi-business locations management suite",
      features: [
        "Multi-business accounts",
        "Custom branding & domain",
        "Priority API support",
        "Unlimited locations"
      ]
    }
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Profile Form Card */}
      <Card className="lg:col-span-2 shadow-xs">
        <CardHeader>
          <CardTitle className="text-base font-bold flex items-center gap-2">
            <Building className="h-5 w-5 text-indigo-500" />
            Business Profile Setup
          </CardTitle>
          <CardDescription className="text-xs">Configure your business metadata for reviews and local SEO</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSaveProfile} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1.5">
                  Business Name
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Sprout Cafe"
                  value={businessName}
                  onChange={(e) => setBusinessName(e.target.value)}
                  className="block w-full px-3 py-2 border border-border bg-input rounded-md text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring transition-all"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1.5">
                  Business Category (SEO Context)
                </label>
                <input
                  type="text"
                  placeholder="e.g. Restaurant / Bakery"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="block w-full px-3 py-2 border border-border bg-input rounded-md text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring transition-all"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 text-muted-foreground" />
                Google Place ID
              </label>
              <input
                type="text"
                placeholder="e.g. ChIJuQG3ZxlYwokR42K5sQnI8-8"
                value={googlePlaceId}
                onChange={(e) => setGooglePlaceId(e.target.value)}
                className="block w-full px-3 py-2 border border-border bg-input rounded-md text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring transition-all"
              />
              <p className="text-[10px] text-muted-foreground mt-1 leading-normal">
                Google Place ID is unique to your maps listing. It helps construct clean, direct-to-Google-review URLs automatically.
              </p>
            </div>

            <div>
              <label className="block text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                <Link2 className="h-3.5 w-3.5 text-muted-foreground" />
                Custom Google Review Link
              </label>
              <input
                type="url"
                placeholder="e.g. https://search.google.com/local/writereview?placeid=..."
                value={googleReviewLink}
                onChange={(e) => setGoogleReviewLink(e.target.value)}
                className="block w-full px-3 py-2 border border-border bg-input rounded-md text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring transition-all"
              />
              <p className="text-[10px] text-muted-foreground mt-1 leading-normal">
                Or paste your direct Google Maps review sharing URL. This link is automatically injected into WhatsApp and SMS campaigns.
              </p>
            </div>

            <div className="flex items-center gap-3 p-3 bg-muted/40 rounded-lg border border-border text-xs mt-6 leading-relaxed">
              <ShieldCheck className="h-4.5 w-4.5 text-indigo-500 flex-shrink-0" />
              <p className="text-muted-foreground">
                Your profile settings are securely stored. All review response prompts will be customized using these business fields.
              </p>
            </div>

            <div className="flex justify-end pt-4 border-t border-border/40 mt-6">
              <Button type="submit" isLoading={saving} className="gap-1.5 h-10 shadow-sm">
                <Save className="h-4 w-4" />
                Save Business Settings
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Pricing / Plan Card */}
      <Card className="lg:col-span-1 shadow-xs flex flex-col justify-between">
        <CardHeader className="pb-3 border-b border-border/40">
          <CardTitle className="text-base font-bold flex items-center gap-2">
            <CreditCard className="h-5 w-5 text-indigo-500" />
            Subscription Plan
          </CardTitle>
          <CardDescription className="text-xs">Manage tiers and billing parameters</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4 pt-4 flex-1">
          <div className="divide-y divide-border/40 space-y-4">
            {plans.map((p) => {
              const isActive = profile?.plan === p.id;
              return (
                <div 
                  key={p.id} 
                  className={`pt-4 first:pt-0 flex flex-col justify-between p-3.5 rounded-lg border transition-all ${
                    isActive 
                      ? "border-indigo-500 bg-indigo-500/5 dark:bg-indigo-500/10" 
                      : "border-border bg-card"
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <h4 className="text-sm font-bold text-foreground flex items-center gap-1.5">
                        {p.name} Plan
                        {isActive && (
                          <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full text-[9px] font-bold bg-indigo-500 text-white leading-none">
                            Active
                          </span>
                        )}
                      </h4>
                      <span className="text-sm font-extrabold text-foreground">{p.price}<span className="text-[10px] text-muted-foreground font-semibold">/{p.period}</span></span>
                    </div>
                    <p className="text-[10px] text-muted-foreground mt-1 leading-normal">{p.description}</p>
                    <ul className="text-[10px] text-muted-foreground/80 space-y-0.5 mt-2.5 pl-1.5 list-disc list-inside">
                      {p.features.map((feat, i) => (
                        <li key={i}>{feat}</li>
                      ))}
                    </ul>
                  </div>
                  
                  {!isActive && (
                    <Button 
                      size="sm" 
                      variant="outline" 
                      onClick={() => handleUpgradePlan(p.id)}
                      className="mt-4 text-[11px] font-semibold h-8 w-full border-indigo-500/40 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-500 hover:text-white"
                    >
                      Switch to {p.name}
                    </Button>
                  )}
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
