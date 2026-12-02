from html.parser import HTMLParser


class MetaParser(HTMLParser):
    def __init__(self):
        super().__init__()
        self.title = ""
        self.in_title = False
        self.meta = {}
        self.canonical = None
        self.lang = None

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == "html":
            self.lang = a.get("lang")
        elif tag == "title":
            self.in_title = True
        elif tag == "meta":
            key = a.get("name") or a.get("property")
            if key and a.get("content") is not None:
                self.meta[key.lower()] = a["content"]
        elif tag == "link" and a.get("rel") == "canonical":
            self.canonical = a.get("href")

    def handle_endtag(self, tag):
        if tag == "title":
            self.in_title = False

    def handle_data(self, data):
        if self.in_title:
            self.title += data


def extract_page_meta(html, headers=None):
    parser = MetaParser()
    parser.feed(html)
    headers = headers or {}

    return {
        "title": parser.title.strip(),
        "description": parser.meta.get("description"),
        "canonical": parser.canonical,
        "lang": parser.lang,
        "open_graph": {k: v for k, v in parser.meta.items() if k.startswith("og:")},
        "meta_tags": parser.meta,
        "server": headers.get("server"),
        "content_type": headers.get("content-type"),
        "last_modified": headers.get("last-modified"),
    }