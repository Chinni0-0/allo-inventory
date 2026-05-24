import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function GET() {
  const reservations = await prisma.reservation.findMany({
    orderBy: {
      createdAt: "desc",
    },
  });

  return NextResponse.json(reservations);
}

export async function POST(req: Request) {
  const body = await req.json();

  const {
    productId,
    warehouseId,
    quantity,
  } = body;

  const inventory =
    await prisma.inventory.findFirst({
      where: {
        productId,
        warehouseId,
      },
    });

  if (!inventory) {
    return NextResponse.json(
      { error: "Inventory not found" },
      { status: 404 }
    );
  }

  const available =
    inventory.totalStock -
    inventory.reservedStock;

  if (available < quantity) {
    return NextResponse.json(
      { error: "Insufficient stock" },
      { status: 400 }
    );
  }

  await prisma.inventory.update({
    where: {
      id: inventory.id,
    },
    data: {
      reservedStock: {
        increment: quantity,
      },
    },
  });

  const reservation =
    await prisma.reservation.create({
      data: {
        productId,
        warehouseId,
        quantity,
        expiresAt: new Date(
          Date.now() + 15 * 60 * 1000
        ),
      },
    });

  return NextResponse.json(
    reservation
  );
}