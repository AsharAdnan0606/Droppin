from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import  CORSMiddleware
from app.crawler.socket_client import fetch_url
from app.scraper.product_extractor import extract_product, is_product_page
from pydantic import BaseModel
from app.crawler.crawler import crawl

app = FastAPI()

class DiscoverRequest(BaseModel):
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

    return {"product": product, "suggestions": suggestions}