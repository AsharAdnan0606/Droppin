import time
from collections import deque

from app.crawler.robots import load_robots
from app.crawler.socket_client import fetch_url
from app.crawler.url_discovery import extract_links, same_domain
from app.scraper.product_extractor import extract_product, is_product_page


def crawl(start_url, max_pages=40, delay=1.0, max_depth=2):
    queue = deque([(start_url, 0)])  # (url, depth) pairs
    visited = set()
    products = []

    rp = load_robots(start_url)  # None means no restrictions

    while queue and len(visited) < max_pages:
        url, depth = queue.popleft()  # pop first, so url exists

        if rp and not rp.can_fetch("*", url):
            continue  # robots.txt says no

        if url in visited:
            continue
        # print("visiting:", url)
        visited.add(url)

        try:
            status, headers, body, final_url = fetch_url(url)
        except (OSError, RuntimeError) as e:
            print("failed:", url, type(e).__name__)
            continue

        if status != 200:
            continue

        html = body.decode("utf-8", errors="replace")

        if is_product_page(html):
            product = extract_product(html, final_url)
            if product["name"] and product["price"] is not None:
                products.append(product)

        # only follow links if we haven't hit the depth limit
        if depth < max_depth:
            for link in extract_links(html, final_url):
                if "/category/" in link:
                    continue
                if same_domain(link, start_url) and link not in visited:
                    queue.append((link, depth + 1))

        time.sleep(delay)

    return products


if __name__ == "__main__":
    found = crawl("http://books.toscrape.com/", max_pages=10, delay=0.5)
    print(len(found), "products")
    for p in found:
        print(p["name"], p["price"])

    # temporary test block:
    # pages = {
    #     "product": "http://books.toscrape.com/catalogue/a-light-in-the-attic_1000/index.html",
    #     "category": "http://books.toscrape.com/catalogue/category/books/academic_40/index.html",
    # }
    # for name, url in pages.items():
    #     html = fetch_url(url)[2].decode("utf-8", errors="replace")
    #     print(name, "has product_page:", 'class="product_page"' in html)