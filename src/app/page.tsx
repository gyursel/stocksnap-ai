"use client";

import { useRef, useState } from "react";

export default function Home() {
  const referenceRef = useRef<HTMLInputElement | null>(null);
  const currentRef = useRef<HTMLInputElement | null>(null);

  const [referenceFile, setReferenceFile] = useState<File | null>(null);
  const [currentFile, setCurrentFile] = useState<File | null>(null);

  const [referenceImage, setReferenceImage] = useState<string | null>(null);
  const [currentImage, setCurrentImage] = useState<string | null>(null);

  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState("");

  async function compareImages() {
    if (!referenceFile || !currentFile) return;

    setLoading(true);
    setResult("");

    const form = new FormData();
    form.append("reference", referenceFile);
    form.append("current", currentFile);

    const res = await fetch("/api/analyze", {
      method: "POST",
      body: form,
    });

    const data = await res.json();
    setResult(data.result || data.error || "Няма резултат.");
    setLoading(false);
  }

  return (
    <main className="min-h-screen bg-gradient-to-b from-black via-zinc-950 to-black text-white">
      <div className="mx-auto max-w-md p-6 pt-10">
        <h1 className="text-center text-5xl font-black">StockSnap AI</h1>

        <p className="mt-3 text-center text-zinc-400">
          Сравни пълна витрина с текуща витрина.
        </p>

        <input
          ref={referenceRef}
          type="file"
          accept="image/*"
          capture="environment"
          className="hidden"
          onChange={(e) => {
            const picked = e.target.files?.[0];
            if (!picked) return;
            setReferenceFile(picked);
            setReferenceImage(URL.createObjectURL(picked));
            setResult("");
          }}
        />

        <input
          ref={currentRef}
          type="file"
          accept="image/*"
          capture="environment"
          className="hidden"
          onChange={(e) => {
            const picked = e.target.files?.[0];
            if (!picked) return;
            setCurrentFile(picked);
            setCurrentImage(URL.createObjectURL(picked));
            setResult("");
          }}
        />

        <button
          onClick={() => referenceRef.current?.click()}
          className="mt-8 w-full rounded-3xl border border-zinc-700 bg-zinc-900 p-6 text-lg font-black active:scale-95"
        >
          📸 1. Снимай ПЪЛНА витрина
        </button>

        {referenceImage && (
          <img
            src={referenceImage}
            alt="reference"
            className="mt-4 w-full rounded-3xl border border-zinc-800"
          />
        )}

        <button
          onClick={() => currentRef.current?.click()}
          className="mt-6 w-full rounded-3xl border border-zinc-700 bg-zinc-900 p-6 text-lg font-black active:scale-95"
        >
          📸 2. Снимай ТЕКУЩА витрина
        </button>

        {currentImage && (
          <img
            src={currentImage}
            alt="current"
            className="mt-4 w-full rounded-3xl border border-zinc-800"
          />
        )}

        <button
          onClick={compareImages}
          disabled={!referenceFile || !currentFile || loading}
          className="mt-6 w-full rounded-3xl bg-green-600 py-5 text-lg font-black disabled:opacity-40 active:scale-95"
        >
          {loading ? "Comparing..." : "AI Compare"}
        </button>

        {result && (
          <div className="mt-6 whitespace-pre-line rounded-3xl border border-zinc-800 bg-zinc-900 p-5 text-base leading-7">
            {result}
          </div>
        )}
      </div>
    </main>
  );
}
