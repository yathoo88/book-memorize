"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { BookCard } from "@/components/book-card";
import styles from "./page.module.css";

interface Book {
  id: string;
  title: string;
  author: string;
  image?: string;
  publisher?: string;
  isbn?: string;
  readingRecords: any[];
}

export default function BooksPage() {
  const { status } = useSession();
  const router = useRouter();
  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login");
      return;
    }

    if (status !== "authenticated") return;

    const fetchBooks = async () => {
      try {
        setLoading(true);
        const response = await fetch("/api/books");

        if (!response.ok) {
          throw new Error("책 목록을 불러올 수 없습니다");
        }

        const data = await response.json();
        setBooks(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : "오류가 발생했습니다");
      } finally {
        setLoading(false);
      }
    };

    fetchBooks();
  }, [status, router]);

  if (status === "loading" || loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-lightSecondary">로딩 중...</p>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h1 className={styles.title}>읽은 책</h1>
        <p className={styles.subtitle}>
          지금까지 읽은 <span style={{ color: "#333333", fontWeight: "bold" }}>{books.length}</span>권의 책을 확인하세요
        </p>
      </div>

      {error && (
        <div className={styles.errorCard}>
          <p>{error}</p>
        </div>
      )}

      {books.length === 0 ? (
        <div className={styles.emptyState}>
          <div className={styles.emptyEmoji}>📚</div>
          <p className={styles.emptyText}>아직 저장된 책이 없습니다</p>
          <a
            href="/dashboard/search"
            className={styles.emptyButton}
          >
            책 검색하기
          </a>
        </div>
      ) : (
        <div className={styles.booksGrid}>
          {books.map((book) => (
            <BookCard key={book.id} {...book} />
          ))}
        </div>
      )}

      {/* 통계 */}
      {books.length > 0 && (
        <div className={styles.statsCard}>
          <h2 className={styles.statsTitle}>통계</h2>
          <div className={styles.statsGrid}>
            <div className={styles.statItem}>
              <p className={styles.statLabel}>총 읽은 책</p>
              <p className={styles.statValue}>{books.length}</p>
            </div>
            <div className={styles.statItem}>
              <p className={styles.statLabel}>완독한 책</p>
              <p className={styles.statValue}>
                {books.filter(
                  (b) =>
                    b.readingRecords?.some((r: any) => r.status === "completed")
                ).length}
              </p>
            </div>
            <div className={styles.statItem}>
              <p className={styles.statLabel}>평균 평점</p>
              <p className={styles.statValue}>
                {(() => {
                  const ratings = books
                    .flatMap((b) => b.readingRecords)
                    .map((r: any) => r.rating)
                    .filter((r) => r !== null);
                  if (ratings.length === 0) return "-";
                  const avg =
                    ratings.reduce((a: number, b: number) => a + b, 0) /
                    ratings.length;
                  return avg.toFixed(1);
                })()}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
