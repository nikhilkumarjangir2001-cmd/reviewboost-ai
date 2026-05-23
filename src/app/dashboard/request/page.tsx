"use client";

import React, { useState, useEffect } from "react";
import { 
  Send, 
  Copy, 
  Check, 
  Smartphone, 
  Users, 
  Link as LinkIcon,
  MessageSquare,
  RefreshCw,
  Plus
} from "lucide-react";
import { store, Customer, UserProfile } from "@/lib/store";
import { useToast } from "@/components/ui/Toast";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";

export default function ReviewRequestHub() {
  const { toast } = useToast();

  // State
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [selectedCustomerId, setSelectedCustomerId] = useState("");
  const [customName, setCustomName] = useState("");
  const [customPhone, setCustomPhone] = useState("");
  const [customEmail, setCustomEmail] = useState("");
  
  const [activeTab, setActiveTab] = useState<"whatsapp" | "sms">("whatsapp");
  const [copied, setCopied] = useState(false);
  const [loading, setLoading] = useState(true);

  // Template contents
  const [whatsappTemplate, setWhatsappTemplate] = useState(
    "Hi [Customer Name], thank you for visiting [Business Name]. We would appreciate a quick Google review of your experience. Here is the link: [Review Link]"
  );
  
  const [smsTemplate, setSmsTemplate] = useState(
    "Hi [Customer Name], thanks for choosing [Business Name]! Could you leave us a quick review on Google? [Review Link]"
  );

  const loadData = async () => {
    try {
      const currentUser = store.getCurrentUser();
      if (!currentUser) return;

      const [fetchedProfile, fetchedCustomers] = await Promise.all([
        store.getBusinessSettings(currentUser.uid),
        store.getCustomers(currentUser.uid)
      ]);

      setProfile(fetchedProfile);
      // Keep only pending or all customers for selecting
      setCustomers(fetchedCustomers);
    } catch (err) {
      toast("Error loading settings or customer data", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Prefill details on selection change
  useEffect(() => {
    if (selectedCustomerId) {
      const selected = customers.find(c => c.id === selectedCustomerId);
      if (selected) {
        setCustomName(selected.customer_name);
        setCustomPhone(selected.phone || "");
        setCustomEmail(selected.email || "");
      }
    } else {
      setCustomName("");
      setCustomPhone("");
      setCustomEmail("");
    }
  }, [selectedCustomerId, customers]);

  const getReviewLink = () => {
    return profile?.google_review_link || "https://search.google.com/local/writereview?placeid=setup-in-settings";
  };

  // Compile template tags to final preview message
  const compileTemplate = (template: string) => {
    let msg = template;
    msg = msg.replace(/\[Customer Name\]/g, customName || "Customer");
    msg = msg.replace(/\[Business Name\]/g, profile?.business_name || "our business");
    msg = msg.replace(/\[Review Link\]/g, getReviewLink());
    return msg;
  };

  const currentMessage = activeTab === "whatsapp" 
    ? compileTemplate(whatsappTemplate) 
    : compileTemplate(smsTemplate);

  const handleCopyMessage = () => {
    navigator.clipboard.writeText(currentMessage);
    setCopied(true);
    toast("Review request message copied to clipboard!");
    setTimeout(() => setCopied(false), 2000);
  };

  const handleMarkAsSent = async () => {
    if (selectedCustomerId) {
      try {
        await store.updateCustomer(selectedCustomerId, { review_sent: true });
        toast("Customer review request marked as sent");
        // Reload details
        loadData();
      } catch (err) {
        toast("Failed to update customer state", "error");
      }
    } else {
      toast("Select a saved customer from list to track sent state", "info");
    }
  };

  const getCleanPhone = () => {
    return customPhone.replace(/[^0-9+]/g, "");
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

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Target Audience selection Card */}
      <Card className="lg:col-span-1 shadow-xs">
        <CardHeader>
          <CardTitle className="text-base font-bold">1. Select Recipient</CardTitle>
          <CardDescription className="text-xs">Choose an existing customer or write custom details</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1.5">
              Select Saved Customer
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-muted-foreground pointer-events-none">
                <Users className="h-4 w-4" />
              </span>
              <select
                value={selectedCustomerId}
                onChange={(e) => setSelectedCustomerId(e.target.value)}
                className="block w-full pl-9 pr-3 py-2 border border-border bg-input rounded-md text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring transition-all cursor-pointer"
              >
                <option value="">-- Manual Entry / Custom Recipient --</option>
                {customers.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.customer_name} ({c.review_sent ? "Sent" : "Pending"})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="border-t border-border/40 my-4 pt-4 space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Recipient Details</h4>
            
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">Customer Name</label>
              <input
                type="text"
                placeholder="e.g. Sarah Jenkins"
                value={customName}
                onChange={(e) => {
                  setSelectedCustomerId("");
                  setCustomName(e.target.value);
                }}
                className="block w-full px-3 py-2 border border-border bg-input rounded-md text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring transition-all"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">Phone Number</label>
              <input
                type="tel"
                placeholder="e.g. +1 (555) 123-4567"
                value={customPhone}
                onChange={(e) => {
                  setSelectedCustomerId("");
                  setCustomPhone(e.target.value);
                }}
                className="block w-full px-3 py-2 border border-border bg-input rounded-md text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring transition-all"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">Email Address</label>
              <input
                type="email"
                placeholder="e.g. sarah@example.com"
                value={customEmail}
                onChange={(e) => {
                  setSelectedCustomerId("");
                  setCustomEmail(e.target.value);
                }}
                className="block w-full px-3 py-2 border border-border bg-input rounded-md text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring transition-all"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Campaign customizer / builder */}
      <Card className="lg:col-span-2 shadow-xs">
        <CardHeader className="pb-3 border-b border-border/40">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-base font-bold">2. Compose & Send Review Request</CardTitle>
              <CardDescription className="text-xs">Select your outreach channel and edit template variables</CardDescription>
            </div>
            
            {/* Active Channel Toggle Tabs */}
            <div className="inline-flex rounded-lg border border-border bg-card p-0.5">
              <button
                onClick={() => setActiveTab("whatsapp")}
                className={`flex items-center gap-1.5 rounded-md px-3 py-1 text-xs font-semibold cursor-pointer transition-all ${
                  activeTab === "whatsapp" ? "bg-muted text-foreground" : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <MessageSquare className="h-3.5 w-3.5" />
                WhatsApp
              </button>
              <button
                onClick={() => setActiveTab("sms")}
                className={`flex items-center gap-1.5 rounded-md px-3 py-1 text-xs font-semibold cursor-pointer transition-all ${
                  activeTab === "sms" ? "bg-muted text-foreground" : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <Smartphone className="h-3.5 w-3.5" />
                SMS
              </button>
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-5 pt-4">
          {/* Active Review link banner */}
          <div className="flex items-center gap-3 p-3 bg-muted/40 rounded-lg border border-border text-xs">
            <LinkIcon className="h-4 w-4 text-indigo-500 flex-shrink-0" />
            <div className="min-w-0 flex-1">
              <p className="font-semibold text-foreground">Google Review Link Destination</p>
              <p className="text-muted-foreground truncate">{getReviewLink()}</p>
            </div>
            {profile?.google_review_link ? (
              <span className="text-[10px] font-bold text-emerald-500 bg-emerald-500/10 px-2 py-0.5 rounded-full">Configured</span>
            ) : (
              <span className="text-[10px] font-bold text-amber-500 bg-amber-500/10 px-2 py-0.5 rounded-full">Default Mock link</span>
            )}
          </div>

          {/* Template editor */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-xs font-bold text-muted-foreground uppercase tracking-wider">
                Edit Template Content
              </label>
              <span className="text-[10px] text-muted-foreground">Supported tags: <code>[Customer Name]</code>, <code>[Business Name]</code>, <code>[Review Link]</code></span>
            </div>
            {activeTab === "whatsapp" ? (
              <textarea
                rows={3}
                value={whatsappTemplate}
                onChange={(e) => setWhatsappTemplate(e.target.value)}
                className="block w-full px-3 py-2 border border-border bg-input rounded-md text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring transition-all resize-none"
              />
            ) : (
              <textarea
                rows={3}
                value={smsTemplate}
                onChange={(e) => setSmsTemplate(e.target.value)}
                className="block w-full px-3 py-2 border border-border bg-input rounded-md text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring transition-all resize-none"
              />
            )}
          </div>

          {/* Live Preview compilation box */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-muted-foreground uppercase tracking-wider">
              Outbox Message Live Preview
            </label>
            <div className="relative rounded-lg border border-border bg-card p-4 text-sm text-foreground whitespace-pre-wrap leading-relaxed shadow-inner min-h-[90px] border-l-4 border-l-indigo-500">
              {currentMessage}
            </div>
          </div>

          {/* Action triggers */}
          <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-border/40">
            <div className="flex gap-2">
              <Button variant="outline" className="h-10 text-xs font-semibold gap-1.5" onClick={handleCopyMessage}>
                {copied ? <Check className="h-4 w-4 text-emerald-500" /> : <Copy className="h-4 w-4" />}
                Copy Message
              </Button>

              {selectedCustomerId && (
                <Button variant="outline" className="h-10 text-xs font-semibold" onClick={handleMarkAsSent}>
                  Mark Request as Sent
                </Button>
              )}
            </div>

            {activeTab === "whatsapp" ? (
              <a
                href={customPhone ? `https://wa.me/${getCleanPhone()}?text=${encodeURIComponent(currentMessage)}` : `https://web.whatsapp.com/send?text=${encodeURIComponent(currentMessage)}`}
                target="_blank"
                rel="noopener noreferrer"
                onClick={selectedCustomerId ? handleMarkAsSent : undefined}
                className="inline-flex h-10 items-center justify-center rounded-md bg-emerald-600 text-white hover:bg-emerald-500 px-5 text-sm font-semibold transition-colors cursor-pointer shadow-xs gap-1.5"
              >
                Send via WhatsApp
                <Send className="h-4 w-4" />
              </a>
            ) : (
              <a
                href={`sms:${getCleanPhone()}?body=${encodeURIComponent(currentMessage)}`}
                onClick={selectedCustomerId ? handleMarkAsSent : undefined}
                className="inline-flex h-10 items-center justify-center rounded-md bg-indigo-600 text-white hover:bg-indigo-500 px-5 text-sm font-semibold transition-colors cursor-pointer shadow-xs gap-1.5"
              >
                Send via SMS
                <Smartphone className="h-4 w-4" />
              </a>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
