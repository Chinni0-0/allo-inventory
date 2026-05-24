"use client";

import { useEffect, useState } from "react";

export default function Home() {
  const [products, setProducts] = useState<any[]>([]);
  const [reservations, setReservations] = useState<any[]>([]);

  async function loadData() {
    const productsRes = await fetch("/api/products");
    const productsData = await productsRes.json();

    const reservationsRes = await fetch("/api/reservations");
    const reservationsData = await reservationsRes.json();

    setProducts(productsData);
    setReservations(reservationsData);
  }

  async function reserve(
    productId: string,
    warehouseId: string
  ) {
    await fetch("/api/reservations", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        productId,
        warehouseId,
        quantity: 5,
      }),
    });

    await loadData();
  }

  async function confirmReservation(id: string) {
    await fetch(
      `/api/reservations/${id}/confirm`,
      {
        method: "POST",
      }
    );

    await loadData();
  }

  async function releaseReservation(id: string) {
    await fetch(
      `/api/reservations/${id}/release`,
      {
        method: "POST",
      }
    );

    await loadData();
  }

  useEffect(() => {
    loadData();
  }, []);

  return (
    <main style={{ padding: "20px" }}>
      <h1>Inventory Reservation System</h1>

      <h2>Products</h2>

      {products.map((product) => (
        <div
          key={product.id}
          style={{
            border: "1px solid gray",
            padding: "10px",
            marginBottom: "10px",
          }}
        >
          <h3>{product.name}</h3>

          {product.inventories.map((inv: any) => (
            <div key={inv.id}>
              <p>Total Stock: {inv.totalStock}</p>
              <p>Reserved Stock: {inv.reservedStock}</p>
              <p>
                Available Stock:
                {" "}
                {inv.totalStock - inv.reservedStock}
              </p>

              <button
                onClick={() =>
                  reserve(
                    inv.productId,
                    inv.warehouseId
                  )
                }
              >
                Reserve 5 Units
              </button>
            </div>
          ))}
        </div>
      ))}

      <h2>Reservations</h2>

      {reservations.map((reservation) => (
        <div
          key={reservation.id}
          style={{
            border: "1px solid gray",
            padding: "10px",
            marginBottom: "10px",
          }}
        >
          <p>
            <strong>ID:</strong>{" "}
            {reservation.id}
          </p>

          <p>
            <strong>Quantity:</strong>{" "}
            {reservation.quantity}
          </p>

          <p>
            <strong>Status:</strong>{" "}
            {reservation.status}
          </p>

          {reservation.status ===
            "PENDING" && (
            <button
              onClick={() =>
                confirmReservation(
                  reservation.id
                )
              }
            >
              Confirm
            </button>
          )}

          {reservation.status !==
            "RELEASED" && (
            <button
              style={{
                marginLeft: "10px",
              }}
              onClick={() =>
                releaseReservation(
                  reservation.id
                )
              }
            >
              Release
            </button>
          )}
        </div>
      ))}
    </main>
  );
}