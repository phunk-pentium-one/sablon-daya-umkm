"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, CheckCircle } from "lucide-react";

interface Service {
  id: string;
  name: string;
  basePrice: number;
  minOrder: number;
}

interface PaymentAccount {
  id: string;
  method: string;
  providerName: string;
  accountNumber: string | null;
  accountName: string;
  qrisImageUrl: string | null;
}

export default function OrderPage() {
  const [services, setServices] = useState<Service[]>([]);
  const [payments, setPayments] = useState<PaymentAccount[]>([]);
  const [loading, setLoading] = useState(false);
  const [createdInvoice, setCreatedInvoice] = useState<string | null>(null);

  const [form, setForm] = useState({
    customerName: "",
    customerPhone: "",
    shippingAddress: "",
    serviceId: "",
    shirtMaterial: "Cotton Combed 30s",
    shirtColor: "Hitam",
    paymentAccountId: "",
    notes: "",
  });

  const [sizes, setSizes] = useState({ S: 0, M: 6, L: 6, XL: 0, XXL: 0 });
  const [designFile, setDesignFile] = useState<File | null>(null);
  const [proofFile, setProofFile] = useState<File | null>(null);

  useEffect(() => {
    fetch("/api/catalog")
      .then((res) => res.json())
      .then((data) => {
        if (data.services?.length) {
          setServices(data.services);
          setForm((prev) => ({ ...prev, serviceId: data.services[0].id }));
        }
        if (data.payments?.length) {
          setPayments(data.payments);
          setForm((prev) => ({ ...prev, paymentAccountId: data.payments[0].id }));
        }
      });
  }, []);

  const totalQuantity = Object.values(sizes).reduce((a, b) => a + b, 0);
  const selectedService = services.find((s) => s.id === form.serviceId);
  const selectedPayment = payments.find((p) => p.id === form.paymentAccountId);
  const materialCost = form.shirtMaterial === "Cotton Combed 24s" ? 7000 : 0;
  const totalPrice = selectedService
    ? (selectedService.basePrice + materialCost) * totalQuantity
    : 0;

  const uploadFile = async (file: File) => {
    const fd = new FormData();
    fd.append("file", file);
    const res = await fetch("/api/upload", { method: "POST", body: fd });
    const data = await res.json();
    return data.url;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!designFile) return alert("Silakan unggah file desain terlebih dahulu!");
    if (totalQuantity < 1) return alert("Minimal jumlah kaos adalah 1 pcs!");

    setLoading(true);
    try {
      const designFileUrl = await uploadFile(designFile);
      const paymentProofUrl = proofFile ? await uploadFile(proofFile) : null;

      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          sizeDetails: sizes,
          totalQuantity,
          totalPrice,
          designFileUrl,
          paymentProofUrl,
        }),
      });

      const orderData = await res.json();
      if (res.ok) {
        setCreatedInvoice(orderData.invoiceNumber);
      } else {
        alert(orderData.error || "Gagal membuat pesanan");
      }
    } catch {
      alert("Terjadi kesalahan saat mengirim pesanan");
    } finally {
      setLoading(false);
    }
  };

  if (createdInvoice) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-neutral-950 p-6 text-neutral-100">
        <div className="max-w-md rounded-3xl border border-red-500/40 bg-neutral-900 p-8 text-center">
          <CheckCircle className="mx-auto h-16 w-16 text-red-500" />
          <h2 className="mt-4 text-2xl font-bold">Pesanan Berhasil Dibuat!</h2>
          <p className="mt-2 text-sm text-neutral-400">
            Simpan nomor invoice Anda untuk melacak progres sablon di PHUNK SABLON:
          </p>
          <div className="my-4 rounded-xl bg-neutral-950 p-4 font-mono text-xl font-bold text-red-500">
            {createdInvoice}
          </div>
          <div className="flex flex-col gap-3">
            <Link
              href="/track"
              className="rounded-xl bg-red-600 py-3 font-bold text-white hover:bg-red-500"
            >
              Cek Status Pesanan
            </Link>
            <Link href="/" className="text-sm text-neutral-400 hover:text-white">
              Kembali ke Beranda
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-neutral-950 px-6 py-10 text-neutral-100">
      <div className="mx-auto max-w-3xl">
        <Link
          href="/"
          className="mb-6 inline-flex items-center gap-2 text-sm text-neutral-400 hover:text-red-400"
        >
          <ArrowLeft className="h-4 w-4" /> Kembali ke Beranda
        </Link>
        <h1 className="text-3xl font-bold">Form Pemesanan — <span className="text-red-500">PHUNK SABLON</span></h1>
        <p className="mt-1 text-neutral-400">
          Lengkapi spesifikasi kaos, unggah desain, dan pilih metode pembayaran.
        </p>

        <form onSubmit={handleSubmit} className="mt-8 space-y-6">
          <div className="space-y-4 rounded-2xl border border-neutral-800 bg-neutral-900 p-6">
            <h2 className="text-lg font-bold text-red-500">1. Data Pemesan</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <input
                required
                placeholder="Nama Lengkap"
                value={form.customerName}
                onChange={(e) => setForm({ ...form, customerName: e.target.value })}
                className="rounded-xl border border-neutral-800 bg-neutral-950 p-3 text-sm focus:border-red-500 focus:outline-none"
              />
              <input
                required
                placeholder="Nomor WhatsApp (cth: 08123456789)"
                value={form.customerPhone}
                onChange={(e) => setForm({ ...form, customerPhone: e.target.value })}
                className="rounded-xl border border-neutral-800 bg-neutral-950 p-3 text-sm focus:border-red-500 focus:outline-none"
              />
            </div>
            <textarea
              required
              rows={2}
              placeholder="Alamat Lengkap Pengiriman"
              value={form.shippingAddress}
              onChange={(e) => setForm({ ...form, shippingAddress: e.target.value })}
              className="w-full rounded-xl border border-neutral-800 bg-neutral-950 p-3 text-sm focus:border-red-500 focus:outline-none"
            />
          </div>

          <div className="space-y-4 rounded-2xl border border-neutral-800 bg-neutral-900 p-6">
            <h2 className="text-lg font-bold text-red-500">2. Spesifikasi Kaos & Desain</h2>
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-xs text-neutral-400">Jenis Sablon</label>
                <select
                  value={form.serviceId}
                  onChange={(e) => setForm({ ...form, serviceId: e.target.value })}
                  className="w-full rounded-xl border border-neutral-800 bg-neutral-950 p-3 text-sm"
                >
                  {services.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs text-neutral-400">Bahan Kaos</label>
                <select
                  value={form.shirtMaterial}
                  onChange={(e) => setForm({ ...form, shirtMaterial: e.target.value })}
                  className="w-full rounded-xl border border-neutral-800 bg-neutral-950 p-3 text-sm"
                >
                  <option value="Cotton Combed 30s">Cotton Combed 30s</option>
                  <option value="Cotton Combed 24s">Cotton Combed 24s (+7rb/pcs)</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs text-neutral-400">Warna Kaos</label>
                <input
                  required
                  value={form.shirtColor}
                  onChange={(e) => setForm({ ...form, shirtColor: e.target.value })}
                  className="w-full rounded-xl border border-neutral-800 bg-neutral-950 p-3 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="mb-2 block text-xs text-neutral-400">
                Rincian Ukuran (Total: {totalQuantity} pcs)
              </label>
              <div className="grid grid-cols-5 gap-2">
                {(["S", "M", "L", "XL", "XXL"] as const).map((sz) => (
                  <div
                    key={sz}
                    className="rounded-xl border border-neutral-800 bg-neutral-950 p-2 text-center"
                  >
                    <span className="block text-xs font-bold text-red-500">{sz}</span>
                    <input
                      type="number"
                      min={0}
                      value={sizes[sz]}
                      onChange={(e) =>
                        setSizes({ ...sizes, [sz]: Math.max(0, Number(e.target.value)) })
                      }
                      className="mt-1 w-full bg-transparent text-center text-sm focus:outline-none"
                    />
                  </div>
                ))}
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs text-neutral-400">
                Upload File Desain (PNG/PDF/AI/CDR/JPG)
              </label>
              <input
                type="file"
                required
                onChange={(e) => setDesignFile(e.target.files?.[0] || null)}
                className="w-full rounded-xl border border-dashed border-neutral-700 bg-neutral-950 p-3 text-sm file:mr-4 file:rounded-lg file:border-0 file:bg-red-600 file:px-3 file:py-1 file:text-xs file:font-bold file:text-white"
              />
            </div>

            <input
              placeholder="Catatan posisi sablon (cth: Logo dada kiri 8cm, punggung A3)"
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              className="w-full rounded-xl border border-neutral-800 bg-neutral-950 p-3 text-sm"
            />
          </div>

          <div className="space-y-4 rounded-2xl border border-neutral-800 bg-neutral-900 p-6">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-red-500">3. Metode Pembayaran</h2>
              <span className="text-lg font-extrabold text-red-400">
                Total: Rp {totalPrice.toLocaleString("id-ID")}
              </span>
            </div>

            <select
              value={form.paymentAccountId}
              onChange={(e) => setForm({ ...form, paymentAccountId: e.target.value })}
              className="w-full rounded-xl border border-neutral-800 bg-neutral-950 p-3 text-sm"
            >
              {payments.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.method} - {p.providerName}
                </option>
              ))}
            </select>

            {selectedPayment && (
              <div className="rounded-xl border border-neutral-800 bg-neutral-950 p-4 text-sm">
                <p className="font-bold text-red-500">{selectedPayment.providerName}</p>
                {selectedPayment.accountNumber && (
                  <p className="mt-1 font-mono text-lg font-bold">
                    {selectedPayment.accountNumber}
                  </p>
                )}
                <p className="text-xs text-neutral-400">
                  Atas Nama: {selectedPayment.accountName}
                </p>
                {selectedPayment.method === "QRIS" && selectedPayment.qrisImageUrl && (
                  <img
                    src={selectedPayment.qrisImageUrl}
                    alt="QRIS Pembayaran"
                    className="mt-3 max-h-56 rounded-lg border border-neutral-800"
                  />
                )}
              </div>
            )}

            <div>
              <label className="mb-1 block text-xs text-neutral-400">
                Upload Bukti Transfer / QRIS (Opsional, bisa menyusul di menu Lacak Pesanan)
              </label>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => setProofFile(e.target.files?.[0] || null)}
                className="w-full rounded-xl border border-neutral-800 bg-neutral-950 p-3 text-sm"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-red-600 py-4 text-base font-bold text-white shadow-lg shadow-red-600/20 hover:bg-red-500 disabled:opacity-50"
          >
            {loading ? "Memproses Pesanan..." : "Kirim Pesanan Sekarang"}
          </button>
        </form>
      </div>
    </div>
  );
}
