"use client";

import React, { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { 
  Plus, 
  Search, 
  Trash2, 
  Edit2, 
  Download, 
  Check, 
  Clock, 
  UserPlus,
  Filter,
  ChevronLeft,
  ChevronRight
} from "lucide-react";
import { store, Customer } from "@/lib/store";
import { useToast } from "@/components/ui/Toast";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { exportToCSV } from "@/lib/utils";

function CustomersContent() {
  const { toast } = useToast();
  const searchParams = useSearchParams();

  // State
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "sent" | "pending">("all");

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  // Modals state
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);

  // Form inputs
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [customerSent, setCustomerSent] = useState(false);

  // Load Customers
  const loadCustomers = async () => {
    try {
      const currentUser = store.getCurrentUser();
      if (!currentUser) return;
      
      const fetched = await store.getCustomers(currentUser.uid);
      setCustomers(fetched);
    } catch (err) {
      toast("Error fetching customer list", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCustomers();
  }, []);

  // Open Add modal if url contains ?action=add
  useEffect(() => {
    if (searchParams.get("action") === "add" && !loading) {
      openAddModal();
    }
  }, [searchParams, loading]);

  const openAddModal = () => {
    setCustomerName("");
    setCustomerPhone("");
    setCustomerEmail("");
    setCustomerSent(false);
    setIsAddModalOpen(true);
  };

  const openEditModal = (customer: Customer) => {
    setSelectedCustomer(customer);
    setCustomerName(customer.customer_name);
    setCustomerPhone(customer.phone);
    setCustomerEmail(customer.email);
    setCustomerSent(customer.review_sent);
    setIsEditModalOpen(true);
  };

  const handleAddCustomer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName || (!customerPhone && !customerEmail)) {
      toast("Please provide customer name and at least phone or email", "error");
      return;
    }

    const currentUser = store.getCurrentUser();
    if (!currentUser) return;

    try {
      await store.addCustomer({
        customer_name: customerName,
        phone: customerPhone,
        email: customerEmail,
        review_sent: customerSent,
        created_at: new Date().toISOString(),
        user_id: currentUser.uid,
      });

      toast(`Customer ${customerName} added successfully`);
      setIsAddModalOpen(false);
      loadCustomers();
    } catch (err) {
      toast("Failed to add customer", "error");
    }
  };

  const handleEditCustomer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCustomer) return;
    if (!customerName || (!customerPhone && !customerEmail)) {
      toast("Name and at least phone or email are required", "error");
      return;
    }

    try {
      await store.updateCustomer(selectedCustomer.id, {
        customer_name: customerName,
        phone: customerPhone,
        email: customerEmail,
        review_sent: customerSent,
      });

      toast(`Customer record updated`);
      setIsEditModalOpen(false);
      setSelectedCustomer(null);
      loadCustomers();
    } catch (err) {
      toast("Failed to update customer", "error");
    }
  };

  const handleDeleteCustomer = async (id: string, name: string) => {
    if (!confirm(`Are you sure you want to delete ${name}?`)) return;

    try {
      await store.deleteCustomer(id);
      toast(`Customer ${name} deleted`);
      loadCustomers();
    } catch (err) {
      toast("Failed to delete customer", "error");
    }
  };

  const handleToggleSent = async (customer: Customer) => {
    try {
      const nextSent = !customer.review_sent;
      await store.updateCustomer(customer.id, { review_sent: nextSent });
      toast(nextSent ? `Request sent logged for ${customer.customer_name}` : `Request pending logged for ${customer.customer_name}`);
      loadCustomers();
    } catch (err) {
      toast("Failed to toggle status", "error");
    }
  };

  const handleExportCSV = () => {
    if (!customers.length) {
      toast("No customer data available to export", "error");
      return;
    }
    // Prepare rows for export
    const rows = customers.map(c => ({
      customer_name: c.customer_name,
      email: c.email || "N/A",
      phone: c.phone || "N/A",
      review_sent: c.review_sent,
      date_added: new Date(c.created_at).toLocaleDateString(),
    }));
    exportToCSV("ReviewBoost_Customers.csv", rows);
    toast("Customers CSV exported successfully");
  };

  // Filter and search
  const filteredCustomers = customers.filter((c) => {
    const matchesSearch =
      c.customer_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.phone.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus =
      statusFilter === "all" ||
      (statusFilter === "sent" && c.review_sent) ||
      (statusFilter === "pending" && !c.review_sent);

    return matchesSearch && matchesStatus;
  });

  // Paginated chunk
  const totalPages = Math.ceil(filteredCustomers.length / itemsPerPage) || 1;
  const paginatedCustomers = filteredCustomers.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  // Sync page index bounds
  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [totalPages, currentPage]);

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
    <div className="space-y-6">
      {/* Search and Filters Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        {/* Search Input */}
        <div className="relative flex-1 max-w-md">
          <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-muted-foreground pointer-events-none">
            <Search className="h-4 w-4" />
          </span>
          <input
            type="text"
            placeholder="Search by name, email, or phone..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="block w-full pl-9 pr-3 py-2 border border-border bg-card rounded-lg text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring transition-all placeholder:text-muted-foreground/60"
          />
        </div>

        {/* Buttons / Filters */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Status selector */}
          <div className="inline-flex rounded-lg border border-border bg-card p-0.5">
            <button
              onClick={() => setStatusFilter("all")}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold cursor-pointer transition-all ${
                statusFilter === "all" ? "bg-muted text-foreground shadow-xs" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              All ({customers.length})
            </button>
            <button
              onClick={() => setStatusFilter("sent")}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold cursor-pointer transition-all ${
                statusFilter === "sent" ? "bg-muted text-foreground shadow-xs" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Sent ({customers.filter(c => c.review_sent).length})
            </button>
            <button
              onClick={() => setStatusFilter("pending")}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold cursor-pointer transition-all ${
                statusFilter === "pending" ? "bg-muted text-foreground shadow-xs" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Pending ({customers.filter(c => !c.review_sent).length})
            </button>
          </div>

          {/* Export to CSV */}
          <Button variant="outline" className="h-9 text-xs gap-1.5 shadow-xs" onClick={handleExportCSV}>
            <Download className="h-4 w-4" />
            Export CSV
          </Button>

          {/* Add Customer Button */}
          <Button className="h-9 text-xs gap-1.5 shadow-sm" onClick={openAddModal}>
            <Plus className="h-4 w-4" />
            Add Customer
          </Button>
        </div>
      </div>

      {/* Customers Table Card */}
      <Card className="shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          {paginatedCustomers.length > 0 ? (
            <table className="min-w-full divide-y divide-border/40 text-left text-sm">
              <thead className="bg-muted/40 text-xs font-bold tracking-wider text-muted-foreground uppercase">
                <tr>
                  <th scope="col" className="px-6 py-3.5">Customer Name</th>
                  <th scope="col" className="px-6 py-3.5">Contact Details</th>
                  <th scope="col" className="px-6 py-3.5">Date Added</th>
                  <th scope="col" className="px-6 py-3.5">Outreach Status</th>
                  <th scope="col" className="px-6 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/40 bg-card">
                {paginatedCustomers.map((customer) => (
                  <tr key={customer.id} className="hover:bg-muted/10 transition-colors">
                    <td className="whitespace-nowrap px-6 py-4 font-bold text-foreground">
                      {customer.customer_name}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-col text-xs space-y-0.5 text-muted-foreground">
                        {customer.email && <span>{customer.email}</span>}
                        {customer.phone && <span className="font-mono">{customer.phone}</span>}
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-6 py-4 text-muted-foreground text-xs">
                      {new Date(customer.created_at).toLocaleDateString()}
                    </td>
                    <td className="whitespace-nowrap px-6 py-4">
                      <button
                        onClick={() => handleToggleSent(customer)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border transition-all cursor-pointer ${
                          customer.review_sent
                            ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-600 dark:text-emerald-400"
                            : "bg-rose-500/10 border-rose-500/20 text-rose-600 dark:text-rose-400"
                        }`}
                        title="Click to toggle status"
                      >
                        {customer.review_sent ? (
                          <>
                            <Check className="h-3.5 w-3.5" />
                            Request Sent
                          </>
                        ) : (
                          <>
                            <Clock className="h-3.5 w-3.5 animate-pulse" />
                            Pending
                          </>
                        )}
                      </button>
                    </td>
                    <td className="whitespace-nowrap px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => openEditModal(customer)}
                          className="rounded-lg p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground transition-colors cursor-pointer"
                          title="Edit Customer"
                        >
                          <Edit2 className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteCustomer(customer.id, customer.customer_name)}
                          className="rounded-lg p-1.5 text-muted-foreground hover:bg-rose-500/10 hover:text-rose-500 transition-colors cursor-pointer"
                          title="Delete Customer"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <div className="flex flex-col items-center justify-center py-20 text-center space-y-3 p-6 bg-card">
              <UserPlus className="h-12 w-12 text-muted-foreground/30" />
              <h3 className="text-base font-semibold text-foreground">No customers found</h3>
              <p className="text-xs text-muted-foreground leading-relaxed max-w-sm mx-auto">
                {searchTerm || statusFilter !== "all"
                  ? "We couldn't find any customers matching your current filters. Clear filters and search term to retry."
                  : "Start growing your client list! Add customers to dispatch review request campaigns."}
              </p>
              <Button size="sm" variant="outline" className="h-9 mt-2" onClick={openAddModal}>
                <Plus className="h-4 w-4 mr-1.5" /> Add First Customer
              </Button>
            </div>
          )}
        </div>

        {/* Pagination Toolbar */}
        {filteredCustomers.length > 0 && (
          <div className="flex items-center justify-between border-t border-border/40 px-6 py-4 bg-muted/20">
            <div className="text-xs text-muted-foreground">
              Showing <span className="font-semibold text-foreground">{(currentPage - 1) * itemsPerPage + 1}</span> to{" "}
              <span className="font-semibold text-foreground">
                {Math.min(currentPage * itemsPerPage, filteredCustomers.length)}
              </span>{" "}
              of <span className="font-semibold text-foreground">{filteredCustomers.length}</span> customers
            </div>
            <div className="flex items-center gap-1.5">
              <Button
                variant="outline"
                size="sm"
                className="h-8 w-8 p-0 cursor-pointer"
                onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
                disabled={currentPage === 1}
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <span className="text-xs font-semibold text-muted-foreground px-2">
                Page {currentPage} of {totalPages}
              </span>
              <Button
                variant="outline"
                size="sm"
                className="h-8 w-8 p-0 cursor-pointer"
                onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPages))}
                disabled={currentPage === totalPages}
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        )}
      </Card>

      {/* --- ADD CUSTOMER MODAL --- */}
      <Modal isOpen={isAddModalOpen} onClose={() => setIsAddModalOpen(false)} title="Add New Customer">
        <form onSubmit={handleAddCustomer} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1.5">
              Customer Name
            </label>
            <input
              type="text"
              required
              placeholder="e.g. John Doe"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              className="block w-full px-3 py-2 border border-border bg-input rounded-md text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring transition-all"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1.5">
                Phone Number
              </label>
              <input
                type="tel"
                placeholder="e.g. +1 (555) 123-4567"
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                className="block w-full px-3 py-2 border border-border bg-input rounded-md text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring transition-all"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1.5">
                Email Address
              </label>
              <input
                type="email"
                placeholder="e.g. john.doe@email.com"
                value={customerEmail}
                onChange={(e) => setCustomerEmail(e.target.value)}
                className="block w-full px-3 py-2 border border-border bg-input rounded-md text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring transition-all"
              />
            </div>
          </div>

          <div className="flex items-center gap-2 pt-2">
            <input
              type="checkbox"
              id="reviewSentAdd"
              checked={customerSent}
              onChange={(e) => setCustomerSent(e.target.checked)}
              className="rounded border-border text-primary focus:ring-ring h-4 w-4 bg-input cursor-pointer"
            />
            <label htmlFor="reviewSentAdd" className="text-xs text-muted-foreground select-none cursor-pointer">
              Mark review request invitation as already dispatched
            </label>
          </div>

          <div className="flex justify-end gap-2 pt-4 border-t border-border/40 mt-4">
            <Button type="button" variant="outline" onClick={() => setIsAddModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">
              Save Customer
            </Button>
          </div>
        </form>
      </Modal>

      {/* --- EDIT CUSTOMER MODAL --- */}
      <Modal isOpen={isEditModalOpen} onClose={() => setIsEditModalOpen(false)} title="Edit Customer Details">
        <form onSubmit={handleEditCustomer} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1.5">
              Customer Name
            </label>
            <input
              type="text"
              required
              placeholder="e.g. John Doe"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              className="block w-full px-3 py-2 border border-border bg-input rounded-md text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring transition-all"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1.5">
                Phone Number
              </label>
              <input
                type="tel"
                placeholder="e.g. +1 (555) 123-4567"
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                className="block w-full px-3 py-2 border border-border bg-input rounded-md text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring transition-all"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1.5">
                Email Address
              </label>
              <input
                type="email"
                placeholder="e.g. john.doe@email.com"
                value={customerEmail}
                onChange={(e) => setCustomerEmail(e.target.value)}
                className="block w-full px-3 py-2 border border-border bg-input rounded-md text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring transition-all"
              />
            </div>
          </div>

          <div className="flex items-center gap-2 pt-2">
            <input
              type="checkbox"
              id="reviewSentEdit"
              checked={customerSent}
              onChange={(e) => setCustomerSent(e.target.checked)}
              className="rounded border-border text-primary focus:ring-ring h-4 w-4 bg-input cursor-pointer"
            />
            <label htmlFor="reviewSentEdit" className="text-xs text-muted-foreground select-none cursor-pointer">
              Mark review request invitation as dispatched
            </label>
          </div>

          <div className="flex justify-end gap-2 pt-4 border-t border-border/40 mt-4">
            <Button type="button" variant="outline" onClick={() => setIsEditModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">
              Save Changes
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

export default function CustomersPage() {
  return (
    <Suspense fallback={
      <div className="flex h-[60vh] items-center justify-center">
        <svg className="animate-spin h-8 w-8 text-indigo-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
        </svg>
      </div>
    }>
      <CustomersContent />
    </Suspense>
  );
}
