"use client";

import { FileText, Clock, AlertTriangle, CheckCircle, Info } from "lucide-react";

interface ContentAnalysisProps {
  content: string;
  title?: string;
  excerpt?: string;
}

// Strip HTML tags and get plain text
function stripHtml(html: string): string {
  return html.replace(/<[^>]*>/g, "").replace(/&nbsp;/g, " ").trim();
}

// Count words in text
function countWords(text: string): number {
  const plainText = stripHtml(text);
  if (!plainText) return 0;
  return plainText.split(/\s+/).filter((word) => word.length > 0).length;
}

// Calculate reading time (average 200 words per minute)
function calculateReadingTime(wordCount: number): number {
  return Math.ceil(wordCount / 200);
}

// Get SEO score based on content analysis
function getSeoAnalysis(
  wordCount: number,
  title?: string,
  excerpt?: string
): {
  score: "poor" | "fair" | "good" | "excellent";
  suggestions: string[];
  color: string;
} {
  const suggestions: string[] = [];

  // Word count analysis
  if (wordCount < 100) {
    suggestions.push("Disarankan menulis minimal 300 kata untuk SEO");
  } else if (wordCount < 300) {
    suggestions.push("300+ kata lebih baik untuk peringkat SEO");
  } else if (wordCount < 600) {
    suggestions.push("600+ kata memberikan performa SEO yang lebih baik");
  }

  // Title analysis
  if (!title || title.length < 10) {
    suggestions.push("Tambahkan judul yang lebih deskriptif");
  } else if (title.length > 60) {
    suggestions.push("Judul harus kurang dari 60 karakter");
  }

  // Excerpt analysis
  if (!excerpt || excerpt.length < 50) {
    suggestions.push("Tambahkan ringkasan (minimal 50 karakter)");
  } else if (excerpt.length > 160) {
    suggestions.push("Ringkasan tidak boleh melebihi 160 karakter");
  }

  // Calculate score
  let score: "poor" | "fair" | "good" | "excellent";
  let color: string;

  if (suggestions.length >= 3 || wordCount < 100) {
    score = "poor";
    color = "text-red-600";
  } else if (suggestions.length === 2 || wordCount < 300) {
    score = "fair";
    color = "text-yellow-600";
  } else if (suggestions.length === 1 || wordCount < 600) {
    score = "good";
    color = "text-blue-600";
  } else {
    score = "excellent";
    color = "text-green-600";
  }

  return { score, suggestions, color };
}

export function ContentAnalysis({ content, title, excerpt }: ContentAnalysisProps) {
  const wordCount = countWords(content);
  const readingTime = calculateReadingTime(wordCount);
  const { score, suggestions, color } = getSeoAnalysis(wordCount, title, excerpt);

  const scoreLabels = {
    poor: "Lemah",
    fair: "Sedang",
    good: "Baik",
    excellent: "Sempurna",
  };

  const ScoreIcon = score === "excellent" || score === "good" ? CheckCircle :
                    score === "fair" ? Info : AlertTriangle;

  return (
    <div className="rounded-lg border border-gray-200 bg-gray-50 p-4 space-y-4">
      <h3 className="font-semibold text-gray-900 flex items-center gap-2">
        <FileText className="h-4 w-4" />
        Analisis Konten
      </h3>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-white rounded-lg p-3 text-center">
          <div className="text-2xl font-bold text-gray-900">{wordCount}</div>
          <div className="text-xs text-gray-500">Kata</div>
        </div>
        <div className="bg-white rounded-lg p-3 text-center">
          <div className="text-2xl font-bold text-gray-900 flex items-center justify-center gap-1">
            <Clock className="h-4 w-4" />
            {readingTime}
          </div>
          <div className="text-xs text-gray-500">menit membaca</div>
        </div>
        <div className="bg-white rounded-lg p-3 text-center">
          <div className={`text-2xl font-bold ${color} flex items-center justify-center gap-1`}>
            <ScoreIcon className="h-5 w-5" />
          </div>
          <div className="text-xs text-gray-500">SEO: {scoreLabels[score]}</div>
        </div>
      </div>

      {/* Word count progress bar */}
      <div>
        <div className="flex justify-between text-xs text-gray-500 mb-1">
          <span>Jumlah kata</span>
          <span>{wordCount} / 600+ disarankan</span>
        </div>
        <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
          <div
            className={`h-full transition-all duration-300 ${
              wordCount >= 600
                ? "bg-green-500"
                : wordCount >= 300
                  ? "bg-blue-500"
                  : wordCount >= 100
                    ? "bg-yellow-500"
                    : "bg-red-500"
            }`}
            style={{ width: `${Math.min((wordCount / 600) * 100, 100)}%` }}
          />
        </div>
      </div>

      {/* Suggestions */}
      {suggestions.length > 0 && (
        <div className="space-y-2">
          <h4 className="text-sm font-medium text-gray-700">Saran SEO:</h4>
          <ul className="space-y-1">
            {suggestions.map((suggestion, index) => (
              <li
                key={index}
                className="text-sm text-gray-600 flex items-start gap-2"
              >
                <span className="text-yellow-500 mt-0.5">•</span>
                {suggestion}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Success message */}
      {suggestions.length === 0 && wordCount >= 300 && (
        <div className="flex items-center gap-2 text-sm text-green-600">
          <CheckCircle className="h-4 w-4" />
          Konten Anda tampak sudah dioptimalkan untuk SEO!
        </div>
      )}
    </div>
  );
}
