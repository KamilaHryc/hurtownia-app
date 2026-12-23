"use client";

import { useEffect, useMemo, useState } from "react";

type Product = {
    id: number;
    name: string;
    category: string;
    unit: string;
    price: string;
};

export default function ProductsPage() {
    const [items, setItems] = useState<Product[]>([]);
    const [search, setSearch] = useState("");
    const [error, setError] = useState("");

    async function handleLogout() {
        await fetch("/api/php/logout.php", {
            method: "GET",
            credentials: "include",
        });

        window.location.href = "/";
    }

    async function loadProducts() {
        try {
            const res = await fetch("/api/php/products_list.php", {
                credentials: "include",
            });

            const text = await res.text();
            const json = JSON.parse(text.trim().replace(/^\uFEFF/, ""));

            if (!res.ok || !json.success) {
                setError(json.message || "Błąd pobierania produktów");
                return;
            }

            setItems(json.items || []);
        } catch {
            setError("Błąd połączenia z backendem");
        }
    }

    const filtered = useMemo(() => {
        const q = search.toLowerCase();

        return items.filter((item) =>
            [item.name, item.category, item.unit, item.price]
                .join(" ")
                .toLowerCase()
                .includes(q)
        );
    }, [items, search]);

    useEffect(() => {
        loadProducts();
    }, []);

    return (
        <main className="min-h-screen min-w-0 w-full bg-slate-100">
            <div className="flex min-h-screen min-w-0 w-full">
                <aside className="hidden w-72 shrink-0 flex-col justify-between bg-slate-950 px-6 py-8 text-white lg:flex">
                    <div>
                        <div className="mb-10 flex items-center gap-3">
                            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-green-600 text-xl">
                                🥬
                            </div>

                            <div>
                                <div className="text-sm text-slate-400">
                                    Panel pracownika
                                </div>

                                <div className="text-lg font-bold">
                                    Hurtownia
                                </div>
                            </div>
                        </div>

                        <nav className="space-y-2">
                            <button
                                onClick={() =>
                                    (window.location.href = "/dashboard/pracownik")
                                }
                                className="block w-full rounded-2xl px-4 py-3 text-left text-slate-300 hover:bg-white/5"
                            >
                                Dashboard
                            </button>

                            <button
                                onClick={() =>
                                    (window.location.href =
                                        "/dashboard/pracownik/reklamacje")
                                }
                                className="block w-full rounded-2xl px-4 py-3 text-left text-slate-300 hover:bg-white/5"
                            >
                                Reklamacje
                            </button>

                            <button
                                onClick={() =>
                                    (window.location.href =
                                        "/dashboard/pracownik/straty")
                                }
                                className="block w-full rounded-2xl px-4 py-3 text-left text-slate-300 hover:bg-white/5"
                            >
                                Straty
                            </button>

                            <button
                                onClick={() =>
                                    (window.location.href =
                                        "/dashboard/pracownik/produkty")
                                }
                                className="block w-full rounded-2xl bg-white/10 px-4 py-3 text-left font-medium"
                            >
                                Produkty
                            </button>

                            <button
                                onClick={() =>
                                    (window.location.href =
                                        "/dashboard/pracownik/profil")
                                }
                                className="block w-full rounded-2xl px-4 py-3 text-left text-slate-300 hover:bg-white/5"
                            >
                                Profil
                            </button>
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
                                Produkty
                            </p>

                            <h1 className="mt-1 break-words text-2xl font-black text-slate-900 sm:text-3xl">
                                Lista produktów
                            </h1>

                            <p className="mt-2 text-sm text-slate-500 sm:text-base">
                                Przeglądanie i wyszukiwanie produktów.
                            </p>
                        </div>
                    </header>

                    <section className="mx-auto w-full min-w-0 max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-10">

                        <div className="mb-6 break-words rounded-2xl border border-green-200 bg-green-50 p-4 text-sm leading-6 text-green-800">
                            Dodawanie, edycja i usuwanie produktów są dostępne
                            wyłącznie dla administratora.
                        </div>

                        <div className="mb-6 min-w-0 rounded-3xl bg-white p-4 shadow-sm ring-1 ring-slate-200 sm:p-5">
                            <input
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Szukaj po nazwie, kategorii, jednostce lub cenie..."
                                className="w-full min-w-0 rounded-2xl border border-slate-300 px-4 py-3 outline-none focus:border-green-600 focus:ring-4 focus:ring-green-100"
                            />
                        </div>

                        {error && (
                            <div className="mb-6 break-words rounded-xl bg-red-50 p-4 text-red-700">
                                {error}
                            </div>
                        )}

                        <p className="mb-3 text-xs leading-5 text-slate-500 lg:hidden">
                            Przesuń tabelę w bok, aby zobaczyć wszystkie dane
                            dotyczące produktów.
                        </p>

                        <div className="w-full min-w-0 overflow-hidden rounded-3xl bg-white shadow-sm ring-1 ring-slate-200">
                            <div className="w-full overflow-x-auto">
                                <table className="w-full min-w-[500px] text-left text-sm sm:text-base">
                                    <thead className="bg-slate-50 text-sm uppercase text-slate-500">
                                        <tr>
                                            <th className="p-4">Nazwa</th>
                                            <th className="p-4">Kategoria</th>
                                            <th className="p-4">Jednostka</th>
                                            <th className="p-4">Cena</th>
                                        </tr>
                                    </thead>

                                    <tbody>
                                        {filtered.map((item) => (
                                            <tr
                                                key={item.id}
                                                className="border-t border-slate-100"
                                            >
                                                <td className="p-4 font-semibold">
                                                    {item.name}
                                                </td>

                                                <td className="p-4">
                                                    {item.category}
                                                </td>

                                                <td className="whitespace-nowrap p-4">
                                                    {item.unit}
                                                </td>

                                                <td className="whitespace-nowrap p-4">
                                                    {item.price} zł
                                                </td>
                                            </tr>
                                        ))}

                                        {filtered.length === 0 && (
                                            <tr>
                                                <td
                                                    colSpan={4}
                                                    className="p-6 text-slate-500"
                                                >
                                                    Brak produktów do wyświetlenia.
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