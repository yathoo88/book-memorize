"use client";

import { useState } from "react";
import Link from "next/link";
import { NaverBookItem } from "@/types";
import styles from "./page.module.css";

export default function SearchPage() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<NaverBookItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;

    setLoading(true);
    setError("");
    setResults([]);

    try {
      const response = await fetch(
        `/api/search?query=${encodeURIComponent(query)}`
      );

      if (!response.ok) {
        throw new Error("검색에 실패했습니다");
      }

      const data = await response.json();
      setResults(data.items || []);

      if (!data.items || data.items.length === 0) {
        setError("검색 결과가 없습니다");
      }
    } catch (err) {
      setError("검색 중 오류가 발생했습니다. 나중에 다시 시도해주세요.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h1 className={styles.title}>책 검색</h1>
        <p className={styles.subtitle}>
          네이버 도서 API에서 책을 검색하세요
        </p>
      </div>

      {/* 검색 폼 */}
      <form onSubmit={handleSearch} className={styles.searchForm}>
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="책 제목, 저자명 등을 입력하세요"
          className={styles.searchInput}
        />
        <button
          type="submit"
          disabled={loading}
          className={styles.searchButton}
        >
          {loading ? "검색 중..." : "검색"}
        </button>
      </form>

      {error && (
        <div className={styles.errorMessage}>
          {error}
        </div>
      )}

      {/* 검색 결과 */}
      {results.length > 0 && (
        <div>
          <p className={styles.resultsHeader}>
            총 <span className={styles.resultsCount}>{results.length}</span>개의 도서를 찾았습니다
          </p>
          <div className={styles.resultsGrid}>
            {results.map((book, index) => (
              <BookCard key={index} book={book} />
            ))}
          </div>
        </div>
      )}

      {!loading && results.length === 0 && !error && query && (
        <div className={styles.emptyState}>
          <p>검색 결과를 기다리는 중입니다...</p>
        </div>
      )}
    </div>
  );
}

function BookCard({ book }: { book: NaverBookItem }) {
  const formatPrice = (price: string) => {
    const num = parseInt(price);
    return isNaN(num) ? "정보 없음" : `${num.toLocaleString()}원`;
  };

  // HTML 태그 제거
  const cleanTitle = book.title.replace(/<\/?b>/g, "");
  const cleanAuthor = book.author.replace(/<\/?b>/g, "");

  return (
    <div className={styles.resultCard}>
      {book.image && (
        <div className={styles.resultImage}>
          <img
            src={book.image}
            alt={cleanTitle}
          />
        </div>
      )}
      <div className={styles.resultContent}>
        <div>
          <h3 className={styles.resultTitle}>{cleanTitle}</h3>
          <p className={styles.resultAuthor}>{cleanAuthor}</p>

          <div className={styles.resultMeta}>
            <p>{book.publisher}</p>
            <p>{book.pubdate}</p>
            {book.price && (
              <p className={styles.resultPrice}>{formatPrice(book.price)}</p>
            )}
          </div>
        </div>

        <Link
          href={`/dashboard/add-book?isbn=${book.isbn}`}
          className={styles.resultButton}
        >
          이 책 추가
        </Link>
      </div>
    </div>
  );
}
