from datetime import datetime, timezone

from app.crawler.socket_client import fetch_url
from app.scraper.product_extractor import extract_product
from app.storage import load_tracked, save_tracked


def check_all():
    items = load_tracked()
    results = []

    for item in items:
        try:
            status, headers, body, final_url = fetch_url(item["url"])
            if status != 200:
                results.append({"url": item["url"], "ok": False, "error": f"status {status}"})
                continue

            html = body.decode("utf-8", errors="replace")
            product = extract_product(html, final_url)
            new_price = product["price"]

            item["price"] = new_price
            item["history"].append({
                "price": new_price,
                "checked_at": datetime.now(timezone.utc).isoformat(),
            })
            results.append({"url": item["url"], "ok": True, "price": new_price})
        except Exception as e:
            results.append({"url": item["url"], "ok": False, "error": str(e)})

    save_tracked(items)
    return results