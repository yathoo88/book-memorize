import { auth } from "@/lib/auth.server";
import { prisma } from "@/lib/prisma";
import { NextRequest, NextResponse } from "next/server";

// 사용자의 책 목록 조회
export async function GET() {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const books = await prisma.book.findMany({
      where: { userId: session.user.id },
      include: {
        readingRecords: {
          orderBy: { createdAt: "desc" },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(books);
  } catch (error) {
    console.error("[GET /api/books]", error);
    return NextResponse.json(
      { error: "Failed to fetch books" },
      { status: 500 }
    );
  }
}

// 책 저장
export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { title, author, image, publisher, isbn, publishDate, description } =
      body;

    // 필수 입력값 검증
    if (!title || !author) {
      return NextResponse.json(
        { error: "제목과 저자는 필수입니다" },
        { status: 400 }
      );
    }

    // 제목 길이 검증
    if (title.trim().length === 0) {
      return NextResponse.json(
        { error: "제목을 입력해주세요 (공백 제외)" },
        { status: 400 }
      );
    }

    // 저자 길이 검증
    if (author.trim().length === 0) {
      return NextResponse.json(
        { error: "저자를 입력해주세요 (공백 제외)" },
        { status: 400 }
      );
    }

    // 출판일 형식 검증
    let parsedPublishDate = null;
    if (publishDate) {
      // YYYY-MM-DD 형식 확인
      if (!/^\d{4}-\d{2}-\d{2}$/.test(publishDate)) {
        return NextResponse.json(
          { error: "출판일은 YYYY-MM-DD 형식이어야 합니다" },
          { status: 400 }
        );
      }

      const date = new Date(publishDate);
      // 유효한 날짜인지 확인
      if (isNaN(date.getTime())) {
        return NextResponse.json(
          { error: "유효한 출판일을 입력해주세요" },
          { status: 400 }
        );
      }
      parsedPublishDate = date;
    }

    const book = await prisma.book.create({
      data: {
        title: title.trim(),
        author: author.trim(),
        image,
        publisher: publisher || null,
        isbn: isbn || null,
        publishDate: parsedPublishDate,
        description: description || null,
        userId: session.user.id,
      },
      include: {
        readingRecords: true,
      },
    });

    return NextResponse.json(book, { status: 201 });
  } catch (error) {
    console.error("[POST /api/books]", error);

    // Prisma 에러 처리
    if (error instanceof Error) {
      if (error.message.includes("Unique constraint failed")) {
        return NextResponse.json(
          { error: "이미 등록된 책입니다" },
          { status: 400 }
        );
      }
      return NextResponse.json(
        { error: `책 추가 실패: ${error.message}` },
        { status: 500 }
      );
    }

    return NextResponse.json(
      { error: "책 추가 중 오류가 발생했습니다" },
      { status: 500 }
    );
  }
}
