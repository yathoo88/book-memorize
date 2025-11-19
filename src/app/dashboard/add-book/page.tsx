"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useSession } from "next-auth/react";
import { GlassButton } from "@/components/glass-button";
import { GlassCard } from "@/components/glass-card";

export default function AddBookPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { status } = useSession();
  const isbn = searchParams.get("isbn");

  const [formData, setFormData] = useState({
    title: "",
    author: "",
    image: "",
    publisher: "",
    isbn: isbn || "",
    publishDate: "",
    description: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchLoading, setSearchLoading] = useState(!!isbn);
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login");
      return;
    }
  }, [status, router]);

  // ISBN으로 책 정보 조회
  useEffect(() => {
    if (!isbn) {
      setSearchLoading(false);
      return;
    }

    const fetchBookInfo = async () => {
      try {
        const response = await fetch(
          `/api/search?query=${encodeURIComponent(isbn)}`
        );
        if (!response.ok) throw new Error("Failed to fetch book");

        const data = await response.json();
        if (data.items && data.items.length > 0) {
          const book = data.items[0];
          const cleanTitle = book.title.replace(/<\/?b>/g, "");
          const cleanAuthor = book.author.replace(/<\/?b>/g, "");

          setFormData((prev) => ({
            ...prev,
            title: cleanTitle,
            author: cleanAuthor,
            image: book.image || "",
            publisher: book.publisher || "",
            isbn: book.isbn || isbn,
            publishDate: book.pubdate || "",
            description: book.description || "",
          }));
        }
      } catch (err) {
        console.error("Failed to fetch book info:", err);
      } finally {
        setSearchLoading(false);
      }
    };

    fetchBookInfo();
  }, [isbn]);

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      const { name, value } = e.target;
      setFormData((prev) => ({ ...prev, [name]: value }));
    },
    []
  );

  // 클라이언트 검증
  const validateForm = (): boolean => {
    const errors: Record<string, string> = {};

    // 필수 입력값 검증
    if (!formData.title || formData.title.trim().length === 0) {
      errors.title = "제목을 입력해주세요";
    }

    if (!formData.author || formData.author.trim().length === 0) {
      errors.author = "저자를 입력해주세요";
    }

    // 제목 길이 검증 (1 ~ 255자)
    if (formData.title && formData.title.trim().length > 255) {
      errors.title = "제목은 255자 이내여야 합니다";
    }

    // 저자 길이 검증 (1 ~ 100자)
    if (formData.author && formData.author.trim().length > 100) {
      errors.author = "저자명은 100자 이내여야 합니다";
    }

    // 출판일 형식 검증
    if (formData.publishDate) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(formData.publishDate)) {
        errors.publishDate = "출판일은 YYYY-MM-DD 형식이어야 합니다";
      } else {
        const date = new Date(formData.publishDate);
        if (isNaN(date.getTime())) {
          errors.publishDate = "유효한 출판일을 입력해주세요";
        }
        // 미래 날짜 체크
        if (date > new Date()) {
          errors.publishDate = "출판일은 오늘 이전이어야 합니다";
        }
      }
    }

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    // 클라이언트 검증
    if (!validateForm()) {
      return;
    }

    setLoading(true);

    try {
      const response = await fetch("/api/books", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || "책을 추가하지 못했습니다");
        return;
      }

      router.push(`/dashboard/books/${data.id}`);
    } catch (err) {
      console.error("Error adding book:", err);
      setError("책 추가 중 오류가 발생했습니다");
    } finally {
      setLoading(false);
    }
  };

  if (status === "loading" || searchLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-lightSecondary">로딩 중...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8 max-w-2xl">
      <div>
        <h1 className="text-4xl font-bold mb-2">책 추가하기</h1>
        <p className="text-lightSecondary">독서 기록에 새 책을 추가하세요</p>
      </div>

      {error && (
        <GlassCard className="p-4 border-red-500/30 bg-red-500/5">
          <p className="text-red-600 font-semibold">⚠️ {error}</p>
        </GlassCard>
      )}

      <GlassCard className="p-10">
        <form onSubmit={handleSubmit} className="space-y-7">
          {/* 제목 */}
          <div>
            <label className="block text-sm font-medium mb-2">
              제목 <span className="text-red-500 font-bold">*</span>
              {formData.title.length > 0 && (
                <span className="text-gray-500 text-xs ml-2">
                  {formData.title.length}/255자
                </span>
              )}
            </label>
            <input
              type="text"
              name="title"
              value={formData.title}
              onChange={handleChange}
              placeholder="책 제목을 입력해주세요"
              maxLength={255}
              className={`w-full px-4 py-3 rounded-lg focus:outline-none focus:ring-2 text-gray-800 placeholder-gray-500 transition-all ${
                validationErrors.title
                  ? "bg-red-100 border-2 border-red-400 focus:bg-red-50 focus:ring-red-300"
                  : "bg-white/50 border border-white/30 focus:bg-white/70 focus:border-white/50 focus:ring-blue-400"
              }`}
            />
            {validationErrors.title && (
              <p className="text-red-600 text-sm mt-1">🔴 {validationErrors.title}</p>
            )}
          </div>

          {/* 저자 */}
          <div>
            <label className="block text-sm font-medium mb-2">
              저자 <span className="text-red-500 font-bold">*</span>
              {formData.author.length > 0 && (
                <span className="text-gray-500 text-xs ml-2">
                  {formData.author.length}/100자
                </span>
              )}
            </label>
            <input
              type="text"
              name="author"
              value={formData.author}
              onChange={handleChange}
              placeholder="저자명을 입력해주세요"
              maxLength={100}
              className={`w-full px-4 py-3 rounded-lg focus:outline-none focus:ring-2 text-gray-800 placeholder-gray-500 transition-all ${
                validationErrors.author
                  ? "bg-red-100 border-2 border-red-400 focus:bg-red-50 focus:ring-red-300"
                  : "bg-white/50 border border-white/30 focus:bg-white/70 focus:border-white/50 focus:ring-blue-400"
              }`}
            />
            {validationErrors.author && (
              <p className="text-red-600 text-sm mt-1">🔴 {validationErrors.author}</p>
            )}
          </div>

          {/* 출판사 */}
          <div>
            <label className="block text-sm font-medium mb-2">출판사 (선택)</label>
            <input
              type="text"
              name="publisher"
              value={formData.publisher}
              onChange={handleChange}
              placeholder="출판사를 입력해주세요"
              className="w-full px-4 py-3 bg-white/50 border border-white/30 rounded-lg focus:outline-none focus:ring-2 focus:bg-white/70 focus:border-white/50 focus:ring-blue-400 text-gray-800 placeholder-gray-500 transition-all"
            />
          </div>

          {/* ISBN */}
          <div>
            <label className="block text-sm font-medium mb-2">ISBN (선택)</label>
            <input
              type="text"
              name="isbn"
              value={formData.isbn}
              onChange={handleChange}
              placeholder="ISBN을 입력해주세요"
              className="w-full px-4 py-3 bg-white/50 border border-white/30 rounded-lg focus:outline-none focus:ring-2 focus:bg-white/70 focus:border-white/50 focus:ring-blue-400 text-gray-800 placeholder-gray-500 transition-all"
            />
          </div>

          {/* 출판일 */}
          <div>
            <label className="block text-sm font-medium mb-2">출판일 (선택)</label>
            <input
              type="date"
              name="publishDate"
              value={formData.publishDate}
              onChange={handleChange}
              className={`w-full px-4 py-3 rounded-lg focus:outline-none focus:ring-2 text-gray-800 transition-all ${
                validationErrors.publishDate
                  ? "bg-red-100 border-2 border-red-400 focus:bg-red-50 focus:ring-red-300"
                  : "bg-white/50 border border-white/30 focus:bg-white/70 focus:border-white/50 focus:ring-blue-400"
              }`}
            />
            {validationErrors.publishDate && (
              <p className="text-red-600 text-sm mt-1">🔴 {validationErrors.publishDate}</p>
            )}
          </div>

          {/* 설명 */}
          <div>
            <label className="block text-sm font-medium mb-2">설명 (선택)</label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="책에 대한 설명을 입력해주세요"
              rows={4}
              className="w-full px-4 py-3 bg-white/50 border border-white/30 rounded-lg focus:outline-none focus:ring-2 focus:bg-white/70 focus:border-white/50 focus:ring-blue-400 text-gray-800 placeholder-gray-500 resize-none transition-all"
            />
          </div>

          {/* 버튼 */}
          <div className="flex gap-3 pt-4">
            <GlassButton
              type="submit"
              disabled={loading}
              className="flex-1"
              variant="primary"
            >
              {loading ? "추가 중..." : "책 추가하기"}
            </GlassButton>
            <GlassButton
              type="button"
              onClick={() => router.back()}
              variant="secondary"
            >
              취소
            </GlassButton>
          </div>
        </form>
      </GlassCard>
    </div>
  );
}
