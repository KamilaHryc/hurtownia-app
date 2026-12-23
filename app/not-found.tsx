import Link from "next/link";

export default function NotFound() {
  return (
    <main className="min-h-screen flex items-center justify-center bg-slate-100 px-6">
      <div className="w-full max-w-lg rounded-3xl bg-white p-10 text-center shadow-lg">

        <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-2xl bg-green-100 text-4xl">
          🥬
        </div>

        <p className="mb-2 font-semibold text-green-700">
          Hurtownia Warzyw i Owoców
        </p>

        <h1 className="text-7xl font-extrabold text-green-700">
          404
        </h1>

        <h2 className="mt-5 text-2xl font-bold text-slate-900">
          Nie znaleziono strony
        </h2>

        <p className="mt-4 text-slate-500">
          Strona, której szukasz, nie istnieje lub została
          przeniesiona. Sprawdź adres albo wróć na stronę
          główną aplikacji.
        </p>

        <Link
          href="/"
          className="mt-8 inline-block rounded-xl bg-green-700 px-6 py-3 font-semibold text-white transition hover:bg-green-800"
        >
          Wróć na stronę główną
        </Link>

      </div>
    </main>
  );
}