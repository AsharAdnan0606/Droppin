import './App.css'
import { useEffect, useState } from 'react'
import PriceChart from "./PriceChart";


const CURRENCY = "$";
const API = "http://127.0.0.1:8000";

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
  const [view, setView] = useState("discover"); // "discover" or "tracked"
  const [url, setUrl] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [tracked, setTracked] = useState([]);

  // Runs once when the page opens: load already-tracked products
  useEffect(() => {
    async function loadTracked() {
      try {
        const res = await fetch(`${API}/api/tracked`);
        setTracked(await res.json());
      } catch (err) {
        // server down: leave the list empty
      }
    }
    loadTracked();
  }, []);

  function isTracked(productUrl) {
    return tracked.some((t) => t.url === productUrl);
  }

  function goTo(nextView) {
    setError("");
    setView(nextView);
  }

  async function handleDiscover() {
    setLoading(true);
    setError("");
    setResult(null);

    try {
      const res = await fetch(`${API}/api/discover`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url }),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.detail || "Something went wrong");
      } else {
        setResult(data);
        console.log("page meta:", data.product.page_meta);
        console.log("image meta:", data.product.image_meta);
        
      }
    } catch (err) {
      setError("Could not reach the server");
    } finally {
      setLoading(false);
    }
  }

  async function handleTrack(product) {
    try {
      const res = await fetch(`${API}/api/track`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: product.name,
          price: product.price,
          image: product.image,
          url: product.url,
        }),
      });
      const data = await res.json();

      if (res.ok) {
        setTracked([...tracked, data]);
      } else if (res.status !== 409) {
        // 409 = already tracked, the button already says "Tracked"
        setError(data.detail || "Could not track this product");
      }
    } catch (err) {
      setError("Could not reach the server");
    }
  }

  function navClass(name) {
    const base = "border-b-2 py-1 font-medium";
    return view === name
      ? `${base} border-accent text-ink`
      : `${base} border-transparent text-ink/60 hover:text-ink`;
  }

  async function handleRemove(productUrl) {
    try {
      const res = await fetch(`${API}/api/track?url=${encodeURIComponent(productUrl)}`, {
        method: "DELETE",
      });

      if (res.ok) {
        setTracked(tracked.filter((t) => t.url !== productUrl));
      } else {
        const data = await res.json();
        setError(data.detail || "Could not remove this product");
      }
    } catch (err) {
      setError("Could not reach the server");
  }
} 

  return (
    <div className="min-h-screen bg-paper text-ink font-body">
      <header className="border-b border-line">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-6 py-4">
          <button
            onClick={() => goTo("discover")}
            className="font-display text-2xl font-bold"
          >
            Droppin
          </button>
          <nav className="flex gap-6">
            <button onClick={() => goTo("discover")} className={navClass("discover")}>
              Discover
            </button>
            <button onClick={() => goTo("tracked")} className={navClass("tracked")}>
              Tracked ({tracked.length})
            </button>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-6 py-10">
        {error && <p className="mb-6 text-accent">{error}</p>}

        {view === "discover" && (
          <>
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
                    <Price value={result.product.price} className="text-5xl" />
                    <button
                      onClick={() => handleTrack(result.product)}
                      disabled={isTracked(result.product.url)}
                      className="w-fit rounded bg-accent px-5 py-2 font-semibold text-white disabled:opacity-60"
                    >
                      {isTracked(result.product.url) ? "Tracked" : "Track"}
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
                      <Price value={s.price} className="mt-2 text-2xl" />
                      <button
                        onClick={() => handleTrack(s)}
                        disabled={isTracked(s.url)}
                        className="mt-3 rounded border border-ink px-4 py-2 font-semibold disabled:opacity-60"
                      >
                        {isTracked(s.url) ? "Tracked" : "Track"}
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}

        {view === "tracked" && (
          <>
            <h1 className="font-display text-4xl font-bold">Your tracked products</h1>

            {tracked.length === 0 ? (
              <div className="mt-6 border border-line bg-white p-6">
                <p className="font-medium">You are not tracking anything yet.</p>
                <button
                  onClick={() => goTo("discover")}
                  className="mt-4 rounded bg-accent px-5 py-2 font-semibold text-white"
                >
                  Find a product
                </button>
              </div>
            ) : (
              <div className="mt-6 space-y-3">
                {tracked.map((t) => (
                  <div key={t.url} className="flex items-center gap-4 border border-line bg-white p-4">
                    <img src={t.image} className="h-16 w-12 object-contain" />
                    <p className="line-clamp-2 flex-1 font-medium">{t.name}</p>
                    <Price value={t.price} className="text-2xl" />
                    <PriceChart history={t.history} />                    
                    <button
                      onClick={() => handleRemove(t.url)}
                      className="rounded border border-line px-3 py-1 text-sm font-medium hover:border-accent hover:text-accent">
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </main>
    </div>
  )
}

export default App
