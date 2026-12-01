import './App.css'
import { useState } from 'react'

const CURRENCY = "$";

function Price({ value, className = "" }) {
  if (value == null) return <span className={className}>N/A</span>;
  const [whole, cents] = value.toFixed(2).split(".");
  return (
    <span className={`inline-flex items-start font-display font-bold leading-none tabular-nums ${className}`}>
      <span className="mr-0.5 mt-[0.1em] text-[0.5em]">{CURRENCY}</span>
      <span>{whole}</span>
      <span className="ml-0.5 mt-[0.1em] text-[0.5em]">{cents}</span>
    </span>
  );
}

function App() {
  const [url, setUrl] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleDiscover() {
    setLoading(true);
    setError("");
    setResult(null);

    try {
      const res = await fetch("http://127.0.0.1:8000/api/discover", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url }),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.detail || "Something went wrong");
      } else {
        setResult(data);
      }
    } catch (err) {
      setError("Could not reach the server");
    } finally {
      setLoading(false);
    }
  }

    return (
    <div className="min-h-screen bg-paper text-ink font-body">
      <header className="border-b border-line">
        <div className="mx-auto max-w-4xl px-6 py-4">
          <span className="font-display text-2xl font-bold">Droppin</span>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-6 py-10">
        <h1 className="font-display text-4xl font-bold">
          Paste a product link. We'll watch the price.
        </h1>

        <div className="mt-6 flex gap-2">
          <input
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://store.com/product/..."
            className="flex-1 rounded border border-line bg-white px-4 py-3 outline-none focus:border-ink"
          />
          <button
            onClick={handleDiscover}
            disabled={loading}
            className="rounded bg-accent px-6 py-3 font-semibold text-white disabled:opacity-50"
          >
            Find
          </button>
        </div>

        {loading && (
          <div className="mt-8">
            <p className="font-medium">Reading the page and looking for other products...</p>
            <div className="mt-6 animate-pulse">
              <div className="flex gap-6 border border-line bg-white p-5">
                <div className="h-48 w-40 bg-line" />
                <div className="flex-1 space-y-4">
                  <div className="h-7 w-2/3 bg-line" />
                  <div className="h-10 w-24 bg-line" />
                  <div className="h-9 w-20 bg-line" />
                </div>
              </div>
              <div className="mt-12 grid grid-cols-2 gap-4 md:grid-cols-3">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="border border-line bg-white p-4">
                    <div className="h-40 bg-line" />
                    <div className="mt-3 h-4 w-3/4 bg-line" />
                    <div className="mt-2 h-6 w-16 bg-line" />
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}


        {error && <p className="mt-6 text-accent">{error}</p>}

                {result && (
          <div className="mt-10">
            <div className="flex gap-6 border border-line bg-white p-5">
              <img
                src={result.product.image}
                className="h-48 w-40 object-contain"
              />
              <div className="flex flex-col justify-between">
                <h2 className="font-display text-2xl font-bold">
                  {result.product.name}
                </h2>
                {/* <p className="font-display text-4xl font-bold">
                  {result.product.price?.toFixed(2)}$
                </p> */
                <Price value={result.product.price} className="text-5xl" />
                }
                <button className="w-fit rounded bg-accent px-5 py-2 font-semibold text-white">
                  Track
                </button>
              </div>
            </div>

            <h3 className="mt-12 font-display text-2xl font-bold">
              Others on this site
            </h3>
            <div className="mt-4 grid grid-cols-2 gap-4 md:grid-cols-3">
              {result.suggestions.map((s) => (
                <div key={s.url} className="flex flex-col border border-line bg-white p-4">
                  <img src={s.image} className="h-40 w-full object-contain" />
                  <p className="mt-3 line-clamp-2 flex-1 font-medium">{s.name}</p>
                  {/* <p className="mt-2 font-display text-xl font-bold">
                    {s.price.toFixed(2)}$
                  </p> */}
                  <Price value={s.price} className="mt-2 text-2xl" />
                  <button className="mt-3 rounded border border-ink px-4 py-2 font-semibold">
                    Track
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  )
}

export default App