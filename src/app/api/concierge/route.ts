import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { checkRateLimit, getClientIp } from "@/lib/rateLimit";

const conciergeSchema = z.object({
  message: z.string().trim().min(5, "Please provide a brief message or request").max(2000),
  email: z.string().trim().email("Please enter a valid email address").max(160),
  phone: z.string().trim().max(32).optional().nullable(),
});

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    const rate = checkRateLimit(`concierge:${ip}`, 10, 15 * 60 * 1000);
    if (!rate.allowed) {
      return NextResponse.json(
        { error: "Too many concierge inquiries. Please wait a few minutes and try again." },
        { status: 429, headers: { "Retry-After": String(rate.retryAfterSeconds) } }
      );
    }

    const body = await request.json();
    const parsed = conciergeSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid inquiry details" },
        { status: 400 }
      );
    }

    const lead = await prisma.lead.create({
      data: {
        source: "CONCIERGE",
        email: parsed.data.email,
        phone: parsed.data.phone || null,
        message: parsed.data.message,
        status: "NEW",
      },
    });

    return NextResponse.json({ ok: true, id: lead.id }, { status: 201 });
  } catch (error) {
    console.error("Concierge lead error:", error);
    return NextResponse.json({ error: "Unable to submit request. Please try again." }, { status: 500 });
  }
}
