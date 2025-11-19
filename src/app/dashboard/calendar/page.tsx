"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import styles from "./page.module.css";

interface BookRecord {
  date: string;
  book: {
    id: string;
    title: string;
    image: string | null;
    rating: number | null;
  };
}

interface CalendarData {
  records: BookRecord[];
}

export default function CalendarPage() {
  const { status } = useSession();
  const router = useRouter();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [records, setRecords] = useState<BookRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login");
      return;
    }

    if (status !== "authenticated") return;

    const fetchCalendarData = async () => {
      try {
        setLoading(true);
        const response = await fetch("/api/calendar");
        if (!response.ok) throw new Error("Failed to fetch calendar data");
        const data: CalendarData = await response.json();
        setRecords(data.records);
      } catch (err) {
        console.error("Failed to fetch calendar:", err);
        setError("캘린더 데이터를 불러올 수 없습니다");
      } finally {
        setLoading(false);
      }
    };

    fetchCalendarData();
  }, [status, router]);

  if (status === "loading" || loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-lightSecondary">로딩 중...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-red-500">{error}</p>
      </div>
    );
  }

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  // 해당 월의 첫 번째 날과 마지막 날 구하기
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);
  const daysInMonth = lastDay.getDate();
  const startingDayOfWeek = firstDay.getDay();

  // 날짜별 기록 그룹화
  const recordsByDate: { [key: string]: BookRecord[] } = {};
  records.forEach((record) => {
    if (!recordsByDate[record.date]) {
      recordsByDate[record.date] = [];
    }
    recordsByDate[record.date].push(record);
  });

  // 이전 달로 이동
  const handlePreviousMonth = () => {
    setCurrentDate(
      new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1)
    );
  };

  // 다음 달로 이동
  const handleNextMonth = () => {
    setCurrentDate(
      new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1)
    );
  };

  // 오늘로 돌아가기
  const handleToday = () => {
    setCurrentDate(new Date());
  };

  // 캘린더 셀 생성
  const calendarDays = [];
  for (let i = 0; i < startingDayOfWeek; i++) {
    calendarDays.push(null);
  }
  for (let i = 1; i <= daysInMonth; i++) {
    calendarDays.push(i);
  }

  const formatDate = (year: number, month: number, day: number) => {
    return `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(
      2,
      "0"
    )}`;
  };

  const weekDays = ["일", "월", "화", "수", "목", "금", "토"];

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <Link href="/dashboard" className={styles.backButton}>
          ← 돌아가기
        </Link>
        <h1 className={styles.title}>독서 캘린더</h1>
        <p className={styles.subtitle}>
          언제 어떤 책을 읽었는지 한눈에 확인하세요
        </p>
      </div>

      {/* 월 네비게이션 */}
      <div className={styles.navigationBar}>
        <button onClick={handlePreviousMonth} className={styles.navButton}>
          ← 이전
        </button>
        <h2 className={styles.monthTitle}>
          {year}년 {month + 1}월
        </h2>
        <button onClick={handleNextMonth} className={styles.navButton}>
          다음 →
        </button>
        <button onClick={handleToday} className={styles.todayButton}>
          오늘
        </button>
      </div>

      {/* 요일 헤더 */}
      <div className={styles.weekHeader}>
        {weekDays.map((day) => (
          <div key={day} className={styles.weekDay}>
            {day}
          </div>
        ))}
      </div>

      {/* 캘린더 그리드 */}
      <div className={styles.calendarGrid}>
        {calendarDays.map((day, index) => {
          const dateStr = day
            ? formatDate(year, month, day)
            : null;
          const dayRecords = dateStr ? recordsByDate[dateStr] || [] : [];

          return (
            <div
              key={index}
              className={`${styles.calendarCell} ${
                day === null ? styles.otherMonth : ""
              }`}
            >
              {day !== null && (
                <>
                  <div className={styles.dayNumber}>{day}</div>
                  <div className={styles.recordsContainer}>
                    {dayRecords.length > 0 && (
                      <div className={styles.bookItemWrapper}>
                        <Link
                          href={`/dashboard/books/${dayRecords[0].book.id}`}
                          className={styles.bookItem}
                          title={dayRecords[0].book.title}
                        >
                          {dayRecords[0].book.image ? (
                            <img
                              src={dayRecords[0].book.image}
                              alt={dayRecords[0].book.title}
                              className={styles.bookImage}
                            />
                          ) : (
                            <div className={styles.placeholderImage}>
                              📚
                            </div>
                          )}
                          {dayRecords[0].rating !== null && (
                            <div className={styles.rating}>
                              ⭐<span className={styles.ratingNumber}>{dayRecords[0].rating}</span>
                            </div>
                          )}
                        </Link>
                        {dayRecords.length > 1 && (
                          <div className={styles.countBadge}>
                            +{dayRecords.length - 1}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>
          );
        })}
      </div>

      {/* 범례 */}
      <div className={styles.legend}>
        <div className={styles.legendItem}>
          <span className={styles.legendColor}></span>
          <span>책 표지 (클릭시 상세보기)</span>
        </div>
        <div className={styles.legendItem}>
          <span className={styles.ratingExample}>
            ⭐<span className={styles.ratingNumber}>4.5</span>
          </span>
          <span>완독한 책의 평점</span>
        </div>
        <div className={styles.legendItem}>
          <span className={styles.countBadgeExample}>+2</span>
          <span>같은 날 여러 책 (배지로 갯수 표시)</span>
        </div>
      </div>
    </div>
  );
}
