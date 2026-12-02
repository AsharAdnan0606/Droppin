import io
from app.crawler.socket_client import fetch_url
from PIL import Image, ExifTags

def fetch_image_meta(image_url):
    if not image_url:
        return None
    try:
        status, headers, body, _ = fetch_url(image_url)
        if status != 200:
            return None
        return extract_image_meta(body, headers)
    except Exception as e:
        print("image meta failed:", e)
        return None

def extract_image_meta(image_bytes, headers=None):
    img = Image.open(io.BytesIO(image_bytes))

    exif = {}
    for tag_id, value in img.getexif().items():
        name = ExifTags.TAGS.get(tag_id, str(tag_id))
        if isinstance(value, bytes):
            value = value.decode("utf-8", errors="replace")
        elif not isinstance(value, (str, int, float)):
            value = str(value)
        exif[name] = value

    headers = headers or {}
    return {
        "format": img.format,
        "width": img.width,
        "height": img.height,
        "mode": img.mode,
        "size_bytes": len(image_bytes),
        "content_type": headers.get("content-type"),
        "last_modified": headers.get("last-modified"),
        "exif": exif,
    }