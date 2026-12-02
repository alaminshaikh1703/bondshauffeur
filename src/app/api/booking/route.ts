import { NextResponse } from "next/server";
import crypto from "crypto";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const bookingSchema = z.object({
  mode: z.enum(["transfer", "hourly"]).optional().default("transfer"),
  booking_intent: z.enum(["quote", "book"]).optional().default("quote"),
  first_name: z.string().trim().min(1, "First name is required"),
  last_name: z.string().trim().min(1, "Last name is required"),
  country_code: z.string().trim().optional().default("+64"),
  phone: z.string().trim().min(4, "Valid phone number is required"),
  email: z.string().trim().email("Valid email address is required"),
  service_type: z.string().trim().optional().default("Airport Transfer (Flight Tracked)"),
  vehicle_type: z.string().trim().optional().default("Executive Sedan"),
  passenger_count: z.coerce.number().int().min(1).max(30).optional().default(1),
  pickup_location: z.string().trim().min(2, "Pickup address is required"),
  dropoff_location: z.string().trim().min(2, "Drop-off address is required"),
  ride_date: z.string().trim().min(4, "Ride date is required"),
  ride_time: z.string().trim().min(1, "Ride time is required"),
  return_trip: z.enum(["yes", "no"]).optional().default("no"),
  return_date: z.string().nullable().optional(),
  return_time: z.string().nullable().optional(),
  baby_seat: z.enum(["yes", "no"]).optional().default("no"),
  special_instruction: z.string().nullable().optional(),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = bookingSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid booking details" },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const referenceCode = `BC-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;

    const booking = await prisma.booking.create({
      data: {
        referenceCode,
        mode: d.mode,
        bookingIntent: d.booking_intent,
        status: "NEW",
        firstName: d.first_name,
        lastName: d.last_name,
        countryCode: d.country_code,
        phone: d.phone,
        email: d.email,
        serviceType: d.service_type,
        vehicleType: d.vehicle_type,
        passengerCount: d.passenger_count,
        pickupAddress: d.pickup_location,
        dropoffAddress: d.dropoff_location,
        rideDate: d.ride_date,
        rideTime: d.ride_time,
        returnTrip: d.return_trip,
        returnDate: d.return_date || null,
        returnTime: d.return_time || null,
        babySeat: d.baby_seat,
        specialInstruction: d.special_instruction || null,
      },
    });

    return NextResponse.json(
      {
        ok: true,
        id: booking.id,
        referenceCode: booking.referenceCode,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Booking creation error:", error);
    return NextResponse.json({ error: "Unable to save your booking. Please try again." }, { status: 500 });
  }
}
