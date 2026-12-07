"use client";

import { useState } from "react";
import {
  Mail,
  Phone,
  Calendar,
  Eye,
  Trash2,
  CheckCircle,
  Archive,
  RotateCcw,
  X,
  Clock,
} from "lucide-react";
import { Button } from "@/components/ui";

type ContactSubmission = {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  subject: string | null;
  message: string;
  status: "NEW" | "READ" | "REPLIED" | "ARCHIVED";
  notes: string | null;
  ipAddress: string | null;
  userAgent: string | null;
  createdAt: Date;
  readAt: Date | null;
};

interface ContactSubmissionsListProps {
  initialData: ContactSubmission[];
}

const statusLabels = {
  NEW: { label: "Baru", color: "bg-blue-100 text-blue-700" },
  READ: { label: "Sudah Dibaca", color: "bg-yellow-100 text-yellow-700" },
  REPLIED: { label: "Sudah Dibalas", color: "bg-green-100 text-green-700" },
  ARCHIVED: { label: "Arsip", color: "bg-gray-100 text-gray-600" },
};

const subjectLabels: Record<string, string> = {
  randevu: "Permintaan Janji Temu",
  bilgi: "Permintaan Informasi",
  sikayet: "Keluhan/Saran",
  diger: "Lainnya",
};

export function ContactSubmissionsList({ initialData }: ContactSubmissionsListProps) {
  const [submissions, setSubmissions] = useState<ContactSubmission[]>(initialData);
  const [selectedSubmission, setSelectedSubmission] = useState<ContactSubmission | null>(null);
  const [filter, setFilter] = useState<string>("all");
  const [loading, setLoading] = useState<string | null>(null);

  const filteredSubmissions = submissions.filter((s) => {
    if (filter === "all") return true;
    return s.status === filter;
  });

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString("id-ID", {
      day: "numeric",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const handleView = async (submission: ContactSubmission) => {
    setSelectedSubmission(submission);

    // Mark as read if new
    if (submission.status === "NEW") {
      try {
        const response = await fetch(`/api/contact/${submission.id}`, {
          method: "GET",
        });
        if (response.ok) {
          setSubmissions((prev) =>
            prev.map((s) =>
              s.id === submission.id ? { ...s, status: "READ" as const, readAt: new Date() } : s
            )
          );
        }
      } catch (error) {
        console.error("Error marking as read:", error);
      }
    }
  };

  const handleStatusChange = async (id: string, status: "READ" | "REPLIED" | "ARCHIVED" | "NEW") => {
    setLoading(id);
    try {
      const response = await fetch(`/api/contact/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });

      if (response.ok) {
        setSubmissions((prev) =>
          prev.map((s) => (s.id === id ? { ...s, status } : s))
        );
        if (selectedSubmission?.id === id) {
          setSelectedSubmission((prev) => (prev ? { ...prev, status } : null));
        }
      }
    } catch (error) {
      console.error("Error updating status:", error);
    } finally {
      setLoading(null);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Apakah Anda yakin ingin menghapus formulir kontak ini?")) return;

    setLoading(id);
    try {
      const response = await fetch(`/api/contact/${id}`, {
        method: "DELETE",
      });

      if (response.ok) {
        setSubmissions((prev) => prev.filter((s) => s.id !== id));
        if (selectedSubmission?.id === id) {
          setSelectedSubmission(null);
        }
      }
    } catch (error) {
      console.error("Error deleting submission:", error);
    } finally {
      setLoading(null);
    }
  };

  return (
    <div className="flex gap-6">
      {/* List */}
      <div className={`flex-1 ${selectedSubmission ? "hidden lg:block" : ""}`}>
        {/* Filters */}
        <div className="flex gap-2 mb-4 overflow-x-auto pb-2">
          {[
            { value: "all", label: "Semua" },
            { value: "NEW", label: "Baru" },
            { value: "READ", label: "Sudah Dibaca" },
            { value: "REPLIED", label: "Sudah Dibalas" },
            { value: "ARCHIVED", label: "Arsip" },
          ].map((f) => (
            <button
              key={f.value}
              onClick={() => setFilter(f.value)}
              className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
                filter === f.value
                  ? "bg-brand-accent text-white"
                  : "bg-white text-gray-600 hover:bg-gray-100 border border-gray-200"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        {/* Submissions List */}
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          {filteredSubmissions.length === 0 ? (
            <div className="p-8 text-center text-gray-500">
              Belum ada formulir kontak
            </div>
          ) : (
            <div className="divide-y divide-gray-100">
              {filteredSubmissions.map((submission) => (
                <div
                  key={submission.id}
                  onClick={() => handleView(submission)}
                  className={`p-4 cursor-pointer hover:bg-gray-50 transition-colors ${
                    submission.status === "NEW" ? "bg-blue-50/50" : ""
                  } ${selectedSubmission?.id === submission.id ? "bg-brand-primary/20" : ""}`}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-semibold text-gray-900 truncate">
                          {submission.name}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                            statusLabels[submission.status].color
                          }`}
                        >
                          {statusLabels[submission.status].label}
                        </span>
                      </div>
                      <div className="flex items-center gap-3 text-sm text-gray-500 mb-2">
                        <span className="flex items-center gap-1">
                          <Mail className="w-3.5 h-3.5" />
                          {submission.email}
                        </span>
                        {submission.phone && (
                          <span className="flex items-center gap-1">
                            <Phone className="w-3.5 h-3.5" />
                            {submission.phone}
                          </span>
                        )}
                      </div>
                      {submission.subject && (
                        <div className="text-sm text-gray-600 mb-1">
                          <strong>Subjek:</strong> {subjectLabels[submission.subject] || submission.subject}
                        </div>
                      )}
                      <p className="text-sm text-gray-600 line-clamp-2">
                        {submission.message}
                      </p>
                    </div>
                    <div className="flex flex-col items-end gap-2">
                      <span className="flex items-center gap-1 text-xs text-gray-400">
                        <Calendar className="w-3.5 h-3.5" />
                        {formatDate(submission.createdAt)}
                      </span>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDelete(submission.id);
                        }}
                        disabled={loading === submission.id}
                        className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Detail Panel */}
      {selectedSubmission && (
        <div className="fixed inset-0 lg:relative lg:inset-auto lg:w-96 bg-white lg:rounded-xl lg:border lg:border-gray-200 z-50 lg:z-auto flex flex-col">
          {/* Header */}
          <div className="flex items-center justify-between p-4 border-b border-gray-200">
            <h3 className="font-semibold text-gray-900">Detail</h3>
            <button
              onClick={() => setSelectedSubmission(null)}
              className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span
                  className={`px-3 py-1 rounded-full text-sm font-medium ${
                    statusLabels[selectedSubmission.status].color
                  }`}
                >
                  {statusLabels[selectedSubmission.status].label}
                </span>
                <span className="flex items-center gap-1 text-sm text-gray-400">
                  <Clock className="w-4 h-4" />
                  {formatDate(selectedSubmission.createdAt)}
                </span>
              </div>
            </div>

            <div className="space-y-3">
              <div>
                <label className="text-xs font-medium text-gray-400 uppercase">Nama</label>
                <p className="text-gray-900 font-medium">{selectedSubmission.name}</p>
              </div>
              <div>
                <label className="text-xs font-medium text-gray-400 uppercase">Email</label>
                <p className="text-gray-900">
                  <a href={`mailto:${selectedSubmission.email}`} className="text-brand-accent hover:underline">
                    {selectedSubmission.email}
                  </a>
                </p>
              </div>
              {selectedSubmission.phone && (
                <div>
                  <label className="text-xs font-medium text-gray-400 uppercase">Telepon</label>
                  <p className="text-gray-900">
                    <a href={`tel:${selectedSubmission.phone}`} className="text-brand-accent hover:underline">
                      {selectedSubmission.phone}
                    </a>
                  </p>
                </div>
              )}
              {selectedSubmission.subject && (
                <div>
                  <label className="text-xs font-medium text-gray-400 uppercase">Subjek</label>
                  <p className="text-gray-900">
                    {subjectLabels[selectedSubmission.subject] || selectedSubmission.subject}
                  </p>
                </div>
              )}
              <div>
                <label className="text-xs font-medium text-gray-400 uppercase">Pesan</label>
                <p className="text-gray-900 whitespace-pre-wrap">{selectedSubmission.message}</p>
              </div>
            </div>

            {selectedSubmission.readAt && (
              <div className="pt-4 border-t border-gray-100">
                <span className="flex items-center gap-1 text-xs text-gray-400">
                  <Eye className="w-3.5 h-3.5" />
                  Dibaca: {formatDate(selectedSubmission.readAt)}
                </span>
              </div>
            )}

            {(selectedSubmission.ipAddress || selectedSubmission.userAgent) && (
              <div className="pt-4 border-t border-gray-100 text-xs text-gray-400 space-y-1">
                {selectedSubmission.ipAddress && (
                  <p>IP: {selectedSubmission.ipAddress}</p>
                )}
                {selectedSubmission.userAgent && (
                  <p className="truncate" title={selectedSubmission.userAgent}>
                    Peramban: {selectedSubmission.userAgent.substring(0, 50)}...
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="p-4 border-t border-gray-200 space-y-2">
            <div className="grid grid-cols-2 gap-2">
              {selectedSubmission.status !== "REPLIED" && (
                <Button
                  onClick={() => handleStatusChange(selectedSubmission.id, "REPLIED")}
                  disabled={loading === selectedSubmission.id}
                  className="flex items-center justify-center gap-2"
                >
                  <CheckCircle className="w-4 h-4" />
                  Sudah Dibalas
                </Button>
              )}
              {selectedSubmission.status !== "ARCHIVED" ? (
                <Button
                  variant="outline"
                  onClick={() => handleStatusChange(selectedSubmission.id, "ARCHIVED")}
                  disabled={loading === selectedSubmission.id}
                  className="flex items-center justify-center gap-2"
                >
                  <Archive className="w-4 h-4" />
                  Arsipkan
                </Button>
              ) : (
                <Button
                  variant="outline"
                  onClick={() => handleStatusChange(selectedSubmission.id, "NEW")}
                  disabled={loading === selectedSubmission.id}
                  className="flex items-center justify-center gap-2"
                >
                  <RotateCcw className="w-4 h-4" />
                  Pulihkan
                </Button>
              )}
            </div>
            <a
              href={`mailto:${selectedSubmission.email}?subject=Re: ${selectedSubmission.subject || "Formulir Kontak"}`}
              className="block w-full text-center px-4 py-2 bg-brand-accent text-white rounded-lg font-medium hover:bg-brand-secondary transition-colors"
            >
              Kirim Email
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
