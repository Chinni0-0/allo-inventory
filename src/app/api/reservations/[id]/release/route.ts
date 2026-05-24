import { prisma } from "@/lib/prisma";

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  const reservation = await prisma.reservation.findUnique({
    where: { id },
  });

  if (!reservation) {
    return Response.json(
      { error: "Reservation not found" },
      { status: 404 }
    );
  }

  await prisma.inventory.update({
    where: {
      productId_warehouseId: {
        productId: reservation.productId,
        warehouseId: reservation.warehouseId,
      },
    },
    data: {
      reservedStock: {
        decrement: reservation.quantity,
      },
    },
  });

  const updatedReservation = await prisma.reservation.update({
    where: { id },
    data: {
      status: "RELEASED",
    },
  });

  return Response.json(updatedReservation);
}