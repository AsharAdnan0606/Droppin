import threading
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import  CORSMiddleware
from app.crawler.socket_client import fetch_url
from app.scraper.product_extractor import extract_product, is_product_page
from pydantic import BaseModel
from app.crawler.crawler import crawl
from app.tracker import check_all
from datetime import datetime, timezone
from app.storage import load_tracked, save_tracked
from contextlib import asynccontextmanager
from app.tracker import check_all, run_forever
from app.scraper.image_meta import fetch_image_meta
from app.scraper.page_meta import extract_page_meta

@asynccontextmanager
async def lifespan(app):
    thread = threading.Thread(target=run_forever, args=(3600,), daemon=True)
    thread.start()
    yield

app = FastAPI(lifespan=lifespan)

class DiscoverRequest(BaseModel):
    url: str

class TrackRequest(BaseModel):
    name: str
    price: float | None = None
    image: str | None = None
    url: str

#Default behaviour of browser is to reject/not show response from other site which came due to req by our site, so this part of our code lets browser to allow response for a specific host set in allow_origins

app.add_middleware(
  CORSMiddleware,
  allow_origins=["http://localhost:5173"],
  allow_methods=["*"],
  allow_headers=["*"],
)

@app.get("/")
def home():
  return{"message": "hello from droppin"}


@app.post("/api/discover")
def discover(req: DiscoverRequest):
    try:
        status, headers, body, final_url = fetch_url(req.url)
    except (OSError, RuntimeError):
        raise HTTPException(status_code=502, detail="Could not reach that site")

    if status != 200:
        raise HTTPException(status_code=400, detail=f"Site returned {status}")

    html = body.decode("utf-8", errors="replace")

    if not is_product_page(html):
        raise HTTPException(status_code=400, detail="That doesn't look like a product page")

    product = extract_product(html, final_url)

    found = crawl(final_url, max_pages=15, delay=0.5, max_depth=2)
    suggestions = [p for p in found if p["url"] != product["url"]]

    product["image_meta"] = fetch_image_meta(product["image"])

    product["page_meta"] = extract_page_meta(html, headers)

    return {"product": product, "suggestions": suggestions}


@app.post("/api/track")
def track(req: TrackRequest):
    items = load_tracked()

    for existing in items:
        if existing["url"] == req.url:
            raise HTTPException(status_code=409, detail="Already tracking this product")

    item = {
        "name": req.name,
        "image": req.image,
        "url": req.url,
        "price": req.price,
        "history": [
            {"price": req.price, "checked_at": datetime.now(timezone.utc).isoformat()}
        ],
    }
    items.append(item)
    save_tracked(items)
    return item


@app.get("/api/tracked")
def tracked():
    return load_tracked()


@app.delete("/api/track")
def untrack(url: str):
    items = load_tracked()
    remaining = [i for i in items if i["url"] != url]

    if len(remaining) == len(items):
        raise HTTPException(status_code=404, detail="Not tracking this product")

    save_tracked(remaining)
    return {"removed": url}

@app.post("/api/check")
def check():
    return {"results": check_all()}