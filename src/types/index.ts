// 네이버 도서 API 응답 타입
export interface NaverBookItem {
  title: string;
  link: string;
  image: string;
  author: string;
  price: string;
  discount: string;
  publisher: string;
  pubdate: string;
  isbn: string;
  description: string;
}

export interface NaverBookSearchResponse {
  lastBuildDate: string;
  total: number;
  start: number;
  display: number;
  items: NaverBookItem[];
}

// 사용자 타입
export interface User {
  id: string;
  email: string;
  name: string | null;
  createdAt: Date;
  updatedAt: Date;
}

// 책 타입
export interface Book {
  id: string;
  title: string;
  author: string;
  image: string | null;
  publisher: string | null;
  isbn: string | null;
  publishDate: Date | null;
  description: string | null;
  userId: string;
  createdAt: Date;
  updatedAt: Date;
}

// 독서 기록 타입
export interface ReadingRecord {
  id: string;
  rating: number | null;
  review: string | null;
  status: "reading" | "completed";
  startDate: Date | null;
  finishDate: Date | null;
  bookId: string;
  userId: string;
  createdAt: Date;
  updatedAt: Date;
}
