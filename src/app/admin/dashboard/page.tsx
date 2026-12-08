"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  CreditCard,
  Download,
  ExternalLink,
  Layers,
  Package,
  RefreshCw,
  Settings,
} from "lucide-react";

export default function AdminDashboardPage() {
  const [activeTab, setActiveTab] = useState<"orders" | "payments" | "services">("orders");
  const [orders, setOrders] = useState<any[]>([]);
  const [payments, setPayments] = useState<any[]>([]);
  const [services, setServices] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchAllData = async () => {
    setLoading(true);
    try {
      const [ordRes, setRes] = await Promise.all([
        fetch("/api/orders"),
        fetch("/api/admin/settings"),
      ]);
      const ordData = await ordRes.json();
      const setData = await setRes.json();

      if (Array.isArray(ordData)) setOrders(ordData);
      if (setData.payments) setPayments(setData.payments);
      if (setData.services) setServices(setData.services);
    } catch (e) {
      console.error(e);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchAllData();
  }, []);

  const updateOrder = async (invoiceNumber: string, payload: any) => {
    await fetch(`/api/orders/${invoiceNumber}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    fetchAllData();
  };

  const handleSavePayment = async (payment: any) => {
    await fetch("/api/admin/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: "payment", ...payment }),
    });
    alert(`Rekening ${payment.providerName} berhasil diperbarui!`);
    fetchAllData();
  };

  const handleUploadQris = async (payment: any, file: File) => {
    const fd = new FormData();
    fd.append("file", file);
    const res = await fetch("/api/upload", { method: "POST", body: fd });
    const data = await res.json();
    if (data.url) {
      await handleSavePayment({ ...payment, qrisImageUrl: data.url });
    }
  };

  const handleSaveService = async (service: any) => {
    await fetch("/api/admin/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: "service", ...service }),
    });
    alert(`Layanan ${service.name} berhasil diperbarui!`);
    fetchAllData();
  };

  const totalRevenue = orders
    .filter((o) => o.paymentStatus === "PAID")
    .reduce((sum, o) => sum + o.totalPrice, 0);
  const pendingVerification = orders.filter(
    (o) => o.paymentStatus === "WAITING_VERIFICATION"
  ).length;

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-100">
      {/* Header Admin */}
      <header className="border-b border-red-950/60 bg-neutral-900 px-6 py-4">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <div className="flex items-center gap-2 font-extrabold tracking-wider text-red-500">
            <Layers className="h-6 w-6" />
            <span>DASHBOARD ADMIN — PHUNK SABLON</span>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={fetchAllData}
              className="flex items-center gap-1.5 rounded-lg border border-neutral-700 px-3 py-1.5 text-xs hover:bg-neutral-800"
            >
              <RefreshCw className="h-3.5 w-3.5" /> Refresh
            </button>
            <Link
              href="/"
              target="_blank"
              className="flex items-center gap-1 rounded-lg bg-neutral-800 px-3 py-1.5 text-xs hover:bg-neutral-700"
            >
              Lihat Web <ExternalLink className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-6 py-8">
        {/* Statistik Ringkas */}
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-neutral-800 bg-neutral-900 p-5">
            <p className="text-xs text-neutral-400">Total Omzet Terverifikasi</p>
            <p className="mt-1 text-2xl font-extrabold text-emerald-400">
              Rp {totalRevenue.toLocaleString("id-ID")}
            </p>
          </div>
          <div className="rounded-2xl border border-neutral-800 bg-neutral-900 p-5">
            <p className="text-xs text-neutral-400">Total Pesanan Masuk</p>
            <p className="mt-1 text-2xl font-extrabold text-white">{orders.length} Pesanan</p>
          </div>
          <div className="rounded-2xl border border-neutral-800 bg-neutral-900 p-5">
            <p className="text-xs text-neutral-400">Menunggu Verifikasi Bayar</p>
            <p className="mt-1 text-2xl font-extrabold text-red-500">
              {pendingVerification} Bukti Bayar
            </p>
          </div>
        </div>

        {/* Navigasi Tab */}
        <div className="mt-8 flex gap-2 border-b border-neutral-800 pb-3">
          <button
            onClick={() => setActiveTab("orders")}
            className={`flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold ${
              activeTab === "orders"
                ? "bg-red-600 text-white"
                : "bg-neutral-900 text-neutral-400 hover:text-white"
            }`}
          >
            <Package className="h-4 w-4" /> Kelola Pesanan
          </button>
          <button
            onClick={() => setActiveTab("payments")}
            className={`flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold ${
              activeTab === "payments"
                ? "bg-red-600 text-white"
                : "bg-neutral-900 text-neutral-400 hover:text-white"
            }`}
          >
            <CreditCard className="h-4 w-4" /> Rekening & QRIS
          </button>
          <button
            onClick={() => setActiveTab("services")}
            className={`flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold ${
              activeTab === "services"
                ? "bg-red-600 text-white"
                : "bg-neutral-900 text-neutral-400 hover:text-white"
            }`}
          >
            <Settings className="h-4 w-4" /> Harga Layanan Sablon
          </button>
        </div>

        {/* TAB 1: KELOLA PESANAN */}
        {activeTab === "orders" && (
          <div className="mt-6 space-y-4">
            {loading ? (
              <p className="text-sm text-neutral-400">Memuat data pesanan...</p>
            ) : orders.length === 0 ? (
              <div className="rounded-2xl border border-neutral-800 bg-neutral-900 p-8 text-center text-neutral-400">
                Belum ada pesanan masuk.
              </div>
            ) : (
              orders.map((ord) => (
                <div
                  key={ord.id}
                  className="rounded-2xl border border-neutral-800 bg-neutral-900 p-6"
                >
                  <div className="flex flex-wrap items-start justify-between gap-4 border-b border-neutral-800 pb-4">
                    <div>
                      <span className="font-mono text-sm font-bold text-red-500">
                        {ord.invoiceNumber}
                      </span>
                      <h3 className="text-lg font-bold">
                        {ord.customerName}{" "}
                        <span className="text-sm font-normal text-neutral-400">
                          ({ord.customerPhone})
                        </span>
                      </h3>
                      <p className="text-xs text-neutral-400">{ord.shippingAddress}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-lg font-extrabold text-emerald-400">
                        Rp {ord.totalPrice.toLocaleString("id-ID")}
                      </p>
                      <p className="text-xs text-neutral-400">
                        Via {ord.paymentAccount?.providerName}
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 grid gap-4 text-sm md:grid-cols-3">
                    <div className="space-y-1">
                      <p className="text-xs text-neutral-400">Detail Sablon</p>
                      <p className="font-semibold">{ord.service?.name}</p>
                      <p className="text-xs text-neutral-300">
                        {ord.shirtMaterial} • Warna {ord.shirtColor} • Total {ord.totalQuantity}{" "}
                        pcs
                      </p>
                      <p className="text-xs text-neutral-400">
                        Ukuran: {JSON.stringify(ord.sizeDetails)}
                      </p>
                      {ord.notes && (
                        <p className="text-xs text-red-400">Catatan: {ord.notes}</p>
                      )}
                    </div>

                    <div className="space-y-2">
                      <p className="text-xs text-neutral-400">File Desain & Bukti Bayar</p>
                      <div className="flex flex-wrap gap-2">
                        <a
                          href={ord.designFileUrl}
                          target="_blank"
                          download
                          className="inline-flex items-center gap-1 rounded-lg bg-neutral-800 px-3 py-1.5 text-xs font-medium hover:bg-neutral-700"
                        >
                          <Download className="h-3.5 w-3.5 text-red-500" /> Unduh Desain
                        </a>
                        {ord.paymentProofUrl ? (
                          <a
                            href={ord.paymentProofUrl}
                            target="_blank"
                            className="inline-flex items-center gap-1 rounded-lg bg-emerald-500/20 px-3 py-1.5 text-xs font-medium text-emerald-300 hover:bg-emerald-500/30"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" /> Lihat Bukti Bayar
                          </a>
                        ) : (
                          <span className="rounded-lg bg-neutral-950 px-3 py-1.5 text-xs text-neutral-500">
                            Belum upload bukti
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="space-y-2">
                      <div>
                        <label className="block text-xs text-neutral-400">Status Pembayaran</label>
                        <select
                          value={ord.paymentStatus}
                          onChange={(e) =>
                            updateOrder(ord.invoiceNumber, { paymentStatus: e.target.value })
                          }
                          className="mt-1 w-full rounded-lg border border-neutral-700 bg-neutral-950 p-2 text-xs"
                        >
                          <option value="UNPAID">UNPAID (Belum Bayar)</option>
                          <option value="WAITING_VERIFICATION">WAITING VERIFICATION</option>
                          <option value="PAID">PAID (Lunas / Terverifikasi)</option>
                          <option value="REJECTED">REJECTED (Ditolak)</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs text-neutral-400">Progres Produksi</label>
                        <select
                          value={ord.orderStatus}
                          onChange={(e) =>
                            updateOrder(ord.invoiceNumber, { orderStatus: e.target.value })
                          }
                          className="mt-1 w-full rounded-lg border border-neutral-700 bg-neutral-950 p-2 text-xs"
                        >
                          <option value="PENDING">PENDING (Pesanan Baru)</option>
                          <option value="DESIGN_APPROVAL">DESIGN APPROVAL (Mockup)</option>
                          <option value="PRINTING">PRINTING (Proses Sablon)</option>
                          <option value="SHIPPED">SHIPPED (Dikirim)</option>
                          <option value="COMPLETED">COMPLETED (Selesai)</option>
                          <option value="CANCELLED">CANCELLED (Dibatalkan)</option>
                        </select>
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* TAB 2: REKENING & QRIS */}
        {activeTab === "payments" && (
          <div className="mt-6 grid gap-4 md:grid-cols-2">
            {payments.map((pay, idx) => (
              <div
                key={pay.id}
                className="space-y-3 rounded-2xl border border-neutral-800 bg-neutral-900 p-6"
              >
                <div className="flex items-center justify-between">
                  <span className="rounded-md bg-red-500/10 px-2.5 py-1 text-xs font-bold text-red-500">
                    {pay.method}
                  </span>
                  <span className="text-sm font-bold">{pay.providerName}</span>
                </div>

                {pay.method !== "QRIS" ? (
                  <div>
                    <label className="text-xs text-neutral-400">Nomor Rekening / E-Wallet</label>
                    <input
                      value={pay.accountNumber || ""}
                      onChange={(e) => {
                        const copy = [...payments];
                        copy[idx].accountNumber = e.target.value;
                        setPayments(copy);
                      }}
                      className="mt-1 w-full rounded-xl border border-neutral-700 bg-neutral-950 p-2.5 text-sm"
                    />
                  </div>
                ) : (
                  <div>
                    <label className="block text-xs text-neutral-400">Upload Gambar QRIS</label>
                    {pay.qrisImageUrl && (
                      <img
                        src={pay.qrisImageUrl}
                        alt="QRIS"
                        className="my-2 h-36 rounded-lg border border-neutral-700 bg-white p-1"
                      />
                    )}
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) handleUploadQris(pay, f);
                      }}
                      className="mt-1 text-xs"
                    />
                  </div>
                )}

                <div>
                  <label className="text-xs text-neutral-400">Atas Nama</label>
                  <input
                    value={pay.accountName}
                    onChange={(e) => {
                      const copy = [...payments];
                      copy[idx].accountName = e.target.value;
                      setPayments(copy);
                    }}
                    className="mt-1 w-full rounded-xl border border-neutral-700 bg-neutral-950 p-2.5 text-sm"
                  />
                </div>

                <button
                  onClick={() => handleSavePayment(pay)}
                  className="w-full rounded-xl bg-red-600 py-2.5 text-xs font-bold text-white hover:bg-red-500"
                >
                  Simpan Perubahan
                </button>
              </div>
            ))}
          </div>
        )}

        {/* TAB 3: HARGA LAYANAN SABLON */}
        {activeTab === "services" && (
          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {services.map((srv, idx) => (
              <div
                key={srv.id}
                className="space-y-3 rounded-2xl border border-neutral-800 bg-neutral-900 p-6"
              >
                <input
                  value={srv.name}
                  onChange={(e) => {
                    const copy = [...services];
                    copy[idx].name = e.target.value;
                    setServices(copy);
                  }}
                  className="w-full rounded-xl border border-neutral-700 bg-neutral-950 p-2.5 text-sm font-bold"
                />
                <div>
                  <label className="text-xs text-neutral-400">Harga Dasar per Pcs (Rp)</label>
                  <input
                    type="number"
                    value={srv.basePrice}
                    onChange={(e) => {
                      const copy = [...services];
                      copy[idx].basePrice = Number(e.target.value);
                      setServices(copy);
                    }}
                    className="mt-1 w-full rounded-xl border border-neutral-700 bg-neutral-950 p-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs text-neutral-400">Minimal Order (Pcs)</label>
                  <input
                    type="number"
                    value={srv.minOrder}
                    onChange={(e) => {
                      const copy = [...services];
                      copy[idx].minOrder = Number(e.target.value);
                      setServices(copy);
                    }}
                    className="mt-1 w-full rounded-xl border border-neutral-700 bg-neutral-950 p-2.5 text-sm"
                  />
                </div>
                <button
                  onClick={() => handleSaveService(srv)}
                  className="w-full rounded-xl bg-red-600 py-2.5 text-xs font-bold text-white hover:bg-red-500"
                >
                  Simpan Harga
                </button>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
