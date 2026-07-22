import Head from "next/head";
import { Geist, Geist_Mono } from "next/font/google";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export default function Home() {
  return (
    <>
      <Head>
        <title>Next.js + Tailwind CSS</title>
        <meta
          name="description"
          content="Proyecto de Next.js configurado con Tailwind CSS"
        />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="/favicon.ico" />
      </Head>
      <div
        className={`${geistSans.variable} ${geistMono.variable} flex min-h-screen items-center justify-center bg-slate-950 px-6 text-white`}
      >
        <main className="w-full max-w-2xl rounded-3xl border border-white/10 bg-white/5 p-10 text-center shadow-2xl shadow-cyan-950/40 backdrop-blur">
          <span className="inline-flex rounded-full bg-cyan-400/10 px-4 py-1.5 font-mono text-sm text-cyan-300 ring-1 ring-cyan-400/20">
            Tailwind CSS v4
          </span>
          <h1 className="mt-6 text-4xl font-bold tracking-tight sm:text-6xl">
            Proyecto listo para comenzar
          </h1>
          <p className="mx-auto mt-5 max-w-xl text-lg leading-8 text-slate-300">
            Next.js, TypeScript y Tailwind CSS ya están configurados. Edita{" "}
            <code className="rounded bg-white/10 px-2 py-1 font-mono text-cyan-300">
              src/pages/index.tsx
            </code>{" "}
            para crear tu interfaz.
          </p>
        </main>
      </div>
    </>
  );
}
