import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const conciergeSchema = z.object({
  message: z.string().trim().min(5, "Please provide a brief message or request"),
  email: z.string().trim().email("Please enter a valid email address"),
  phone: z.string().trim().optional().nullable(),
});

export async function POST(request: Request) {
  try {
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
