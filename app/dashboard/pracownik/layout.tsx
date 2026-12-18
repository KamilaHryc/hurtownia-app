"use client";

import { useEffect, useState, type ReactNode } from "react";
import { useRouter, usePathname } from "next/navigation";

export default function EmployeeLayout({
    children,
}: {
    children: ReactNode;
}) {
    const router = useRouter();
    const pathname = usePathname();
    const [verifiedPath, setVerifiedPath] = useState("");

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

    return <>{children}</>;
}