"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Search } from "lucide-react";

interface OrderDetail {
  invoiceNumber: string;
  customerName: string;
  totalQuantity: number;
  shirtColor: string;
  totalPrice: number;
  orderStatus: string;
  paymentStatus: string;
  paymentProofUrl: string | null;
  service?: { name: string };
  paymentAccount?: { providerName: string };
}

export default function TrackOrderPage() {
  const [invoice, setInvoice] = useState("");
  const [order, setOrder] = useState<OrderDetail | null>(null);
  const [error, setError] = useState("");
  const [uploading, setUploading] = useState(false);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setOrder(null);
    const res = await fetch(`/api/orders/${invoice.trim()}`);
    const data = await res.json();
    if (res.ok) setOrder(data);
    else setError(data.error || "Invoice tidak ditemukan");
  };

  const handleUploadProof = async (file: File) => {
    if (!order) return;
    setUploading(true);
    const fd = new FormData();
    fd.append("file", file);
    const upRes = await fetch("/api/upload", { method: "POST", body: fd });
    const upData = await upRes.json();

    if (upData.url) {
      const patchRes = await fetch(`/api/orders/${order.invoiceNumber}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ paymentProofUrl: upData.url }),
      });
      if (patchRes.ok) {
        setOrder({
          ...order,
          paymentProofUrl: upData.url,
          paymentStatus: "WAITING_VERIFICATION",
        });
        alert("Bukti pembayaran berhasil diunggah!");
      }
    }
    setUploading(false);
  };

  return (
    <div className="min-h-screen bg-neutral-950 px-6 py-10 text-neutral-100">
      <div className="mx-auto max-w-2xl">
        <Link
          href="/"
          className="mb-6 inline-flex items-center gap-2 text-sm text-neutral-400 hover:text-red-400"
        >
          <ArrowLeft className="h-4 w-4" /> Kembali ke Beranda
        </Link>
        <h1 className="text-3xl font-bold">Lacak Status Pesanan — <span className="text-red-500">PHUNK SABLON</span></h1>
        <form onSubmit={handleSearch} className="mt-6 flex gap-3">
          <input
            required
            placeholder="Masukkan Nomor Invoice (cth: INV-20261208-123)"
            value={invoice}
            onChange={(e) => setInvoice(e.target.value)}
            className="flex-1 rounded-xl border border-neutral-800 bg-neutral-900 p-3.5 text-sm focus:border-red-500 focus:outline-none"
          />
          <button
            type="submit"
            className="flex items-center gap-2 rounded-xl bg-red-600 px-6 font-bold text-white hover:bg-red-500"
          >
            <Search className="h-4 w-4" /> Cek
          </button>
        </form>

        {error && (
          <p className="mt-4 rounded-xl bg-red-500/10 p-4 text-sm text-red-400">{error}</p>
        )}

        {order && (
          <div className="mt-8 space-y-4 rounded-2xl border border-neutral-800 bg-neutral-900 p-6">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-neutral-800 pb-4">
              <div>
                <p className="text-xs text-neutral-400">Nomor Invoice</p>
                <p className="font-mono text-lg font-bold text-red-500">
                  {order.invoiceNumber}
                </p>
              </div>
              <span className="rounded-full bg-red-500/20 px-3 py-1 text-xs font-bold text-red-400">
                Produksi: {order.orderStatus}
              </span>
            </div>

            <div className="grid gap-3 text-sm sm:grid-cols-2">
              <p>
                <span className="text-neutral-400">Pemesan:</span> {order.customerName}
              </p>
              <p>
                <span className="text-neutral-400">Layanan:</span> {order.service?.name}
              </p>
              <p>
                <span className="text-neutral-400">Jumlah:</span> {order.totalQuantity} pcs (
                {order.shirtColor})
              </p>
              <p>
                <span className="text-neutral-400">Total Tagihan:</span> Rp{" "}
                {order.totalPrice.toLocaleString("id-ID")}
              </p>
              <p>
                <span className="text-neutral-400">Metode Bayar:</span>{" "}
                {order.paymentAccount?.providerName}
              </p>
              <p>
                <span className="text-neutral-400">Status Bayar:</span>{" "}
                <strong>{order.paymentStatus}</strong>
              </p>
            </div>

            {order.paymentStatus === "UNPAID" && (
              <div className="mt-4 rounded-xl border border-red-500/30 bg-neutral-950 p-4">
                <p className="mb-2 text-sm font-semibold text-red-400">
                  Upload Bukti Pembayaran
                </p>
                <input
                  type="file"
                  accept="image/*"
                  disabled={uploading}
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) handleUploadProof(file);
                  }}
                  className="text-xs"
                />
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
