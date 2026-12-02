import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireApiSession } from "@/lib/auth";

export async function GET() {
  const session = await requireApiSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const [
    totalBookings,
    pendingBookings,
    confirmedBookings,
    totalLeads,
    newLeads,
    activeServices,
    recentBookings,
    recentLeads,
  ] = await Promise.all([
    prisma.booking.count(),
    prisma.booking.count({ where: { status: { in: ["NEW", "QUOTED"] } } }),
    prisma.booking.count({ where: { status: "CONFIRMED" } }),
    prisma.lead.count(),
    prisma.lead.count({ where: { status: "NEW" } }),
    prisma.service.count({ where: { isActive: true } }),
    prisma.booking.findMany({ orderBy: { createdAt: "desc" }, take: 6 }),
    prisma.lead.findMany({ orderBy: { createdAt: "desc" }, take: 5 }),
  ]);

  return NextResponse.json({
    stats: {
      totalBookings,
      pendingBookings,
      confirmedBookings,
      totalLeads,
      newLeads,
      activeServices,
    },
    recentBookings,
    recentLeads,
  });
}
