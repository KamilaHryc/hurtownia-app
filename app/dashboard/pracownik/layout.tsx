"use client";

import { useEffect, useState, type ReactNode } from "react";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";

export default function EmployeeLayout({
    children,
}: {
    children: ReactNode;
}) {
    const router = useRouter();
    const pathname = usePathname();
    const [verifiedPath, setVerifiedPath] = useState("");
    const [menuOpen, setMenuOpen] = useState(false);

    const menuItems = [
        { name: "Dashboard", href: "/dashboard/pracownik" },
        { name: "Reklamacje", href: "/dashboard/pracownik/reklamacje" },
        { name: "Straty", href: "/dashboard/pracownik/straty" },
        { name: "Produkty", href: "/dashboard/pracownik/produkty" },
        { name: "Profil", href: "/dashboard/pracownik/profil" },
    ];

    useEffect(() => {
        let active = true;

        async function checkAccess() {
            try {
                const res = await fetch(
                    "/api/php/employee_dashboard.php",
                    {
                        method: "GET",
                        credentials: "include",
                        cache: "no-store",
                    }
                );

                const text = await res.text();
                const json = JSON.parse(
                    text.trim().replace(/^\uFEFF/, "")
                );

                if (!active) return;

                if (!res.ok || !json.success) {
                    router.replace("/");
                    return;
                }

                setVerifiedPath(pathname);
            } catch {
                if (active) router.replace("/");
            }
        }

        checkAccess();

        return () => {
            active = false;
        };
    }, [router, pathname]);

    if (verifiedPath !== pathname) {
        return (
            <main className="flex min-h-screen items-center justify-center bg-slate-100">
                <div className="rounded-3xl bg-white p-8 shadow">
                    Sprawdzanie uprawnień...
                </div>
            </main>
        );
    }

    return (
        <>
            <div className="sticky top-0 z-50 bg-slate-950 text-white lg:hidden">
                <div className="flex items-center justify-between gap-3 px-4 py-4">
                    <div className="flex items-center gap-3">
                        <div className="rounded-xl bg-green-600 p-3">
                            🥬
                        </div>

                        <div>
                            <p className="text-xs text-slate-400">
                                Panel pracownika
                            </p>
                            <p className="font-bold">
                                Hurtownia
                            </p>
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={() => setMenuOpen(!menuOpen)}
                        aria-expanded={menuOpen}
                        aria-controls="employee-mobile-menu"
                        className="rounded-xl bg-slate-800 px-4 py-2 font-semibold"
                    >
                        {menuOpen ? "✕ Zamknij" : "☰ Menu"}
                    </button>
                </div>

                {menuOpen && (
                    <nav
                        id="employee-mobile-menu"
                        className="space-y-2 border-t border-slate-800 px-4 pb-4 pt-3"
                    >
                        {menuItems.map((item) => {
                            const isActive =
                                item.href === "/dashboard/pracownik"
                                    ? pathname === item.href
                                    : pathname === item.href ||
                                      pathname.startsWith(item.href + "/");

                            return (
                                <Link
                                    key={item.href}
                                    href={item.href}
                                    onClick={() => setMenuOpen(false)}
                                    className={`block rounded-xl px-4 py-3 text-sm font-medium transition ${
                                        isActive
                                            ? "bg-green-700 text-white"
                                            : "bg-slate-900 text-slate-200 hover:bg-slate-800"
                                    }`}
                                >
                                    {item.name}
                                </Link>
                            );
                        })}
                    </nav>
                )}
            </div>

            {children}
        </>
    );
}
