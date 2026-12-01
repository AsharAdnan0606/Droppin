import re
from urllib.parse import urljoin, urlparse


def extract_links(html, page_url):
    links = []
    for href in re.findall(r'<a\s[^>]*href="([^"]+)"', html):
        full = urljoin(page_url, href)
        full = full.split("#")[0]
        if urlparse(full).scheme in ("http", "https"):
            if full not in links:
                links.append(full)
    return links


def same_domain(url, base_url):
    return urlparse(url).hostname == urlparse(base_url).hostname


if __name__ == "__main__":
    from app.crawler.socket_client import fetch_url

    start = "http://books.toscrape.com/"
    status, headers, body, final_url = fetch_url(start)
    html = body.decode("utf-8", errors="replace")

    links = extract_links(html, final_url)
    print(len(links), "links")
    for link in sorted(links)[:10]:
        print(link, same_domain(link, final_url))