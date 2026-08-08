"use client";

import React, { useEffect, useState } from "react";
import {
  FaUsers,
  FaChartBar,
  FaPhone,
  FaEnvelope,
  FaGraduationCap,
  FaSearch,
  FaEdit,
  FaEye,
  FaClock,
  FaCheckCircle,
  FaTrash,
  FaCalendarDay,
} from "react-icons/fa";
import AuthWrapper from "./components/AuthWrapper";

interface Enquiry {
  _id: string;
  name: string;
  email: string;
  mobile: string;
  courseInterest: string;
  neetScore: string;
  status: "new" | "contacted" | "in-progress" | "closed";
  notes: string;
  createdAt: string;
  updatedAt: string;
}

interface Stats {
  totalEnquiries: number;
  todayEnquiries: number;
  weekEnquiries: number;
  monthEnquiries: number;
  statusStats: Record<string, number>;
  courseStats: Record<string, number>;
  recentEnquiries: Enquiry[];
}

const statusStyles: Record<string, string> = {
  new: "bg-sky-500/15 text-sky-300 border-sky-500/30",
  contacted: "bg-amber-500/15 text-amber-300 border-amber-500/30",
  "in-progress": "bg-violet-500/15 text-violet-300 border-violet-500/30",
  closed: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
};

const AdminPanel: React.FC = () => {
  const [enquiries, setEnquiries] = useState<Enquiry[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalResults, setTotalResults] = useState(0);
  const [selectedEnquiry, setSelectedEnquiry] = useState<Enquiry | null>(null);
  const [showDetails, setShowDetails] = useState(false);
  const [editingNotes, setEditingNotes] = useState(false);
  const [notes, setNotes] = useState("");

  const enquiriesPerPage = 10;

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search), 350);
    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    fetchStats();
    fetchEnquiries();
  }, [currentPage, statusFilter, debouncedSearch]);

  const fetchStats = async () => {
    try {
      const response = await fetch("/api/admin/stats", { credentials: "include" });
      const data = await response.json();
      if (!response.ok) {
        setStats(null);
        return;
      }
      setStats(data);
    } catch (error) {
      console.error("Error fetching stats:", error);
      setStats(null);
    }
  };

  const fetchEnquiries = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams({
        page: currentPage.toString(),
        limit: enquiriesPerPage.toString(),
        ...(statusFilter !== "all" && { status: statusFilter }),
        ...(debouncedSearch && { search: debouncedSearch }),
      });

      const response = await fetch(`/api/admin/enquiries?${params}`, {
        credentials: "include",
      });
      const data = await response.json();

      setEnquiries(Array.isArray(data.enquiries) ? data.enquiries : []);
      setTotalPages(data.pagination?.pages || 1);
      setTotalResults(data.pagination?.total || 0);
    } catch (error) {
      console.error("Error fetching enquiries:", error);
      setEnquiries([]);
      setTotalPages(1);
      setTotalResults(0);
    } finally {
      setLoading(false);
    }
  };

  const updateEnquiryStatus = async (id: string, status: string) => {
    try {
      const response = await fetch("/api/admin/enquiries", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ id, status }),
      });

      if (response.ok) {
        fetchEnquiries();
        fetchStats();
      }
    } catch (error) {
      console.error("Error updating status:", error);
    }
  };

  const updateEnquiryNotes = async () => {
    if (!selectedEnquiry) return;

    try {
      const response = await fetch("/api/admin/enquiries", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ id: selectedEnquiry._id, notes }),
      });

      if (response.ok) {
        setEditingNotes(false);
        fetchEnquiries();
        setSelectedEnquiry({ ...selectedEnquiry, notes });
      }
    } catch (error) {
      console.error("Error updating notes:", error);
    }
  };

  const deleteEnquiry = async (id: string) => {
    if (!confirm("Delete this enquiry? This cannot be undone.")) return;

    try {
      const response = await fetch(`/api/admin/enquiries?id=${id}`, {
        method: "DELETE",
        credentials: "include",
      });

      if (response.ok) {
        fetchEnquiries();
        fetchStats();
        if (selectedEnquiry?._id === id) {
          setShowDetails(false);
          setSelectedEnquiry(null);
        }
      }
    } catch (error) {
      console.error("Error deleting enquiry:", error);
    }
  };

  const statCards = [
    {
      label: "Total Enquiries",
      value: stats?.totalEnquiries ?? "—",
      icon: FaUsers,
      accent: "text-[#f59e0b]",
      glow: "bg-[#f59e0b]/10",
    },
    {
      label: "Today",
      value: stats?.todayEnquiries ?? "—",
      icon: FaCalendarDay,
      accent: "text-sky-400",
      glow: "bg-sky-500/10",
    },
    {
      label: "Pending",
      value: stats?.statusStats?.new ?? 0,
      icon: FaClock,
      accent: "text-amber-300",
      glow: "bg-amber-500/10",
    },
    {
      label: "Resolved",
      value: stats?.statusStats?.closed ?? 0,
      icon: FaCheckCircle,
      accent: "text-emerald-400",
      glow: "bg-emerald-500/10",
    },
  ];

  return (
    <AuthWrapper>
      <div className="relative min-h-[calc(100vh-4rem)] bg-black text-white">
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="absolute -top-24 right-0 h-72 w-72 rounded-full bg-[#f59e0b]/10 blur-[100px]" />
          <div className="absolute bottom-0 left-0 h-64 w-64 rounded-full bg-white/5 blur-[90px]" />
        </div>

        <div className="relative mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.28em] text-[#f59e0b]">
                Overview
              </p>
              <h2 className="text-3xl font-semibold tracking-tight">Dashboard</h2>
              <p className="mt-1 text-sm text-zinc-500">
                Manage student enquiries and follow-ups
              </p>
            </div>
            <div className="text-left sm:text-right">
              <p className="text-[11px] uppercase tracking-wider text-zinc-600">Last updated</p>
              <p className="text-sm text-zinc-400">{new Date().toLocaleString()}</p>
            </div>
          </div>

          <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {statCards.map((card) => (
              <div
                key={card.label}
                className="rounded-2xl border border-white/10 bg-[#0a0a0a] p-5 transition hover:border-white/20"
              >
                <div className="flex items-center gap-4">
                  <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${card.glow}`}>
                    <card.icon className={`text-lg ${card.accent}`} />
                  </div>
                  <div>
                    <p className="text-[11px] uppercase tracking-wider text-zinc-500">{card.label}</p>
                    <p className="mt-1 text-2xl font-semibold tracking-tight">{card.value}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="mb-6 rounded-2xl border border-white/10 bg-[#0a0a0a] p-4 sm:p-5">
            <div className="flex flex-col gap-3 lg:flex-row">
              <div className="relative flex-1">
                <FaSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-600 text-sm" />
                <input
                  type="text"
                  placeholder="Search by name, email, phone, course…"
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="w-full rounded-xl border border-white/10 bg-black py-3 pl-10 pr-4 text-sm text-white placeholder:text-zinc-600 outline-none transition focus:border-[#f59e0b]/40 focus:ring-2 focus:ring-[#f59e0b]/15"
                />
              </div>
              <select
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setCurrentPage(1);
                }}
                className="rounded-xl border border-white/10 bg-black px-4 py-3 text-sm text-white outline-none transition focus:border-[#f59e0b]/40 focus:ring-2 focus:ring-[#f59e0b]/15"
              >
                <option value="all">All Status</option>
                <option value="new">New</option>
                <option value="contacted">Contacted</option>
                <option value="in-progress">In Progress</option>
                <option value="closed">Closed</option>
              </select>
            </div>
          </div>

          <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#0a0a0a]">
            <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
              <div>
                <h3 className="text-sm font-semibold">Enquiries</h3>
                <p className="text-xs text-zinc-500">{totalResults} total records</p>
              </div>
              {loading && (
                <div className="h-4 w-4 animate-spin rounded-full border-2 border-white/10 border-t-[#f59e0b]" />
              )}
            </div>

            <div className="overflow-x-auto">
              <table className="min-w-full">
                <thead>
                  <tr className="border-b border-white/10 text-left text-[11px] uppercase tracking-wider text-zinc-500">
                    <th className="px-5 py-3 font-medium">Name</th>
                    <th className="px-5 py-3 font-medium">Contact</th>
                    <th className="px-5 py-3 font-medium">Course</th>
                    <th className="px-5 py-3 font-medium">Status</th>
                    <th className="px-5 py-3 font-medium">Date</th>
                    <th className="px-5 py-3 font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {enquiries.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-5 py-16 text-center">
                        <FaChartBar className="mx-auto mb-3 text-2xl text-zinc-700" />
                        <p className="text-sm text-zinc-500">No enquiries found</p>
                        <p className="mt-1 text-xs text-zinc-600">
                          New form submissions will appear here
                        </p>
                      </td>
                    </tr>
                  ) : (
                    enquiries.map((enquiry) => (
                      <tr
                        key={enquiry._id}
                        className="border-b border-white/5 transition hover:bg-white/[0.03]"
                      >
                        <td className="px-5 py-4">
                          <div className="text-sm font-medium text-white">{enquiry.name}</div>
                          {enquiry.neetScore && (
                            <div className="mt-0.5 text-xs text-zinc-500">
                              NEET: {enquiry.neetScore}
                            </div>
                          )}
                        </td>
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-2 text-sm text-zinc-300">
                            <FaEnvelope className="text-[10px] text-zinc-600" />
                            {enquiry.email}
                          </div>
                          {enquiry.mobile && (
                            <div className="mt-1 flex items-center gap-2 text-xs text-zinc-500">
                              <FaPhone className="text-[10px] text-zinc-600" />
                              {enquiry.mobile}
                            </div>
                          )}
                        </td>
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-2 text-sm text-zinc-300">
                            <FaGraduationCap className="text-zinc-600" />
                            {enquiry.courseInterest}
                          </div>
                        </td>
                        <td className="px-5 py-4">
                          <span
                            className={`inline-flex rounded-full border px-2.5 py-1 text-[11px] font-medium capitalize ${
                              statusStyles[enquiry.status] || statusStyles.new
                            }`}
                          >
                            {enquiry.status}
                          </span>
                        </td>
                        <td className="px-5 py-4 text-sm text-zinc-500">
                          {new Date(enquiry.createdAt).toLocaleDateString()}
                        </td>
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => {
                                setSelectedEnquiry(enquiry);
                                setNotes(enquiry.notes || "");
                                setEditingNotes(false);
                                setShowDetails(true);
                              }}
                              className="rounded-lg border border-white/10 p-2 text-zinc-400 transition hover:border-[#f59e0b]/40 hover:text-[#f59e0b]"
                              title="View"
                            >
                              <FaEye className="text-xs" />
                            </button>
                            <button
                              onClick={() => deleteEnquiry(enquiry._id)}
                              className="rounded-lg border border-white/10 p-2 text-zinc-400 transition hover:border-red-500/40 hover:text-red-400"
                              title="Delete"
                            >
                              <FaTrash className="text-xs" />
                            </button>
                            <select
                              value={enquiry.status}
                              onChange={(e) =>
                                updateEnquiryStatus(enquiry._id, e.target.value)
                              }
                              className="rounded-lg border border-white/10 bg-black px-2 py-1.5 text-xs text-zinc-300 outline-none focus:border-[#f59e0b]/40"
                            >
                              <option value="new">New</option>
                              <option value="contacted">Contacted</option>
                              <option value="in-progress">In Progress</option>
                              <option value="closed">Closed</option>
                            </select>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {totalPages > 1 && (
              <div className="flex flex-col gap-3 border-t border-white/10 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-xs text-zinc-500">
                  Page {currentPage} of {totalPages} · {totalResults} results
                </p>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                    disabled={currentPage === 1}
                    className="rounded-lg border border-white/10 px-3 py-1.5 text-xs text-zinc-300 transition hover:bg-white/5 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Previous
                  </button>
                  <button
                    onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                    disabled={currentPage === totalPages}
                    className="rounded-lg border border-white/10 px-3 py-1.5 text-xs text-zinc-300 transition hover:bg-white/5 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {showDetails && selectedEnquiry && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-white/10 bg-[#0a0a0a] shadow-2xl">
            <div className="sticky top-0 flex items-center justify-between border-b border-white/10 bg-[#0a0a0a]/95 px-6 py-4 backdrop-blur">
              <div>
                <h3 className="text-lg font-semibold">Enquiry Details</h3>
                <p className="text-xs text-zinc-500">{selectedEnquiry.name}</p>
              </div>
              <button
                onClick={() => setShowDetails(false)}
                className="rounded-lg border border-white/10 px-3 py-1.5 text-sm text-zinc-400 transition hover:bg-white/5 hover:text-white"
              >
                ✕
              </button>
            </div>

            <div className="space-y-6 p-6">
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {[
                  ["Name", selectedEnquiry.name],
                  ["Email", selectedEnquiry.email],
                  ["Mobile", selectedEnquiry.mobile || "Not provided"],
                  ["Course Interest", selectedEnquiry.courseInterest],
                  ["NEET Score", selectedEnquiry.neetScore || "Not provided"],
                ].map(([label, value]) => (
                  <div key={label}>
                    <p className="mb-1.5 text-[11px] uppercase tracking-wider text-zinc-500">
                      {label}
                    </p>
                    <p className="rounded-xl border border-white/10 bg-black px-3.5 py-3 text-sm text-zinc-200">
                      {value}
                    </p>
                  </div>
                ))}
                <div>
                  <p className="mb-1.5 text-[11px] uppercase tracking-wider text-zinc-500">
                    Status
                  </p>
                  <span
                    className={`inline-flex rounded-full border px-3 py-1.5 text-xs font-medium capitalize ${
                      statusStyles[selectedEnquiry.status] || statusStyles.new
                    }`}
                  >
                    {selectedEnquiry.status}
                  </span>
                </div>
              </div>

              <div>
                <p className="mb-2 text-[11px] uppercase tracking-wider text-zinc-500">Notes</p>
                {editingNotes ? (
                  <div className="space-y-3">
                    <textarea
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      rows={4}
                      className="w-full rounded-xl border border-white/10 bg-black px-3.5 py-3 text-sm text-white outline-none focus:border-[#f59e0b]/40 focus:ring-2 focus:ring-[#f59e0b]/15"
                      placeholder="Add notes about this enquiry…"
                    />
                    <div className="flex justify-end gap-2">
                      <button
                        onClick={() => {
                          setEditingNotes(false);
                          setNotes(selectedEnquiry.notes || "");
                        }}
                        className="rounded-xl border border-white/10 px-4 py-2 text-sm text-zinc-300 hover:bg-white/5"
                      >
                        Cancel
                      </button>
                      <button
                        onClick={updateEnquiryNotes}
                        className="rounded-xl bg-[#f59e0b] px-4 py-2 text-sm font-semibold text-black hover:bg-[#fbbf24]"
                      >
                        Save Notes
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <p className="min-h-20 rounded-xl border border-white/10 bg-black px-3.5 py-3 text-sm text-zinc-300">
                      {selectedEnquiry.notes || "No notes added yet."}
                    </p>
                    <button
                      onClick={() => setEditingNotes(true)}
                      className="inline-flex items-center gap-2 text-sm font-medium text-[#f59e0b] hover:text-[#fbbf24]"
                    >
                      <FaEdit />
                      Edit Notes
                    </button>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 gap-4 border-t border-white/10 pt-6 md:grid-cols-2">
                <div>
                  <p className="mb-1.5 text-[11px] uppercase tracking-wider text-zinc-500">
                    Created
                  </p>
                  <p className="rounded-xl border border-white/10 bg-black px-3.5 py-3 text-sm text-zinc-300">
                    {new Date(selectedEnquiry.createdAt).toLocaleString()}
                  </p>
                </div>
                <div>
                  <p className="mb-1.5 text-[11px] uppercase tracking-wider text-zinc-500">
                    Last Updated
                  </p>
                  <p className="rounded-xl border border-white/10 bg-black px-3.5 py-3 text-sm text-zinc-300">
                    {new Date(selectedEnquiry.updatedAt).toLocaleString()}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </AuthWrapper>
  );
};

export default AdminPanel;
