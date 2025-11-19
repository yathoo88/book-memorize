import { auth } from "@/lib/auth.server";
import { prisma } from "@/lib/prisma";
import { NextRequest, NextResponse } from "next/server";

// 독서 기록 조회
export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;

    // 책 소유자 확인
    const book = await prisma.book.findUnique({
      where: { id },
    });

    if (!book || book.userId !== session.user.id) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const readingRecords = await prisma.readingRecord.findMany({
      where: {
        bookId: id,
        userId: session.user.id,
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(readingRecords);
  } catch (error) {
    console.error("[GET /api/books/[id]/reviews]", error);
    return NextResponse.json(
      { error: "Failed to fetch reviews" },
      { status: 500 }
    );
  }
}

// 독서 기록 생성
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const body = await request.json();
    const { rating, review, status, startDate, finishDate } = body;

    // 책 소유자 확인
    const book = await prisma.book.findUnique({
      where: { id },
    });

    if (!book || book.userId !== session.user.id) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    // 기존 독서 기록이 있는지 확인 (unique 제약 조건)
    const existingRecord = await prisma.readingRecord.findUnique({
      where: {
        bookId_userId: {
          bookId: id,
          userId: session.user.id,
        },
      },
    });

    let readingRecord;

    if (existingRecord) {
      // 기존 기록 업데이트
      readingRecord = await prisma.readingRecord.update({
        where: {
          bookId_userId: {
            bookId: id,
            userId: session.user.id,
          },
        },
        data: {
          rating,
          review,
          status,
          startDate: startDate ? new Date(startDate) : null,
          finishDate: finishDate ? new Date(finishDate) : null,
        },
      });
    } else {
      // 새로운 기록 생성
      readingRecord = await prisma.readingRecord.create({
        data: {
          rating,
          review,
          status,
          startDate: startDate ? new Date(startDate) : null,
          finishDate: finishDate ? new Date(finishDate) : null,
          bookId: id,
          userId: session.user.id,
        },
      });
    }

    return NextResponse.json(readingRecord, { status: 201 });
  } catch (error) {
    console.error("[POST /api/books/[id]/reviews]", error);
    return NextResponse.json(
      { error: "Failed to create review" },
      { status: 500 }
    );
  }
}
