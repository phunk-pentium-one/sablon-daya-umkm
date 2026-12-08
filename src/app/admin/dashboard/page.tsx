"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  CreditCard,
  Download,
  ExternalLink,
  Layers,
  LogOut,
  Package,
  RefreshCw,
  Tag,
  TrendingUp,
} from "lucide-react";

interface OrderItem {
  id: string;
  invoiceNumber: string;
  customerName: string;
  customerPhone: string;
  shippingAddress: string;
  shirtMaterial: string;
  shirtColor: string;
  sizeDetails: Record<string, number>;
  totalQuantity: number;
  totalPrice: number;
  designFileUrl: string;
  notes: string | null;
  paymentProofUrl: string | null;
  paymentStatus: string;
  orderStatus: string;
  createdAt: string;
  service?: { name: string };
  paymentAccount?: { method: string; providerName: string };
}

interface PaymentAcc {
  id: string;
  method: string;
  providerName: string;
  accountNumber: string | null;
  accountName: string;
  qrisImageUrl: string | null;
  isActive: boolean;
}

interface ServiceItem {
  id: string;
  name: string;
  description: string;
  basePrice: number;
  minOrder: number;
  isActive: boolean;
}

export default function AdminDashboardPage() {
  const [activeTab, setActiveTab] = useState<"orders" | "payments" | "services">("orders");
  const [orders, setOrders] = useState<OrderItem[]>([]);
  const [payments, setPayments] = useState<PaymentAcc[]>([]);
  const [services, setServices] = useState<ServiceItem[]>([]);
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
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAllData();
  }, []);

  const updateOrder = async (invoiceNumber: string, payload: Record<string, string>) => {
    const res = await fetch(`/api/orders/${invoiceNumber}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      fetchAllData();
    } else {
      alert("Gagal memperbarui status pesanan");
    }
  };

  const updatePaymentAccount = async (acc: PaymentAcc) => {
    const res = await fetch("/api/admin/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: "payment", ...acc }),
    });
    if (res.ok) alert(`Rekening ${acc.providerName} berhasil disimpan!`);
  };

  const handleUploadQris = async (acc: PaymentAcc, file: File) => {
    const fd = new FormData();
    fd.append("file", file);
    const upRes = await fetch("/api/upload", { method: "POST", body: fd });
    const upData = await upRes.json();
    if (upData.url) {
      const updated = { ...acc, qrisImageUrl: upData.url };
      setPayments((prev) => prev.map((p) => (p.id === acc.id ? updated : p)));
      await updatePaymentAccount(updated);
    }
  };

  const updateService = async (srv: ServiceItem) => {
    const res = await fetch("/api/admin/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: "service", ...srv }),
    });
    if (res.ok) alert(`Layanan ${srv.name} berhasil diperbarui!`);
  };

  const totalRevenue = orders
    .filter((o) => o.paymentStatus === "PAID")
    .reduce((sum, o) => sum + o.totalPrice, 0);

  const pendingVerificationCount = orders.filter(
    (o) => o.paymentStatus === "WAITING_VERIFICATION"
  ).length;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      {/* Top Navbar */}
      <header className="border-b border-slate-800 bg-slate-900/90 px-6 py-4">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <div className="flex items-center gap-2.5 text-lg font-bold text-amber-400">
            <Layers className="h-6 w-6" />
            <span>DASHBOARD ADMIN — SABLON DAYA</span>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={fetchAllData}
              className="flex items-center gap-1.5 rounded-lg border border-slate-700 px-3 py-1.5 text-xs hover:bg-slate-800"
            >
              <RefreshCw className="h-3.5 w-3.5" /> Refresh
            </button>
            <Link
              href="/"
              className="flex items-center gap-1.5 rounded-lg bg-slate-800 px-3 py-1.5 text-xs text-slate-300 hover:text-white"
            >
              <LogOut className="h-3.5 w-3.5" /> Lihat Web
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-6 py-8">
        {/* Ringkasan Statistik */}
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
            <div className="flex items-center justify-between text-slate-400">
              <span className="text-xs font-medium">Total Omzet Terverifikasi</span>
              <TrendingUp className="h-4 w-4 text-emerald-400" />
            </div>
            <p className="mt-2 text-2xl font-extrabold text-emerald-400">
              Rp {totalRevenue.toLocaleString("id-ID")}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
            <div className="flex items-center justify-between text-slate-400">
              <span className="text-xs font-medium">Total Pesanan Masuk</span>
              <Package className="h-4 w-4 text-amber-400" />
            </div>
            <p className="mt-2 text-2xl font-extrabold">{orders.length} Pesanan</p>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
            <div className="flex items-center justify-between text-slate-400">
              <span className="text-xs font-medium">Menunggu Verifikasi Bayar</span>
              <CheckCircle2 className="h-4 w-4 text-sky-400" />
            </div>
            <p className="mt-2 text-2xl font-extrabold text-sky-400">
              {pendingVerificationCount} Bukti Bayar
            </p>
          </div>
        </div>

        {/* Menu Tab */}
        <div className="mt-8 flex gap-2 border-b border-slate-800 pb-3">
          <button
            onClick={() => setActiveTab("orders")}
            className={`flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold ${
              activeTab === "orders"
                ? "bg-amber-500 text-slate-950"
                : "bg-slate-900 text-slate-400 hover:text-white"
            }`}
          >
            <Package className="h-4 w-4" /> Kelola Pesanan
          </button>
          <button
            onClick={() => setActiveTab("payments")}
            className={`flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold ${
              activeTab === "payments"
                ? "bg-amber-500 text-slate-950"
                : "bg-slate-900 text-slate-400 hover:text-white"
            }`}
          >
            <CreditCard className="h-4 w-4" /> Rekening & QRIS
          </button>
          <button
            onClick={() => setActiveTab("services")}
            className={`flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold ${
              activeTab === "services"
                ? "bg-amber-500 text-slate-950"
                : "bg-slate-900 text-slate-400 hover:text-white"
            }`}
          >
            <Tag className="h-4 w-4" /> Harga Layanan Sablon
          </button>
        </div>

        {/* TAB 1: KELOLA PESANAN */}
        {activeTab === "orders" && (
          <div className="mt-6 space-y-4">
            {loading ? (
              <p className="text-sm text-slate-400">Memuat data pesanan...</p>
            ) : orders.length === 0 ? (
              <div className="rounded-2xl border border-slate-800 bg-slate-900 p-10 text-center text-slate-400">
                Belum ada pesanan masuk.
              </div>
            ) : (
              orders.map((ord) => (
                <div
                  key={ord.id}
                  className="rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-md"
                >
                  <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-800 pb-4">
                    <div>
                      <span className="font-mono text-base font-bold text-amber-400">
                        {ord.invoiceNumber}
                      </span>
                      <h3 className="mt-1 text-lg font-bold">
                        {ord.customerName}{" "}
                        <span className="text-sm font-normal text-slate-400">
                          ({ord.customerPhone})
                        </span>
                      </h3>
                      <p className="text-xs text-slate-400">{ord.shippingAddress}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-xl font-extrabold text-emerald-400">
                        Rp {ord.totalPrice.toLocaleString("id-ID")}
                      </p>
                      <p className="text-xs text-slate-400">
                        via {ord.paymentAccount?.providerName}
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 grid gap-4 text-sm md:grid-cols-3">
                    <div className="space-y-1 rounded-xl bg-slate-950 p-3.5">
                      <p className="text-xs font-semibold text-amber-400">Detail Produksi</p>
                      <p>{ord.service?.name}</p>
                      <p className="text-slate-400">
                        {ord.shirtMaterial} • Warna {ord.shirtColor}
                      </p>
                      <p className="text-xs text-slate-300">
                        Total {ord.totalQuantity} pcs:{" "}
                        {Object.entries(ord.sizeDetails || {})
                          .filter(([, qty]) => qty > 0)
                          .map(([sz, qty]) => `${sz}(${qty})`)
                          .join(", ")}
                      </p>
                      {ord.notes && (
                        <p className="mt-1 text-xs italic text-amber-300">Catatan: {ord.notes}</p>
                      )}
                    </div>

                    <div className="flex flex-col justify-between rounded-xl bg-slate-950 p-3.5">
                      <p className="text-xs font-semibold text-amber-400">File Desain & Bukti Bayar</p>
                      <div className="mt-2 flex flex-wrap gap-2">
                        <a
                          href={ord.designFileUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-lg bg-slate-800 px-3 py-1.5 text-xs font-medium hover:bg-slate-700"
                        >
                          <Download className="h-3.5 w-3.5 text-amber-400" /> Unduh Desain
                        </a>
                        {ord.paymentProofUrl ? (
                          <a
                            href={ord.paymentProofUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1.5 rounded-lg bg-sky-500/20 px-3 py-1.5 text-xs font-medium text-sky-300 hover:bg-sky-500/30"
                          >
                            <ExternalLink className="h-3.5 w-3.5" /> Lihat Bukti Bayar
                          </a>
                        ) : (
                          <span className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs text-slate-500">
                            Belum upload bukti
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="space-y-2 rounded-xl bg-slate-950 p-3.5">
                      <div>
                        <label className="mb-1 block text-xs text-slate-400">
                          Status Pembayaran
                        </label>
                        <select
                          value={ord.paymentStatus}
                          onChange={(e) =>
                            updateOrder(ord.invoiceNumber, { paymentStatus: e.target.value })
                          }
                          className="w-full rounded-lg border border-slate-700 bg-slate-900 p-2 text-xs"
                        >
                          <option value="UNPAID">UNPAID (Belum Bayar)</option>
                          <option value="WAITING_VERIFICATION">WAITING_VERIFICATION</option>
                          <option value="PAID">PAID (Lunas)</option>
                          <option value="REJECTED">REJECTED (Ditolak)</option>
                        </select>
                      </div>

                      <div>
                        <label className="mb-1 block text-xs text-slate-400">
                          Status Produksi Sablon
                        </label>
                        <select
                          value={ord.orderStatus}
                          onChange={(e) =>
                            updateOrder(ord.invoiceNumber, { orderStatus: e.target.value })
                          }
                          className="w-full rounded-lg border border-slate-700 bg-slate-900 p-2 text-xs"
                        >
                          <option value="PENDING">PENDING (Pesanan Baru)</option>
                          <option value="DESIGN_APPROVAL">DESIGN_APPROVAL (ACC Desain)</option>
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

        {/* TAB 2: KELOLA REKENING & QRIS */}
        {activeTab === "payments" && (
          <div className="mt-6 grid gap-4 md:grid-cols-2">
            {payments.map((acc) => (
              <div
                key={acc.id}
                className="space-y-3 rounded-2xl border border-slate-800 bg-slate-900 p-5"
              >
                <div className="flex items-center justify-between">
                  <span className="rounded-md bg-amber-500/20 px-2.5 py-1 text-xs font-bold text-amber-400">
                    {acc.method}
                  </span>
                  <span className="text-sm font-bold">{acc.providerName}</span>
                </div>

                {acc.method !== "QRIS" && (
                  <div>
                    <label className="mb-1 block text-xs text-slate-400">
                      Nomor Rekening / No. HP E-Wallet
                    </label>
                    <input
                      value={acc.accountNumber || ""}
                      onChange={(e) =>
                        setPayments((prev) =>
                          prev.map((p) =>
                            p.id === acc.id ? { ...p, accountNumber: e.target.value } : p
                          )
                        )
                      }
                      className="w-full rounded-xl border border-slate-700 bg-slate-950 p-2.5 text-sm"
                    />
                  </div>
                )}

                <div>
                  <label className="mb-1 block text-xs text-slate-400">Nama Pemilik Akun</label>
                  <input
                    value={acc.accountName}
                    onChange={(e) =>
                      setPayments((prev) =>
                        prev.map((p) =>
                          p.id === acc.id ? { ...p, accountName: e.target.value } : p
                        )
                      )
                    }
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 p-2.5 text-sm"
                  />
                </div>

                {acc.method === "QRIS" && (
                  <div>
                    <label className="mb-1 block text-xs text-slate-400">
                      Upload Gambar Barcode QRIS Asli Anda
                    </label>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) handleUploadQris(acc, f);
                      }}
                      className="w-full rounded-xl border border-slate-700 bg-slate-950 p-2 text-xs"
                    />
                  </div>
                )}

                <button
                  onClick={() => updatePaymentAccount(acc)}
                  className="w-full rounded-xl bg-amber-500 py-2.5 text-xs font-bold text-slate-950 hover:bg-amber-400"
                >
                  Simpan Perubahan
                </button>
              </div>
            ))}
          </div>
        )}

        {/* TAB 3: KELOLA HARGA LAYANAN */}
        {activeTab === "services" && (
          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {services.map((srv) => (
              <div
                key={srv.id}
                className="space-y-3 rounded-2xl border border-slate-800 bg-slate-900 p-5"
              >
                <label className="block text-xs text-slate-400">Nama Jenis Sablon</label>
                <input
                  value={srv.name}
                  onChange={(e) =>
                    setServices((prev) =>
                      prev.map((s) => (s.id === srv.id ? { ...s, name: e.target.value } : s))
                    )
                  }
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 p-2.5 text-sm font-bold"
                />

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-xs text-slate-400">Harga Dasar (Rp)</label>
                    <input
                      type="number"
                      value={srv.basePrice}
                      onChange={(e) =>
                        setServices((prev) =>
                          prev.map((s) =>
                            s.id === srv.id ? { ...s, basePrice: Number(e.target.value) } : s
                          )
                        )
                      }
                      className="w-full rounded-xl border border-slate-700 bg-slate-950 p-2.5 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-400">Min. Order (Pcs)</label>
                    <input
                      type="number"
                      value={srv.minOrder}
                      onChange={(e) =>
                        setServices((prev) =>
                          prev.map((s) =>
                            s.id === srv.id ? { ...s, minOrder: Number(e.target.value) } : s
                          )
                        )
                      }
                      className="w-full rounded-xl border border-slate-700 bg-slate-950 p-2.5 text-sm"
                    />
                  </div>
                </div>

                <button
                  onClick={() => updateService(srv)}
                  className="w-full rounded-xl bg-amber-500 py-2.5 text-xs font-bold text-slate-950 hover:bg-amber-400"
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
