"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import styles from "./page.module.css";

interface Book {
  id: string;
  title: string;
  author: string;
  readingRecords: any[];
}

export default function DashboardPage() {
  const { status } = useSession();
  const router = useRouter();
  const [stats, setStats] = useState({
    totalBooks: 0,
    completedBooks: 0,
    readingBooks: 0,
    averageRating: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login");
      return;
    }

    if (status !== "authenticated") return;

    const fetchStats = async () => {
      try {
        const response = await fetch("/api/books");
        if (!response.ok) throw new Error("Failed to fetch books");

        const data: Book[] = await response.json();

        // 통계 계산
        const totalBooks = data.length;
        const completedBooks = data.filter((b) =>
          b.readingRecords?.some((r: any) => r.status === "completed")
        ).length;
        const readingBooks = data.filter((b) =>
          b.readingRecords?.some((r: any) => r.status === "reading")
        ).length;

        const ratings = data
          .flatMap((b) => b.readingRecords)
          .map((r: any) => r.rating)
          .filter((r) => r !== null && r !== undefined);

        const averageRating =
          ratings.length > 0
            ? Math.round(
                (ratings.reduce((a: number, b: number) => a + b, 0) /
                  ratings.length) *
                  10
              ) / 10
            : 0;

        setStats({
          totalBooks,
          completedBooks,
          readingBooks,
          averageRating,
        });
      } catch (err) {
        console.error("Failed to fetch stats:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, [status, router]);

  if (status === "loading") {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-lightSecondary">로딩 중...</p>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h1 className={styles.title}>대시보드</h1>
        <p className={styles.subtitle}>
          독서 기록을 관리하고 책을 검색하세요
        </p>
      </div>

      <div className={styles.grid}>
        {/* 도서 검색 카드 */}
        <div className={styles.card}>
          <div className={styles.cardContent}>
            <h2 className={styles.cardTitle}>새 책 추가</h2>
            <p className={styles.cardDescription}>
              네이버 API로 책을 검색하고 독서 기록을 추가하세요
            </p>
          </div>
          <div className={styles.cardAction}>
            <Link
              href="/dashboard/search"
              className={styles.cardButton}
            >
              책 검색하기
            </Link>
          </div>
          <div className={styles.cardEmoji}>📚</div>
        </div>

        {/* 읽은 책 목록 카드 */}
        <div className={styles.card}>
          <div className={styles.cardContent}>
            <h2 className={styles.cardTitle}>읽은 책</h2>
            <p className={styles.cardDescription}>
              지금까지 읽은 책과 평점을 확인하세요
            </p>
          </div>
          <div className={styles.cardAction}>
            <Link
              href="/dashboard/books"
              className={styles.cardButton}
            >
              목록 보기
            </Link>
            <Link
              href="/dashboard/calendar"
              className={styles.cardButton}
            >
              캘린더 보기
            </Link>
          </div>
          <div className={styles.cardEmoji}>📖</div>
        </div>
      </div>

      {/* 통계 영역 */}
      {!loading && (
        <div className={styles.statsCard}>
          <h2 className={styles.statsTitle}>통계</h2>
          <div className={styles.statsGrid}>
            <div className={styles.statItem}>
              <p className={styles.statLabel}>총 읽은 책</p>
              <p className={styles.statValue}>{stats.totalBooks}</p>
            </div>
            <div className={styles.statItem}>
              <p className={styles.statLabel}>완독</p>
              <p className={styles.statValue}>{stats.completedBooks}</p>
            </div>
            <div className={styles.statItem}>
              <p className={styles.statLabel}>읽는 중</p>
              <p className={styles.statValue}>{stats.readingBooks}</p>
            </div>
            <div className={styles.statItem}>
              <p className={styles.statLabel}>평균 평점</p>
              <p className={styles.statValue}>
                {stats.averageRating > 0 ? stats.averageRating : "-"}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
