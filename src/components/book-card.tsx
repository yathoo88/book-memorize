"use client";

import Link from "next/link";
import styles from "./book-card.module.css";

interface ReadingRecord {
  id: string;
  rating: number | null;
  review: string | null;
  status: string;
  startDate: string | null;
  finishDate: string | null;
}

interface BookCardProps {
  id: string;
  title: string;
  author: string;
  image?: string;
  publisher?: string;
  isbn?: string;
  readingRecords?: ReadingRecord[];
}

export function BookCard({
  id,
  title,
  author,
  image,
  publisher,
  readingRecords = [],
}: BookCardProps) {
  const latestRecord = readingRecords?.[0];
  const rating = latestRecord?.rating;

  return (
    <Link href={`/dashboard/books/${id}`}>
      <div className={styles.bookCard}>
        <div className={styles.bookContainer}>
          {/* 책 이미지 */}
          <div className={styles.bookImage}>
            {image ? (
              <img
                src={image}
                alt={title}
              />
            ) : (
              <span>📚</span>
            )}
          </div>

          {/* 책 정보 */}
          <div className={styles.bookInfo}>
            <div>
              <h3 className={styles.bookTitle}>
                {title}
              </h3>
              <p className={styles.bookAuthor}>{author}</p>

              {publisher && (
                <p className={styles.bookPublisher}>{publisher}</p>
              )}
            </div>

            {/* 평점 및 상태 */}
            <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
              {rating ? (
                <div className={styles.bookRating}>
                  <span className={styles.ratingIcon}>⭐</span>
                  <span className={styles.ratingText}>{rating}/5</span>
                </div>
              ) : (
                <span className={styles.noRating}>평점 미작성</span>
              )}

              {latestRecord?.status === "completed" && (
                <span className={styles.completedBadge}>
                  완독
                </span>
              )}
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
}
