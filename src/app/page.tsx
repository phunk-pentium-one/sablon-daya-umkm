"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Calculator, Layers, Search, Sparkles } from "lucide-react";

interface Service {
  id: string;
  name: string;
  description: string;
  basePrice: number;
  minOrder: number;
}

export default function HomePage() {
  const [services, setServices] = useState<Service[]>([]);
  const [selectedServiceId, setSelectedServiceId] = useState<string>("");
  const [quantity, setQuantity] = useState<number>(12);
  const [materialExtra, setMaterialExtra] = useState<number>(0);

  useEffect(() => {
    fetch("/api/catalog")
      .then((res) => res.json())
      .then((data) => {
        if (data.services) {
          setServices(data.services);
          if (data.services.length > 0) setSelectedServiceId(data.services[0].id);
        }
      });
  }, []);

  const activeService = services.find((s) => s.id === selectedServiceId);
  const discount = quantity >= 50 ? 5000 : quantity >= 24 ? 2500 : 0;
  const unitPrice = activeService ? activeService.basePrice + materialExtra - discount : 0;
  const totalEstimate = unitPrice * quantity;

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-100">
      {/* Navbar */}
      <nav className="sticky top-0 z-50 border-b border-red-950/60 bg-neutral-950/85 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-2 text-xl font-extrabold tracking-wider text-red-500">
            <Layers className="h-6 w-6" />
            <span>PHUNK SABLON</span>
          </div>
          <div className="flex items-center gap-4 text-sm font-medium">
            <Link href="#layanan" className="hidden hover:text-red-400 sm:block">Layanan</Link>
            <Link href="#kalkulator" className="hidden hover:text-red-400 sm:block">Cek Harga</Link>
            <Link href="/track" className="flex items-center gap-1 rounded-lg border border-neutral-800 bg-neutral-900 px-3 py-2 hover:border-red-500/50 hover:text-red-400">
              <Search className="h-4 w-4" /> Lacak Pesanan
            </Link>
            <Link href="/order" className="rounded-lg bg-red-600 px-4 py-2 font-semibold text-white shadow-md shadow-red-600/20 hover:bg-red-500">
              Pesan Sekarang
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="mx-auto max-w-6xl px-6 py-20 text-center">
        <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-red-500/30 bg-red-500/10 px-4 py-1.5 text-xs font-medium text-red-400">
          <Sparkles className="h-3.5 w-3.5" /> Vendor Sablon Kaos Distro, Komunitas & Event
        </div>
        <h1 className="mx-auto max-w-3xl text-4xl font-extrabold tracking-tight sm:text-6xl">
          Cetak Kaos Custom Berkualitas Bersama <span className="text-red-500">PHUNK SABLON</span>
        </h1>
        <p className="mx-auto mt-6 max-w-2xl text-neutral-400 sm:text-lg">
          Melayani sablon Plastisol, DTF satuan maupun lusinan, hingga Rubber dengan bahan Cotton Combed premium. Proses cepat, warna tajam, dan bergaransi.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-4">
          <Link href="/order" className="rounded-xl bg-red-600 px-8 py-3.5 font-bold text-white shadow-lg shadow-red-600/25 hover:bg-red-500">
            Mulai Buat Pesanan
          </Link>
          <a href="#kalkulator" className="rounded-xl border border-neutral-800 bg-neutral-900 px-8 py-3.5 font-semibold hover:border-red-500/40 hover:bg-neutral-800">
            Hitung Estimasi Biaya
          </a>
        </div>
      </section>

      {/* Katalog Layanan */}
      <section id="layanan" className="mx-auto max-w-6xl px-6 py-16">
        <h2 className="mb-2 text-center text-3xl font-bold">Pilihan Jenis Sablon</h2>
        <p className="mb-10 text-center text-neutral-400">Sesuaikan teknik cetak dengan kebutuhan desain dan anggaran Anda</p>
        <div className="grid gap-6 md:grid-cols-3">
          {services.map((srv) => (
            <div key={srv.id} className="flex flex-col justify-between rounded-2xl border border-neutral-800 bg-neutral-900/70 p-6 transition hover:border-red-500/50">
              <div>
                <span className="rounded-md bg-red-500/10 px-2.5 py-1 text-xs font-medium text-red-400">
                  Min. Order {srv.minOrder} pcs
                </span>
                <h3 className="mt-4 text-xl font-bold">{srv.name}</h3>
                <p className="mt-2 text-sm leading-relaxed text-neutral-400">{srv.description}</p>
              </div>
              <div className="mt-6 border-t border-neutral-800 pt-4">
                <p className="text-xs text-neutral-400">Mulai dari</p>
                <p className="text-2xl font-extrabold text-red-500">
                  Rp {srv.basePrice.toLocaleString("id-ID")} <span className="text-xs font-normal text-neutral-400">/ pcs</span>
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Kalkulator Estimasi Harga */}
      <section id="kalkulator" className="mx-auto max-w-4xl px-6 py-16">
        <div className="rounded-3xl border border-neutral-800 bg-neutral-900 p-8 shadow-xl">
          <div className="mb-6 flex items-center gap-3">
            <Calculator className="h-7 w-7 text-red-500" />
            <h2 className="text-2xl font-bold">Kalkulator Simulasi Harga</h2>
          </div>
          <div className="grid gap-6 md:grid-cols-2">
            <div className="space-y-4">
              <div>
                <label className="mb-1.5 block text-sm text-neutral-300">Jenis Sablon</label>
                <select
                  value={selectedServiceId}
                  onChange={(e) => setSelectedServiceId(e.target.value)}
                  className="w-full rounded-xl border border-neutral-800 bg-neutral-950 p-3 text-sm focus:border-red-500 focus:outline-none"
                >
                  {services.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name} (Rp {s.basePrice.toLocaleString("id-ID")}/pcs)
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1.5 block text-sm text-neutral-300">Bahan Kaos</label>
                <select
                  value={materialExtra}
                  onChange={(e) => setMaterialExtra(Number(e.target.value))}
                  className="w-full rounded-xl border border-neutral-800 bg-neutral-950 p-3 text-sm focus:border-red-500 focus:outline-none"
                >
                  <option value={0}>Cotton Combed 30s (Standar Distro - Gratis)</option>
                  <option value={7000}>Cotton Combed 24s (Lebih Tebal +Rp 7.000/pcs)</option>
                  <option value={15000}>Cotton Heavyweight 16s (+Rp 15.000/pcs)</option>
                </select>
              </div>
              <div>
                <label className="mb-1.5 block text-sm text-neutral-300">Jumlah Pesanan (Pcs)</label>
                <input
                  type="number"
                  min={1}
                  value={quantity}
                  onChange={(e) => setQuantity(Math.max(1, Number(e.target.value)))}
                  className="w-full rounded-xl border border-neutral-800 bg-neutral-950 p-3 text-sm focus:border-red-500 focus:outline-none"
                />
                {discount > 0 && (
                  <p className="mt-1 text-xs text-emerald-400">
                    Diskon grosir aktif: potongan Rp {discount.toLocaleString("id-ID")}/pcs!
                  </p>
                )}
              </div>
            </div>

            <div className="flex flex-col justify-between rounded-2xl border border-neutral-800 bg-neutral-950 p-6">
              <div>
                <p className="text-sm text-neutral-400">Estimasi Harga Satuan</p>
                <p className="text-xl font-bold">Rp {unitPrice.toLocaleString("id-ID")} / pcs</p>
                <div className="my-4 border-t border-neutral-800" />
                <p className="text-sm text-neutral-400">Total Estimasi Biaya ({quantity} pcs)</p>
                <p className="mt-1 text-3xl font-extrabold text-red-500">
                  Rp {totalEstimate.toLocaleString("id-ID")}
                </p>
              </div>
              <Link
                href="/order"
                className="mt-6 block w-full rounded-xl bg-red-600 py-3 text-center font-bold text-white hover:bg-red-500"
              >
                Lanjut Form Pemesanan
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-neutral-900 py-8 text-center text-sm text-neutral-500">
        <p>© 2026 PHUNK SABLON. Pembayaran mendukung QRIS, DANA, OVO & Transfer Bank Lokal.</p>
        <Link href="/admin/login" className="mt-2 inline-block text-xs text-neutral-600 hover:text-red-400">
          Login Admin
        </Link>
      </footer>
    </div>
  );
}
