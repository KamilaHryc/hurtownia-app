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
    <div className="rounded-3xl bg-white p-6 shadow-sm border border-slate-200">
      <h2 className="text-xl font-bold mb-6">{title}</h2>

      {rows.length === 0 && (
        <p className="text-slate-500">Brak danych.</p>
      )}

      <div className="space-y-5">
        {rows.map((row, index) => (
          <div key={index}>
            <div className="flex justify-between mb-2 text-sm">
              <span className="capitalize">
                {String(row[field] ?? "").replace(/_/g, " ")}
              </span>
              <span className="font-bold">{row.total}</span>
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

  if (loading) {
    return <div className="p-10">Ładowanie raportów...</div>;
  }

  if (error || !data) {
    return (
      <div className="p-10 text-red-600">
        {error || "Brak danych"}
      </div>
    );
  }

  const report = data[tab];
  const color =
    tab === "complaints" ? "bg-green-600" : "bg-orange-500";

  return (
    <main className="min-h-screen bg-slate-100 text-slate-900">
      <header className="bg-white border-b px-10 py-6">
        <p className="text-green-700 font-semibold text-sm">
          RAPORTY I STATYSTYKI
        </p>

        <h1 className="text-3xl font-extrabold mt-1">
          Analiza reklamacji i strat
        </h1>

        <p className="text-slate-500 mt-2">
          Zestawienia danych dotyczących działalności hurtowni.
        </p>
      </header>

      <div className="p-8 space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="bg-white rounded-3xl p-6 border shadow-sm">
            <div className="text-3xl mb-3">📦</div>
            <p className="text-slate-500">Reklamacje</p>
            <p className="text-4xl font-extrabold mt-2">
              {data.complaints.summary.total}
            </p>
          </div>

          <div className="bg-white rounded-3xl p-6 border shadow-sm">
            <div className="text-3xl mb-3">📉</div>
            <p className="text-slate-500">Straty</p>
            <p className="text-4xl font-extrabold mt-2">
              {data.losses.summary.total}
            </p>
          </div>

          <div className="bg-white rounded-3xl p-6 border shadow-sm">
            <div className="text-3xl mb-3">📊</div>
            <p className="text-slate-500">Wszystkie zgłoszenia</p>
            <p className="text-4xl font-extrabold mt-2">
              {Number(data.complaints.summary.total) +
                Number(data.losses.summary.total)}
            </p>
          </div>
        </div>

        <div className="flex gap-3">
          <button
            onClick={() => setTab("complaints")}
            className={`px-6 py-3 rounded-xl font-semibold ${
              tab === "complaints"
                ? "bg-green-700 text-white"
                : "bg-white text-slate-700"
            }`}
          >
            Reklamacje
          </button>

          <button
            onClick={() => setTab("losses")}
            className={`px-6 py-3 rounded-xl font-semibold ${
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

        <div className="bg-white rounded-3xl border shadow-sm overflow-hidden">
          <h2 className="text-xl font-bold p-6">
            Szczegółowe zestawienie produktów
          </h2>

          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-slate-50 text-slate-600">
                <tr>
                  <th className="p-4">Produkt</th>
                  <th className="p-4">Liczba zgłoszeń</th>
                  <th className="p-4">Łączna ilość</th>
                </tr>
              </thead>

              <tbody>
                {report.by_product.map((row, index) => (
                  <tr key={index} className="border-t">
                    <td className="p-4">{row.product}</td>
                    <td className="p-4">{row.total}</td>
                    <td className="p-4">
                      {Number(row.quantity ?? 0).toLocaleString(
                        "pl-PL",
                        { maximumFractionDigits: 2 }
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </main>
  );
}