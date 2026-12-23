"use client";

import { useEffect, useMemo, useState } from "react";

type Product = {
    id: number;
    name: string;
    category: string;
    unit: string;
    price: string;
};

export default function AdminProductsPage() {
    const [items, setItems] = useState<Product[]>([]);
    const [search, setSearch] = useState("");
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");
    const [editing, setEditing] = useState<Product | null>(null);

    async function handleLogout() {
        await fetch("/api/php/logout.php", {
            credentials: "include",
        });
        window.location.href = "/";
    }

    async function loadProducts() {
        try {
            const res = await fetch("/api/php/admin_products.php", {
                credentials: "include",
            });

            const json = JSON.parse(
                (await res.text()).trim().replace(/^\uFEFF/, "")
            );

            if (!res.ok || !json.success) {
                setError(json.message || "Nie udało się pobrać produktów");
                return;
            }

            setItems(json.items || []);
        } catch {
            setError("Błąd połączenia z backendem");
        }
    }

    async function deleteProduct(product: Product) {
        if (!confirm(`Czy na pewno usunąć produkt ${product.name}?`)) return;

        setMessage("");
        setError("");

        try {
            const res = await fetch("/api/php/admin_product_delete.php", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                credentials: "include",
                body: JSON.stringify({ id: product.id }),
            });

            const json = JSON.parse(
                (await res.text()).trim().replace(/^\uFEFF/, "")
            );

            if (!res.ok || !json.success) {
                setError(json.message || "Nie udało się usunąć produktu");
                return;
            }

            setMessage("Produkt został usunięty");
            await loadProducts();
        } catch {
            setError("Błąd połączenia z backendem");
        }
    }

    async function updateProduct(e: React.FormEvent) {
        e.preventDefault();
        if (!editing) return;

        setMessage("");
        setError("");

        try {
            const res = await fetch("/api/php/admin_product_update.php", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                credentials: "include",
                body: JSON.stringify(editing),
            });

            const json = JSON.parse(
                (await res.text()).trim().replace(/^\uFEFF/, "")
            );

            if (!res.ok || !json.success) {
                setError(json.message || "Nie udało się zapisać zmian");
                return;
            }

            setMessage("Produkt został zaktualizowany");
            setEditing(null);
            await loadProducts();
        } catch {
            setError("Błąd połączenia z backendem");
        }
    }

    const filtered = useMemo(() => {
        const q = search.toLowerCase();

        return items.filter((item) =>
            [item.id, item.name, item.category, item.unit, item.price]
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
                                active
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
                        <div className="mx-auto flex max-w-7xl flex-col items-start gap-4 px-4 py-5 sm:px-6 xl:flex-row xl:items-center xl:justify-between lg:px-10">
                            <div className="min-w-0">
                                <p className="text-sm font-semibold uppercase tracking-wider text-green-700">
                                    Produkty
                                </p>

                                <h1 className="mt-1 break-words text-2xl font-black text-slate-900 sm:text-3xl">
                                    Zarządzanie produktami
                                </h1>

                                <p className="mt-2 text-sm text-slate-500 sm:text-base">
                                    Dodawanie, edycja, usuwanie i wyszukiwanie produktów.
                                </p>
                            </div>

                            <button
                                onClick={() =>
                                    (window.location.href =
                                        "/dashboard/admin/produkty/dodaj")
                                }
                                className="w-full shrink-0 rounded-2xl bg-green-700 px-5 py-3 text-sm font-semibold text-white hover:bg-green-800 sm:w-auto"
                            >
                                Dodaj produkt
                            </button>
                        </div>
                    </header>

                    <section className="mx-auto w-full min-w-0 max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-10">
                        <div className="mb-6 min-w-0 rounded-3xl bg-white p-4 shadow-sm ring-1 ring-slate-200 sm:p-5">
                            <input
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Szukaj po nazwie, kategorii, jednostce lub cenie..."
                                className="w-full min-w-0 rounded-2xl border border-slate-300 px-4 py-3 outline-none focus:border-green-600 focus:ring-4 focus:ring-green-100"
                            />
                        </div>

                        {message && (
                            <div className="mb-6 break-words rounded-xl bg-green-50 p-4 text-green-700">
                                {message}
                            </div>
                        )}

                        {error && !editing && (
                            <div className="mb-6 break-words rounded-xl bg-red-50 p-4 text-red-700">
                                {error}
                            </div>
                        )}

                        <p className="mb-3 text-xs leading-5 text-slate-500 lg:hidden">
                            Przesuń tabelę w bok, aby zobaczyć wszystkie dane
                            i dostępne akcje.
                        </p>

                        <div className="w-full min-w-0 overflow-hidden rounded-3xl bg-white shadow-sm ring-1 ring-slate-200">
                            <div className="w-full overflow-x-auto">
                                <table className="w-full min-w-[750px] text-left text-sm sm:text-base">
                                    <thead className="bg-slate-50 text-sm uppercase text-slate-500">
                                        <tr>
                                            <th className="p-4">ID</th>
                                            <th className="p-4">Nazwa</th>
                                            <th className="p-4">Kategoria</th>
                                            <th className="p-4">Jednostka</th>
                                            <th className="p-4">Cena</th>
                                            <th className="p-4 text-right">Akcje</th>
                                        </tr>
                                    </thead>

                                    <tbody>
                                        {filtered.map((product) => (
                                            <tr
                                                key={product.id}
                                                className="border-t border-slate-100"
                                            >
                                                <td className="whitespace-nowrap p-4 font-semibold">
                                                    #{product.id}
                                                </td>

                                                <td className="p-4 font-semibold">
                                                    {product.name}
                                                </td>

                                                <td className="p-4">
                                                    {product.category}
                                                </td>

                                                <td className="p-4">
                                                    {product.unit}
                                                </td>

                                                <td className="whitespace-nowrap p-4">
                                                    {product.price} zł
                                                </td>

                                                <td className="p-4">
                                                    <div className="flex justify-end gap-2">
                                                        <button
                                                            onClick={() => {
                                                                setError("");
                                                                setEditing(product);
                                                            }}
                                                            className="whitespace-nowrap rounded-xl bg-slate-100 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-200"
                                                        >
                                                            Edytuj
                                                        </button>

                                                        <button
                                                            onClick={() =>
                                                                deleteProduct(product)
                                                            }
                                                            className="whitespace-nowrap rounded-xl bg-red-50 px-3 py-2 text-sm font-medium text-red-700 hover:bg-red-100"
                                                        >
                                                            Usuń
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}

                                        {filtered.length === 0 && (
                                            <tr>
                                                <td
                                                    colSpan={6}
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

            {editing && (
                <Modal
                    title={`Edytuj produkt: ${editing.name}`}
                    onClose={() => {
                        setEditing(null);
                        setError("");
                    }}
                >
                    <form onSubmit={updateProduct} className="space-y-4">
                        <Input
                            label="Nazwa"
                            value={editing.name}
                            onChange={(value) =>
                                setEditing({ ...editing, name: value })
                            }
                        />

                        <div className="min-w-0">
                            <label className="mb-2 block text-sm font-bold text-slate-700">
                                Kategoria
                            </label>

                            <select
                                value={editing.category}
                                onChange={(e) =>
                                    setEditing({
                                        ...editing,
                                        category: e.target.value,
                                    })
                                }
                                className="w-full min-w-0 rounded-xl border border-slate-300 p-3 outline-none focus:border-green-600 focus:ring-4 focus:ring-green-100"
                            >
                                <option value="warzywo">warzywo</option>
                                <option value="owoc">owoc</option>
                            </select>
                        </div>

                        <div className="min-w-0">
                            <label className="mb-2 block text-sm font-bold text-slate-700">
                                Jednostka
                            </label>

                            <select
                                value={editing.unit}
                                onChange={(e) =>
                                    setEditing({
                                        ...editing,
                                        unit: e.target.value,
                                    })
                                }
                                className="w-full min-w-0 rounded-xl border border-slate-300 p-3 outline-none focus:border-green-600 focus:ring-4 focus:ring-green-100"
                            >
                                <option value="kg">kg</option>
                                <option value="szt">szt</option>
                            </select>
                        </div>

                        <Input
                            label="Cena"
                            type="number"
                            value={String(editing.price)}
                            onChange={(value) =>
                                setEditing({ ...editing, price: value })
                            }
                        />

                        {error && (
                            <div className="break-words rounded-xl bg-red-50 p-3 text-sm text-red-700">
                                {error}
                            </div>
                        )}

                        <button
                            type="submit"
                            className="w-full rounded-xl bg-green-700 py-3 font-semibold text-white hover:bg-green-800"
                        >
                            Zapisz zmiany
                        </button>
                    </form>
                </Modal>
            )}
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

function Input({
    label,
    value,
    onChange,
    type = "text",
}: {
    label: string;
    value: string;
    type?: string;
    onChange: (value: string) => void;
}) {
    return (
        <div className="min-w-0">
            <label className="mb-2 block text-sm font-bold text-slate-700">
                {label}
            </label>

            <input
                value={value}
                type={type}
                step={type === "number" ? "0.01" : undefined}
                min={type === "number" ? "0" : undefined}
                required
                onChange={(e) => onChange(e.target.value)}
                className="w-full min-w-0 rounded-xl border border-slate-300 p-3 outline-none focus:border-green-600 focus:ring-4 focus:ring-green-100"
            />
        </div>
    );
}

function Modal({
    title,
    children,
    onClose,
}: {
    title: string;
    children: React.ReactNode;
    onClose: () => void;
}) {
    return (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/60 p-3 sm:p-6">
            <div className="max-h-[90dvh] w-full min-w-0 max-w-xl overflow-y-auto rounded-3xl bg-white p-4 shadow-2xl sm:p-8">
                <div className="mb-6 flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <h2 className="min-w-0 break-words text-xl font-black text-slate-900 sm:text-2xl">
                        {title}
                    </h2>

                    <button
                        type="button"
                        onClick={onClose}
                        className="shrink-0 rounded-xl bg-slate-100 px-3 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-200"
                    >
                        Zamknij
                    </button>
                </div>

                {children}
            </div>
        </div>
    );
}