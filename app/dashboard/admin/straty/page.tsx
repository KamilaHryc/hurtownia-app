"use client";

import { useEffect, useMemo, useState } from "react";

type Loss = {
    id: number;
    loss_date: string;
    quantity: string;
    reason: string;
    description: string;
    status: string;
    product_name: string;
    category: string;
    unit: string;
    author_id: number;
    author_username: string;
    author_name: string;
};

export default function AdminLossesPage() {
    const [items, setItems] = useState<Loss[]>([]);
    const [search, setSearch] = useState("");
    const [authorFilter, setAuthorFilter] = useState("");
    const [statusFilter, setStatusFilter] = useState("");
    const [error, setError] = useState("");

    async function handleLogout() {
        await fetch("/api/php/logout.php", {
            credentials: "include",
        });
        window.location.href = "/";
    }

    async function loadLosses() {
        try {
            const res = await fetch("/api/php/admin_losses.php", {
                credentials: "include",
            });

            const json = JSON.parse(
                (await res.text()).trim().replace(/^\uFEFF/, "")
            );

            if (!res.ok || !json.success) {
                setError(json.message || "Nie udało się pobrać strat");
                return;
            }

            setItems(json.items || []);
        } catch {
            setError("Błąd połączenia z backendem");
        }
    }

    const authors = useMemo(() => {
        const map = new Map<string, string>();

        items.forEach((item) => {
            map.set(
                String(item.author_id),
                `${item.author_name} (${item.author_username})`
            );
        });

        return Array.from(map.entries());
    }, [items]);

    const filtered = useMemo(() => {
        const q = search.toLowerCase();

        return items.filter((item) => {
            const matchesSearch = [
                item.id,
                item.loss_date,
                item.product_name,
                item.category,
                item.unit,
                item.reason,
                item.description,
                item.status,
                formatStatus(item.status),
                item.author_name,
                item.author_username,
            ]
                .join(" ")
                .toLowerCase()
                .includes(q);

            const matchesAuthor =
                authorFilter === "" ||
                String(item.author_id) === authorFilter;

            const matchesStatus =
                statusFilter === "" ||
                item.status === statusFilter;

            return matchesSearch && matchesAuthor && matchesStatus;
        });
    }, [items, search, authorFilter, statusFilter]);

    useEffect(() => {
        loadLosses();
    }, []);

    return (
        <main className="min-h-screen min-w-0 bg-slate-100">
            <div className="flex min-h-screen min-w-0">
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
                                active
                            />
                            <MenuItem
                                label="Raporty"
                                href="/dashboard/admin/raporty"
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
                                Straty
                            </p>

                            <h1 className="mt-1 break-words text-2xl font-black text-slate-900 sm:text-3xl">
                                Zarządzanie stratami
                            </h1>

                            <p className="mt-2 text-sm leading-6 text-slate-500 sm:text-base">
                                Lista wszystkich strat, autor zgłoszenia,
                                wyszukiwanie, filtrowanie i szczegóły.
                            </p>
                        </div>
                    </header>

                    <section className="mx-auto w-full min-w-0 max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-10">
                        <div className="mb-6 grid min-w-0 grid-cols-1 gap-4 rounded-3xl bg-white p-4 shadow-sm ring-1 ring-slate-200 sm:p-5 xl:grid-cols-[minmax(0,1fr)_minmax(0,300px)_minmax(0,240px)]">
                            <input
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Szukaj po produkcie, statusie, autorze, powodzie..."
                                className="w-full min-w-0 rounded-2xl border border-slate-300 px-4 py-3 outline-none focus:border-green-600 focus:ring-4 focus:ring-green-100"
                            />

                            <select
                                value={authorFilter}
                                onChange={(e) => setAuthorFilter(e.target.value)}
                                className="w-full min-w-0 rounded-2xl border border-slate-300 px-4 py-3 outline-none focus:border-green-600 focus:ring-4 focus:ring-green-100"
                            >
                                <option value="">Wszyscy autorzy</option>

                                {authors.map(([id, label]) => (
                                    <option key={id} value={id}>
                                        {label}
                                    </option>
                                ))}
                            </select>

                            <select
                                value={statusFilter}
                                onChange={(e) => setStatusFilter(e.target.value)}
                                className="w-full min-w-0 rounded-2xl border border-slate-300 px-4 py-3 outline-none focus:border-green-600 focus:ring-4 focus:ring-green-100"
                            >
                                <option value="">Wszystkie statusy</option>
                                <option value="zgloszona">zgłoszona</option>
                                <option value="zatwierdzona">
                                    zatwierdzona
                                </option>
                                <option value="odrzucona">odrzucona</option>
                            </select>
                        </div>

                        {error && (
                            <div className="mb-6 break-words rounded-xl bg-red-50 p-4 text-red-700">
                                {error}
                            </div>
                        )}

                        <div className="mb-6 grid min-w-0 grid-cols-1 gap-4 md:grid-cols-3 md:gap-6">
                            <Summary
                                title="Wszystkie"
                                value={items.length}
                                description="Łączna liczba strat"
                            />

                            <Summary
                                title="Zgłoszone"
                                value={
                                    items.filter(
                                        (item) => item.status === "zgloszona"
                                    ).length
                                }
                                description="Oczekują na decyzję"
                            />

                            <Summary
                                title="Zatwierdzone"
                                value={
                                    items.filter(
                                        (item) =>
                                            item.status === "zatwierdzona"
                                    ).length
                                }
                                description="Zaakceptowane przez admina"
                            />
                        </div>

                        <p className="mb-3 text-xs leading-5 text-slate-500 lg:hidden">
                            Przesuń tabelę w bok, aby zobaczyć wszystkie dane
                            i statusy strat.
                        </p>

                        <div className="w-full min-w-0 overflow-hidden rounded-3xl bg-white shadow-sm ring-1 ring-slate-200">
                            <div className="w-full overflow-x-auto">
                                <table className="w-full min-w-[900px] text-left text-sm sm:text-base">
                                    <thead className="bg-slate-50 text-sm uppercase text-slate-500">
                                        <tr>
                                            <th className="p-4">ID</th>
                                            <th className="p-4">Data</th>
                                            <th className="p-4">Produkt</th>
                                            <th className="p-4">Ilość</th>
                                            <th className="p-4">Autor</th>
                                            <th className="p-4">Powód</th>
                                            <th className="p-4">Status</th>
                                        </tr>
                                    </thead>

                                    <tbody>
                                        {filtered.map((item) => (
                                            <tr
                                                key={item.id}
                                                onClick={() =>
                                                    (window.location.href =
                                                        `/dashboard/admin/straty/${item.id}`)
                                                }
                                                className="cursor-pointer border-t border-slate-100 transition hover:bg-slate-50"
                                            >
                                                <td className="whitespace-nowrap p-4 font-semibold">
                                                    #{item.id}
                                                </td>

                                                <td className="whitespace-nowrap p-4">
                                                    {item.loss_date}
                                                </td>

                                                <td className="p-4">
                                                    <div className="font-medium text-slate-900">
                                                        {item.product_name}
                                                    </div>
                                                    <div className="text-xs text-slate-500">
                                                        {item.category}
                                                    </div>
                                                </td>

                                                <td className="whitespace-nowrap p-4">
                                                    {item.quantity} {item.unit}
                                                </td>

                                                <td className="p-4">
                                                    <div className="font-medium text-slate-900">
                                                        {item.author_name}
                                                    </div>
                                                    <div className="text-xs text-slate-500">
                                                        {item.author_username}
                                                    </div>
                                                </td>

                                                <td className="p-4">
                                                    {item.reason}
                                                </td>

                                                <td className="whitespace-nowrap p-4">
                                                    <StatusBadge
                                                        status={item.status}
                                                    />
                                                </td>
                                            </tr>
                                        ))}

                                        {filtered.length === 0 && (
                                            <tr>
                                                <td
                                                    colSpan={7}
                                                    className="p-6 text-slate-500"
                                                >
                                                    Brak strat do wyświetlenia.
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </section>
                </div>
            </div>
        </main>
    );
}

function Summary({
    title,
    value,
    description,
}: {
    title: string;
    value: number;
    description: string;
}) {
    return (
        <div className="min-w-0 rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200 sm:p-6">
            <div className="text-sm font-semibold uppercase tracking-wide text-slate-500">
                {title}
            </div>

            <div className="mt-3 text-3xl font-black text-slate-900 sm:text-4xl">
                {value}
            </div>

            <div className="mt-2 text-sm text-slate-500">
                {description}
            </div>
        </div>
    );
}

function formatStatus(status: string) {
    if (status === "zgloszona") {
        return "zgłoszona";
    }

    return status.replace(/_/g, " ");
}

function StatusBadge({ status }: { status: string }) {
    const classes =
        status === "zatwierdzona"
            ? "bg-green-50 text-green-700"
            : status === "odrzucona"
                ? "bg-red-50 text-red-700"
                : "bg-yellow-50 text-yellow-700";

    return (
        <span
            className={`inline-block whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold ${classes}`}
        >
            {formatStatus(status)}
        </span>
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