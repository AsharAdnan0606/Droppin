from urllib.parse import urljoin
from urllib.robotparser import RobotFileParser

from app.crawler.socket_client import fetch_url


def load_robots(base_url):
    robots_url = urljoin(base_url, "/robots.txt")

    try:
        status, headers, body, final_url = fetch_url(robots_url)
    except Exception:
        return None  # couldn't fetch, treat as no restrictions

    if status != 200:
        return None  # no robots.txt (404 etc), nothing to obey

    if isinstance(body, bytes):
        body = body.decode("utf-8", errors="ignore")

    rp = RobotFileParser()
    rp.parse(body.splitlines())
    return rp