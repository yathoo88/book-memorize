"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import { useSession } from "next-auth/react";
import { GlassCard } from "@/components/glass-card";
import { GlassButton } from "@/components/glass-button";
import styles from "./page.module.css";

interface Book {
  id: string;
  title: string;
  author: string;
  image?: string;
  publisher?: string;
  isbn?: string;
  publishDate?: string;
  description?: string;
  readingRecords: ReadingRecord[];
}

interface ReadingRecord {
  id: string;
  rating: number | null;
  review: string | null;
  status: string;
  startDate: string | null;
  finishDate: string | null;
}

export default function BookDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { status } = useSession();
  const bookId = params.id as string;

  const [book, setBook] = useState<Book | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editingReview, setEditingReview] = useState(false);
  const [reviewForm, setReviewForm] = useState({
    rating: 0,
    review: "",
    status: "reading",
    startDate: "",
    finishDate: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState(false);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login");
      return;
    }

    if (status !== "authenticated") return;

    const fetchBook = async () => {
      try {
        setLoading(true);
        const response = await fetch(`/api/books/${bookId}`);

        if (!response.ok) {
          throw new Error("책을 찾을 수 없습니다");
        }

        const data = await response.json();
        setBook(data);

        // 기존 리뷰 로드
        if (data.readingRecords?.[0]) {
          const record = data.readingRecords[0];
          setReviewForm({
            rating: record.rating || 0,
            review: record.review || "",
            status: record.status || "reading",
            startDate: record.startDate
              ? new Date(record.startDate).toISOString().split("T")[0]
              : "",
            finishDate: record.finishDate
              ? new Date(record.finishDate).toISOString().split("T")[0]
              : "",
          });
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : "오류가 발생했습니다");
      } finally {
        setLoading(false);
      }
    };

    fetchBook();
  }, [bookId, status, router]);

  const handleReviewChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setReviewForm((prev) => ({
      ...prev,
      [name]: name === "rating" ? parseInt(value) : value,
    }));
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!book) return;

    setSubmitting(true);
    try {
      const response = await fetch(`/api/books/${bookId}/reviews`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(reviewForm),
      });

      if (!response.ok) throw new Error("리뷰 저장 실패");

      const data = await response.json();
      setBook((prev) =>
        prev
          ? {
              ...prev,
              readingRecords: [data, ...prev.readingRecords.slice(1)],
            }
          : null
      );
      setEditingReview(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "오류가 발생했습니다");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteBook = async () => {
    if (!book) return;

    setSubmitting(true);
    try {
      const response = await fetch(`/api/books/${bookId}`, {
        method: "DELETE",
      });

      if (!response.ok) throw new Error("책 삭제 실패");

      router.push("/dashboard/books");
    } catch (err) {
      setError(err instanceof Error ? err.message : "오류가 발생했습니다");
    } finally {
      setSubmitting(false);
      setDeleteConfirm(false);
    }
  };

  if (status === "loading" || loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-lightSecondary">로딩 중...</p>
      </div>
    );
  }

  if (!book) {
    return (
      <div className="space-y-4">
        <GlassCard className="p-8 text-center">
          <p className="text-red-200 mb-4">{error || "책을 찾을 수 없습니다"}</p>
          <GlassButton onClick={() => router.back()}>돌아가기</GlassButton>
        </GlassCard>
      </div>
    );
  }

  const latestRecord = book.readingRecords?.[0];

  return (
    <div className="space-y-8">
      {/* 헤더 */}
      <div className="flex items-start gap-6">
        {book.image && (
          <div className="w-32 h-48 flex-shrink-0 rounded-lg overflow-hidden">
            <img
              src={book.image}
              alt={book.title}
              className="w-full h-full object-cover"
            />
          </div>
        )}

        <div className="flex-1">
          <h1 className="text-4xl font-bold mb-2 text-gray-800">{book.title}</h1>
          <p className="text-xl text-gray-600 mb-4">{book.author}</p>

          <div className="space-y-2 mb-6">
            {book.publisher && (
              <p className="text-gray-700">
                <span className="text-gray-600">출판사: </span>
                {book.publisher}
              </p>
            )}
            {book.isbn && (
              <p className="text-gray-700">
                <span className="text-gray-600">ISBN: </span>
                {book.isbn}
              </p>
            )}
            {book.publishDate && (
              <p className="text-gray-700">
                <span className="text-gray-600">출판일: </span>
                {new Date(book.publishDate).toLocaleDateString("ko-KR")}
              </p>
            )}
          </div>

          <div className="flex gap-3">
            <GlassButton
              onClick={() => setEditingReview(!editingReview)}
              variant="primary"
            >
              {editingReview ? "취소" : "리뷰 작성"}
            </GlassButton>
            <GlassButton
              onClick={() => setDeleteConfirm(true)}
              variant="secondary"
            >
              삭제
            </GlassButton>
          </div>
        </div>
      </div>

      {error && (
        <GlassCard className="p-8 border-red-500/30 bg-red-500/5">
          <p className="text-red-600 font-semibold">⚠️ {error}</p>
        </GlassCard>
      )}

      {/* 리뷰 폼 */}
      {editingReview && (
        <GlassCard className="p-12">
          <h2 className="text-2xl font-bold mb-10 text-gray-800">읽기 기록</h2>
          <form onSubmit={handleReviewSubmit} className={styles.reviewForm}>
            {/* 읽기 현황 섹션 */}
            <div>
              <p className={styles.formSectionLabel}>읽기 현황</p>
              <div className={styles.formSection}>
                <div>
                  <label className={styles.formLabel}>상태</label>
                  <select
                    name="status"
                    value={reviewForm.status}
                    onChange={handleReviewChange}
                    className={styles.formSelect}
                  >
                    <option value="reading">읽는 중</option>
                    <option value="completed">완독</option>
                  </select>
                </div>
              </div>
            </div>

            {/* 날짜 섹션 */}
            <div>
              <p className={styles.formSectionLabel}>읽기 기간</p>
              <div className={styles.formSection}>
                <div>
                  <label className={styles.formLabel}>시작일</label>
                  <input
                    type="date"
                    name="startDate"
                    value={reviewForm.startDate}
                    onChange={handleReviewChange}
                    className={styles.formInput}
                  />
                </div>
                <div>
                  <label className={styles.formLabel}>완료일</label>
                  <input
                    type="date"
                    name="finishDate"
                    value={reviewForm.finishDate}
                    onChange={handleReviewChange}
                    className={styles.formInput}
                  />
                </div>
              </div>
            </div>

            {/* 평가 섹션 */}
            <div>
              <p className={styles.formSectionLabel}>평가</p>
              <div className={styles.formSection}>
                <div>
                  <label className={styles.formLabel}>평점</label>
                  <div className={styles.ratingContainer}>
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() =>
                          setReviewForm((prev) => ({ ...prev, rating: star }))
                        }
                        className={`${styles.ratingButton} ${
                          reviewForm.rating >= star ? styles.active : styles.inactive
                        }`}
                      >
                        ⭐
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* 리뷰 섹션 */}
            <div>
              <p className={styles.formSectionLabel}>감상 및 의견</p>
              <div className={styles.formSection}>
                <div>
                  <label className={styles.formLabel}>리뷰</label>
                  <textarea
                    name="review"
                    value={reviewForm.review}
                    onChange={handleReviewChange}
                    placeholder="이 책에 대한 생각을 자유롭게 적어주세요"
                    rows={6}
                    className={styles.formTextarea}
                  />
                </div>
              </div>
            </div>

            <GlassButton
              type="submit"
              disabled={submitting}
              className="w-full"
              variant="primary"
            >
              {submitting ? "저장 중..." : "저장하기"}
            </GlassButton>
          </form>
        </GlassCard>
      )}

      {/* 현재 기록 표시 */}
      {latestRecord && !editingReview && (
        <GlassCard className="p-12">
          <h2 className="text-2xl font-bold mb-8 text-gray-800">읽기 기록</h2>

          <div className={styles.recordSection}>
            <div className={styles.recordItem}>
              <p className={styles.recordLabel}>상태</p>
              <p className={styles.recordValue}>
                {latestRecord.status === "completed" ? "완독 ✓" : "읽는 중"}
              </p>
            </div>

            {latestRecord.rating && (
              <div className={styles.recordItem}>
                <p className={styles.recordLabel}>평점</p>
                <p className={styles.recordValue}>
                  {"⭐".repeat(latestRecord.rating)} {latestRecord.rating}/5
                </p>
              </div>
            )}

            {latestRecord.startDate && (
              <div className={styles.recordItem}>
                <p className={styles.recordLabel}>시작일</p>
                <p className={styles.recordValue}>
                  {new Date(latestRecord.startDate).toLocaleDateString("ko-KR")}
                </p>
              </div>
            )}

            {latestRecord.finishDate && (
              <div className={styles.recordItem}>
                <p className={styles.recordLabel}>완료일</p>
                <p className={styles.recordValue}>
                  {new Date(latestRecord.finishDate).toLocaleDateString("ko-KR")}
                </p>
              </div>
            )}

            {latestRecord.review && (
              <div className={styles.recordItem}>
                <p className={styles.recordLabel}>리뷰</p>
                <p className={styles.recordValue} style={{ whiteSpace: "pre-wrap" }}>
                  {latestRecord.review}
                </p>
              </div>
            )}
          </div>
        </GlassCard>
      )}

      {/* 삭제 확인 모달 */}
      {deleteConfirm && (
        <GlassCard className="p-12 border-red-500/30 bg-red-500/5">
          <h3 className="text-xl font-bold mb-6 text-gray-800">책을 삭제하시겠습니까?</h3>
          <p className="text-gray-600 mb-8">
            이 작업은 되돌릴 수 없습니다
          </p>
          <div className="flex gap-3">
            <GlassButton
              onClick={handleDeleteBook}
              disabled={submitting}
              className="flex-1"
            >
              {submitting ? "삭제 중..." : "삭제"}
            </GlassButton>
            <GlassButton
              onClick={() => setDeleteConfirm(false)}
              variant="secondary"
              className="flex-1"
            >
              취소
            </GlassButton>
          </div>
        </GlassCard>
      )}
    </div>
  );
}
