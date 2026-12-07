import { prisma } from "@/lib/db";
import { NextResponse } from "next/server";

function formatDayKey(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

export async function GET() {
  try {
    const [
      totalProducts,
      totalOrders,
      categories,
      collections,
      colors,
      tags,
      availabilities,
      brands,
      genders,
      sizes,
    ] = await Promise.all([
      prisma.product_view.count(),
      prisma.orders.count(),
      prisma.categories.count(),
      prisma.collections.count(),
      prisma.colors.count(),
      prisma.tags.count(),
      prisma.availabilities.count(),
      prisma.brands.count(),
      prisma.genders.count(),
      prisma.sizes.count(),
    ]);

    const totalCatalogs =
      categories +
      collections +
      colors +
      tags +
      availabilities +
      brands +
      genders +
      sizes;

    // Sales for the last 7 days (including today)
    const start = new Date();
    start.setHours(0, 0, 0, 0);
    start.setDate(start.getDate() - 6);

    const recentOrders = await prisma.orders.findMany({
      where: {
        created_at: {
          gte: start,
        },
      },
      select: {
        created_at: true,
        total_amount: true,
      },
    });

    const salesByDay = new Map<string, number>();

    for (let i = 0; i < 7; i++) {
      const day = new Date(start);
      day.setDate(start.getDate() + i);
      salesByDay.set(formatDayKey(day), 0);
    }

    for (const order of recentOrders) {
      if (!order.created_at) continue;

      const key = formatDayKey(order.created_at);

      if (salesByDay.has(key)) {
        salesByDay.set(
          key,
          (salesByDay.get(key) ?? 0) + Number(order.total_amount),
        );
      }
    }

    const sales = Array.from(salesByDay.entries()).map(([date, total]) => ({
      date,
      sales: Number(total.toFixed(2)),
    }));

    return NextResponse.json({
      totalProducts,
      totalOrders,
      totalCatalogs,
      totalBrands: brands,
      sales,
    });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Something went wrong",
      },
      { status: 500 },
    );
  }
}
