import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authConfig } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

interface BookRecord {
  date: string;
  book: {
    id: string;
    title: string;
    image: string | null;
    rating: number | null;
  };
}

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authConfig);

    if (!session || !session.user?.email) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    // 사용자 조회
    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
    });

    if (!user) {
      return NextResponse.json(
        { error: "User not found" },
        { status: 404 }
      );
    }

    // 사용자의 모든 독서 기록 조회
    const readingRecords = await prisma.readingRecord.findMany({
      where: { userId: user.id },
      include: {
        book: {
          select: {
            id: true,
            title: true,
            image: true,
          },
        },
      },
    });

    const records: BookRecord[] = [];
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // 날짜 범위 내의 모든 날짜 생성
    const getDateRange = (startDate: Date, endDate: Date): string[] => {
      const dates: string[] = [];
      const current = new Date(startDate);
      current.setHours(0, 0, 0, 0);

      while (current <= endDate) {
        dates.push(current.toISOString().split("T")[0]);
        current.setDate(current.getDate() + 1);
      }
      return dates;
    };

    // startDate가 있는 경우 처리
    readingRecords.forEach((record) => {
      if (record.startDate) {
        const startDate = new Date(record.startDate);
        startDate.setHours(0, 0, 0, 0);

        let endDate: Date;

        if (record.status === "completed" && record.finishDate) {
          // 완독: startDate부터 finishDate까지
          endDate = new Date(record.finishDate);
          endDate.setHours(0, 0, 0, 0);
        } else {
          // 읽는중: startDate부터 오늘까지
          endDate = new Date(today);
        }

        const dateRange = getDateRange(startDate, endDate);

        dateRange.forEach((date) => {
          records.push({
            date,
            book: {
              id: record.book.id,
              title: record.book.title,
              image: record.book.image,
              rating: record.status === "completed" ? record.rating : null,
            },
          });
        });
      }
    });

    return NextResponse.json({ records });
  } catch (error) {
    console.error("Calendar API error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
