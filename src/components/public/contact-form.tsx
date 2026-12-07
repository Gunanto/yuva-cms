"use client";

import { useState } from "react";
import { Loader2, CheckCircle, AlertCircle } from "lucide-react";

interface ContactFormProps {
  subjects?: { value: string; label: string }[];
}

const defaultSubjects = [
  { value: "randevu", label: "Permintaan Janji Temu" },
  { value: "bilgi", label: "Saya Ingin Informasi" },
  { value: "sikayet", label: "Keluhan/Saran" },
  { value: "diger", label: "Lainnya" },
];

// Phone validation regex: Indonesian mobile numbers
const phoneRegex = /^(\+62|62|0)8[0-9]{7,12}$/;

const validatePhone = (phone: string): boolean => {
  if (!phone || phone.trim() === "") return true; // Empty is valid (optional field)
  const cleaned = phone.replace(/[\s\-\(\)]/g, "");
  return phoneRegex.test(cleaned);
};

const formatPhoneNumber = (value: string): string => {
  // Remove all non-digit characters except + at the start
  const digits = value.replace(/[^\d+]/g, "");

  // Normalize Indonesian numbers to the 08xx format
  let normalized = digits;
  if (digits.startsWith("+62")) {
    normalized = `0${digits.slice(3)}`;
  } else if (digits.startsWith("62")) {
    normalized = `0${digits.slice(2)}`;
  } else if (digits.startsWith("8")) {
    normalized = `0${digits}`;
  }

  if (normalized.startsWith("0")) {
    // Format as 08XX XXXX XXXX
    return normalized.replace(/(\d{4})(?=\d)/g, "$1 ");
  }

  return value;
};

export function ContactForm({ subjects = defaultSubjects }: ContactFormProps) {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    subject: "",
    message: "",
  });
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [errorMessage, setErrorMessage] = useState("");
  const [retryAfter, setRetryAfter] = useState<number | null>(null);
  const [phoneError, setPhoneError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validate phone before submission
    if (formData.phone && !validatePhone(formData.phone)) {
      setPhoneError("Masukkan nomor telepon yang valid (cth: 0812 3456 7890)");
      return;
    }

    setStatus("loading");
    setErrorMessage("");
    setRetryAfter(null);
    setPhoneError("");

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (!response.ok) {
        if (response.status === 429) {
          // Rate limited
          setRetryAfter(data.retryAfter);
          setErrorMessage(data.error);
        } else if (data.details) {
          // Validation errors
          const errors = Object.values(data.details).flat().join(", ");
          setErrorMessage(errors);
        } else {
          setErrorMessage(data.error || "Terjadi kesalahan");
        }
        setStatus("error");
        return;
      }

      setStatus("success");
      setFormData({
        name: "",
        email: "",
        phone: "",
        subject: "",
        message: "",
      });

      // Reset success status after 5 seconds
      setTimeout(() => {
        setStatus("idle");
      }, 5000);
    } catch {
      setErrorMessage("Kesalahan koneksi. Silakan coba lagi.");
      setStatus("error");
    }
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;

    if (name === "phone") {
      // Only allow digits, spaces, dashes, parentheses, and plus sign
      const sanitized = value.replace(/[^\d\s\-\(\)\+]/g, "");
      const formatted = formatPhoneNumber(sanitized);

      // Limit length (max formatted length is about 17 characters for 08XX XXXX XXXX)
      if (formatted.length <= 17) {
        setFormData((prev) => ({ ...prev, phone: formatted }));

        // Clear phone error when user starts typing
        if (phoneError) setPhoneError("");
      }
      return;
    }

    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handlePhoneBlur = () => {
    if (formData.phone && !validatePhone(formData.phone)) {
      setPhoneError("Masukkan nomor telepon yang valid (cth: 0812 3456 7890)");
    } else {
      setPhoneError("");
    }
  };

  if (status === "success") {
    return (
      <div className="rounded-2xl bg-green-50 border border-green-200 p-8 text-center">
        <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
        <h3 className="text-xl font-semibold text-green-800 mb-2">
          Pesan Anda Terkirim!
        </h3>
        <p className="text-green-600">
          Kami akan segera menghubungi Anda kembali. Terima kasih.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {status === "error" && (
        <div className="rounded-xl bg-red-50 border border-red-200 p-4 flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-red-700 font-medium">Kesalahan</p>
            <p className="text-red-600 text-sm">{errorMessage}</p>
            {retryAfter && (
              <p className="text-red-500 text-sm mt-1">
                {Math.ceil(retryAfter / 60)} menit lagi Anda dapat mencoba kembali.
              </p>
            )}
          </div>
        </div>
      )}

      <div className="grid gap-6 sm:grid-cols-2">
        <div>
          <label
            htmlFor="name"
            className="block text-sm font-medium text-gray-700 mb-1"
          >
            Nama Lengkap <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            id="name"
            name="name"
            required
            value={formData.name}
            onChange={handleChange}
            disabled={status === "loading"}
            className="w-full rounded-xl border border-gray-300 px-4 py-3 text-gray-900 focus:border-brand-accent focus:ring-2 focus:ring-brand-accent/20 focus:outline-none transition-colors disabled:bg-gray-100 disabled:cursor-not-allowed"
            placeholder="Nama lengkap Anda"
          />
        </div>
        <div>
          <label
            htmlFor="phone"
            className="block text-sm font-medium text-gray-700 mb-1"
          >
            Telepon
          </label>
          <input
            type="tel"
            id="phone"
            name="phone"
            value={formData.phone}
            onChange={handleChange}
            onBlur={handlePhoneBlur}
            disabled={status === "loading"}
            className={`w-full rounded-xl border px-4 py-3 text-gray-900 focus:ring-2 focus:outline-none transition-colors disabled:bg-gray-100 disabled:cursor-not-allowed ${
              phoneError
                ? "border-red-300 focus:border-red-500 focus:ring-red-200"
                : "border-gray-300 focus:border-brand-accent focus:ring-brand-accent/20"
            }`}
            placeholder="0812 3456 7890"
          />
          {phoneError && (
            <p className="mt-1 text-sm text-red-500">{phoneError}</p>
          )}
        </div>
      </div>

      <div>
        <label
          htmlFor="email"
          className="block text-sm font-medium text-gray-700 mb-1"
        >
          Email <span className="text-red-500">*</span>
        </label>
        <input
          type="email"
          id="email"
          name="email"
          required
          value={formData.email}
          onChange={handleChange}
          disabled={status === "loading"}
          className="w-full rounded-xl border border-gray-300 px-4 py-3 text-gray-900 focus:border-brand-accent focus:ring-2 focus:ring-brand-accent/20 focus:outline-none transition-colors disabled:bg-gray-100 disabled:cursor-not-allowed"
          placeholder="contoh@email.com"
        />
      </div>

      <div>
        <label
          htmlFor="subject"
          className="block text-sm font-medium text-gray-700 mb-1"
        >
          Subjek
        </label>
        <select
          id="subject"
          name="subject"
          value={formData.subject}
          onChange={handleChange}
          disabled={status === "loading"}
          className="w-full rounded-xl border border-gray-300 px-4 py-3 text-gray-900 focus:border-brand-accent focus:ring-2 focus:ring-brand-accent/20 focus:outline-none transition-colors disabled:bg-gray-100 disabled:cursor-not-allowed"
        >
          <option value="">Pilih Subjek</option>
          {subjects.map((subject) => (
            <option key={subject.value} value={subject.value}>
              {subject.label}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label
          htmlFor="message"
          className="block text-sm font-medium text-gray-700 mb-1"
        >
          Pesan Anda <span className="text-red-500">*</span>
        </label>
        <textarea
          id="message"
          name="message"
          rows={5}
          required
          value={formData.message}
          onChange={handleChange}
          disabled={status === "loading"}
          className="w-full rounded-xl border border-gray-300 px-4 py-3 text-gray-900 focus:border-brand-accent focus:ring-2 focus:ring-brand-accent/20 focus:outline-none transition-colors resize-none disabled:bg-gray-100 disabled:cursor-not-allowed"
          placeholder="Tulis pesan Anda di sini..."
        />
      </div>

      <button
        type="submit"
        disabled={status === "loading"}
        className="w-full rounded-xl bg-brand-accent px-6 py-4 text-base font-semibold text-white hover:bg-brand-secondary transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
      >
        {status === "loading" ? (
          <>
            <Loader2 className="w-5 h-5 animate-spin" />
            Mengirim...
          </>
        ) : (
          "Kirim"
        )}
      </button>

      <p className="text-xs text-gray-500 text-center">
        <span className="text-red-500">*</span> adalah kolom wajib
      </p>
    </form>
  );
}
