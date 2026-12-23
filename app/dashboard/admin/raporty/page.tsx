"use client";

import { useEffect, useState } from "react";

type ReportRow = {
  product?: string;
  reason?: string;
  status?: string;
  month?: string;
  total: number;
  quantity?: string;
};

type Report = {
  summary: { total: number };
  by_product: ReportRow[];
  by_reason: ReportRow[];
  by_status: ReportRow[];
  by_month: ReportRow[];
};

type Reports = {
  complaints: Report;
  losses: Report;
};

function Chart({
  title,
  rows,
  field,
  color,
}: {
  title: string;
  rows: ReportRow[];
  field: "product" | "reason" | "status" | "month";
  color: string;
}) {
  const max = Math.max(1, ...rows.map((row) => Number(row.total)));

  return (
    <div className="min-w-0 rounded-3xl bg-white p-4 shadow-sm border border-slate-200 sm:p-6">
      <h2 className="text-xl font-bold mb-6">{title}</h2>

      {rows.length === 0 && (
        <p className="text-slate-500">Brak danych.</p>
      )}

      <div className="space-y-5">
        {rows.map((row, index) => (
          <div key={index}>
            <div className="flex justify-between gap-3 mb-2 text-sm">
              <span className="min-w-0 break-words capitalize">
                {String(row[field] ?? "")
                  .replace(/_/g, " ")
                  .replace(/^zgloszona$/, "zgłoszona")}
              </span>

              <span className="shrink-0 font-bold">
                {row.total}
              </span>
            </div>

            <div className="h-4 rounded-full bg-slate-100 overflow-hidden">
              <div
                className={`h-full rounded-full ${color}`}
                style={{
                  width: `${(Number(row.total) / max) * 100}%`,
                }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function ReportsPage() {
  const [data, setData] = useState<Reports | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [tab, setTab] = useState<"complaints" | "losses">(
    "complaints"
  );

  async function handleLogout() {
    await fetch("/api/php/logout.php", {
      credentials: "include",
    });

    window.location.href = "/";
  }

  useEffect(() => {
    async function loadReports() {
      try {
        const response = await fetch(
          "/api/php/admin_reports.php",
          {
            credentials: "include",
            cache: "no-store",
          }
        );

        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(
            result.message || "Nie udało się pobrać raportów"
          );
        }

        setData(result.data);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Błąd połączenia z serwerem"
        );
      } finally {
        setLoading(false);
      }
    }

    loadReports();
  }, []);

  const report = data?.[tab];

  const color =
    tab === "complaints" ? "bg-green-600" : "bg-orange-500";

  return (
    <main className="min-h-screen min-w-0 w-full bg-slate-100 text-slate-900">
      <div className="flex min-h-screen min-w-0 w-full">

        <aside className="hidden w-72 shrink-0 flex-col justify-between bg-slate-950 px-6 py-8 text-white lg:flex">
          <div>
            <div className="mb-10 flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-green-600 text-xl">
                🥬
              </div>

              <div>
                <div className="text-sm text-slate-400">
                  Panel admina
                </div>

                <div className="text-lg font-bold">
                  Hurtownia
                </div>
              </div>
            </div>

            <nav className="space-y-2">
              <MenuItem
                label="Dashboard"
                href="/dashboard/admin"
              />

              <MenuItem
                label="Użytkownicy"
                href="/dashboard/admin/uzytkownicy"
              />

              <MenuItem
                label="Klienci"
                href="/dashboard/admin/klienci"
              />

              <MenuItem
                label="Produkty"
                href="/dashboard/admin/produkty"
              />

              <MenuItem
                label="Reklamacje"
                href="/dashboard/admin/reklamacje"
              />

              <MenuItem
                label="Straty"
                href="/dashboard/admin/straty"
              />

              <MenuItem
                label="Raporty"
                href="/dashboard/admin/raporty"
                active
              />

              <MenuItem
                label="Profil"
                href="/dashboard/admin/profil"
              />
            </nav>
          </div>

          <button
            onClick={handleLogout}
            className="w-full rounded-2xl bg-red-600 px-4 py-3 text-sm font-semibold text-white hover:bg-red-700"
          >
            Wyloguj się
          </button>
        </aside>

        <div className="min-w-0 flex-1">
          <header className="border-b border-slate-200 bg-white">
            <div className="mx-auto max-w-7xl px-4 py-5 sm:px-6 lg:px-10">
              <p className="text-sm font-semibold uppercase tracking-wider text-green-700">
                Raporty i statystyki
              </p>

              <h1 className="mt-1 break-words text-2xl font-black text-slate-900 sm:text-3xl">
                Analiza reklamacji i strat
              </h1>

              <p className="mt-2 text-sm text-slate-500 sm:text-base">
                Zestawienia danych dotyczących działalności hurtowni.
              </p>
            </div>
          </header>

          <section className="mx-auto w-full min-w-0 max-w-7xl space-y-8 px-4 py-6 sm:px-6 sm:py-8 lg:px-10">

            {loading ? (
              <div className="rounded-2xl bg-white p-6 text-slate-500">
                Ładowanie raportów...
              </div>
            ) : error || !data || !report ? (
              <div className="break-words rounded-2xl bg-red-50 p-4 text-red-700">
                {error || "Brak danych"}
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                  <div className="min-w-0 bg-white rounded-3xl p-6 border border-slate-200 shadow-sm">
                    <div className="text-3xl mb-3">📦</div>

                    <p className="text-slate-500">
                      Reklamacje
                    </p>

                    <p className="text-4xl font-extrabold mt-2">
                      {data.complaints.summary.total}
                    </p>
                  </div>

                  <div className="min-w-0 bg-white rounded-3xl p-6 border border-slate-200 shadow-sm">
                    <div className="text-3xl mb-3">📉</div>

                    <p className="text-slate-500">
                      Straty
                    </p>

                    <p className="text-4xl font-extrabold mt-2">
                      {data.losses.summary.total}
                    </p>
                  </div>

                  <div className="min-w-0 bg-white rounded-3xl p-6 border border-slate-200 shadow-sm">
                    <div className="text-3xl mb-3">📊</div>

                    <p className="text-slate-500">
                      Wszystkie zgłoszenia
                    </p>

                    <p className="text-4xl font-extrabold mt-2">
                      {Number(data.complaints.summary.total) +
                        Number(data.losses.summary.total)}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-3">
                  <button
                    onClick={() => setTab("complaints")}
                    className={`flex-1 rounded-xl px-4 py-3 text-sm font-semibold sm:flex-none sm:px-6 sm:text-base ${
                      tab === "complaints"
                        ? "bg-green-700 text-white"
                        : "bg-white text-slate-700"
                    }`}
                  >
                    Reklamacje
                  </button>

                  <button
                    onClick={() => setTab("losses")}
                    className={`flex-1 rounded-xl px-4 py-3 text-sm font-semibold sm:flex-none sm:px-6 sm:text-base ${
                      tab === "losses"
                        ? "bg-green-700 text-white"
                        : "bg-white text-slate-700"
                    }`}
                  >
                    Straty
                  </button>
                </div>

                <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                  <Chart
                    title="Zgłoszenia według produktów"
                    rows={report.by_product}
                    field="product"
                    color={color}
                  />

                  <Chart
                    title="Najczęstsze przyczyny"
                    rows={report.by_reason}
                    field="reason"
                    color={color}
                  />

                  <Chart
                    title="Podział według statusów"
                    rows={report.by_status}
                    field="status"
                    color={color}
                  />

                  <Chart
                    title="Zgłoszenia według miesięcy"
                    rows={report.by_month}
                    field="month"
                    color={color}
                  />
                </div>

                <div className="w-full min-w-0 overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
                  <h2 className="p-4 text-lg font-bold sm:p-6 sm:text-xl">
                    Szczegółowe zestawienie produktów
                  </h2>

                  <p className="px-4 pb-3 text-xs text-slate-500 lg:hidden">
                    Przesuń tabelę w bok, aby zobaczyć wszystkie dane.
                  </p>

                  <div className="w-full overflow-x-auto">
                    <table className="w-full min-w-[450px] text-left text-sm sm:text-base">
                      <thead className="bg-slate-50 text-slate-600">
                        <tr>
                          <th className="p-4">
                            Produkt
                          </th>

                          <th className="p-4">
                            Liczba zgłoszeń
                          </th>

                          <th className="p-4">
                            Łączna ilość
                          </th>
                        </tr>
                      </thead>

                      <tbody>
                        {report.by_product.map((row, index) => (
                          <tr
                            key={index}
                            className="border-t border-slate-100"
                          >
                            <td className="p-4">
                              {row.product}
                            </td>

                            <td className="whitespace-nowrap p-4">
                              {row.total}
                            </td>

                            <td className="whitespace-nowrap p-4">
                              {Number(row.quantity ?? 0).toLocaleString(
                                "pl-PL",
                                { maximumFractionDigits: 2 }
                              )}
                            </td>
                          </tr>
                        ))}

                        {report.by_product.length === 0 && (
                          <tr>
                            <td
                              colSpan={3}
                              className="p-6 text-slate-500"
                            >
                              Brak danych do wyświetlenia.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </>
            )}
          </section>
        </div>
      </div>
    </main>
  );
}

function MenuItem({
  label,
  href,
  active = false,
}: {
  label: string;
  href: string;
  active?: boolean;
}) {
  return (
    <button
      onClick={() => (window.location.href = href)}
      className={`block w-full rounded-2xl px-4 py-3 text-left ${
        active
          ? "bg-white/10 font-medium text-white"
          : "text-slate-300 hover:bg-white/5"
      }`}
    >
      {label}
    </button>
  );
}