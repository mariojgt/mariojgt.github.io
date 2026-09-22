#!/usr/bin/env python3
"""Dependency-free checks for the files published by GitHub Pages."""
import json
import re
import struct
import xml.etree.ElementTree as ET
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlparse, unquote

ROOT = Path(__file__).resolve().parent.parent
BASE = "https://mariojgt.github.io/"


class Document(HTMLParser):
    def __init__(self, path):
        super().__init__(convert_charrefs=True)
        self.path, self.tags, self.ids, self.schemas = path, [], [], []
        self.schema = None
        self.feed(path.read_text())

    def handle_starttag(self, tag, attributes):
        attrs = dict(attributes)
        self.tags.append((tag, attrs))
        if "id" in attrs:
            self.ids.append(attrs["id"])
        if tag == "script" and attrs.get("type") == "application/ld+json":
            self.schema = ""

    def handle_data(self, data):
        if self.schema is not None:
            self.schema += data

    def handle_endtag(self, tag):
        if tag == "script" and self.schema is not None:
            self.schemas.append(json.loads(self.schema))
            self.schema = None


def local_target(url, source):
    parsed = urlparse(url)
    if parsed.scheme or parsed.netloc or not parsed.path:
        return None
    path = unquote(parsed.path)
    return ROOT / path.lstrip("/") if path.startswith("/") else source.parent / path


def check_document(path):
    doc = Document(path)
    assert len(doc.ids) == len(set(doc.ids)), f"Duplicate IDs in {path.name}"
    for tag, attrs in doc.tags:
        for attribute in ("src", "href"):
            if attribute not in attrs:
                continue
            url = attrs[attribute]
            assert url and url != "#", f"Empty {attribute} in {path.name}: {tag}"
            target = local_target(url, path)
            assert not target or target.exists(), f"Missing file: {url} in {path.name}"
            if url.startswith("#"):
                assert url[1:] in doc.ids, f"Missing anchor: {url} in {path.name}"
        if "srcset" in attrs:
            for candidate in attrs["srcset"].split(","):
                target = local_target(candidate.strip().split()[0], path)
                assert target and target.is_file(), f"Missing responsive image: {candidate}"
        if tag == "a" and attrs.get("target") == "_blank":
            assert "noopener" in attrs.get("rel", ""), "External link missing noopener"
        if tag == "img":
            assert "alt" in attrs, "Image missing alt text"
            assert "width" in attrs and "height" in attrs, "Image missing dimensions"
    return doc


def main():
    index = check_document(ROOT / "index.html")
    check_document(ROOT / "404.html")
    check_document(ROOT / "mario-tarosso-portfolio.html")
    assert sum(tag == "h1" for tag, _ in index.tags) == 1, "Expected one main heading"
    metadata = {attrs.get("property", attrs.get("name")): attrs.get("content")
                for tag, attrs in index.tags if tag == "meta"}
    for key in ("description", "og:title", "og:description", "og:url", "og:image",
                "og:image:alt", "twitter:card", "twitter:image", "twitter:image:alt"):
        assert metadata.get(key), f"Missing SEO metadata: {key}"
    canonical = next(attrs["href"] for tag, attrs in index.tags
                     if tag == "link" and attrs.get("rel") == "canonical")
    assert canonical == metadata["og:url"] == BASE, "Canonical URL mismatch"
    assert metadata["twitter:card"] == "summary_large_image"
    assert metadata["og:image"] == metadata["twitter:image"]
    assert metadata["og:image"].startswith(BASE), "Social image must use an absolute public URL"
    image = ROOT / metadata["og:image"].removeprefix(BASE)
    header = image.read_bytes()[:24]
    assert header[:8] == b"\x89PNG\r\n\x1a\n", "Social card must be a PNG"
    assert struct.unpack(">II", header[16:24]) == (1200, 630), "Social card must be 1200 × 630"
    graph = index.schemas[0]["@graph"]
    projects = next(node for node in graph if node["@type"] == "ItemList")
    assert len(projects["itemListElement"]) == 3, "Expected three featured projects in schema"
    assert {entry["item"]["url"] for entry in projects["itemListElement"]} == {
        "https://thedevrealm.com/", "https://feather-engine.com/", "https://www.featherterminal.com/"}
    sitemap = ET.parse(ROOT / "sitemap.xml")
    assert sitemap.find('.//{*}loc').text == BASE
    assert f"Sitemap: {BASE}sitemap.xml" in (ROOT / "robots.txt").read_text()
    manifest = json.loads((ROOT / "site.webmanifest").read_text())
    for icon in manifest["icons"]:
        assert (ROOT / icon["src"]).is_file(), f"Missing app icon: {icon['src']}"
    for css in (ROOT / "assets/styles").glob("*.css"):
        for match in re.findall(r"url\(['\"]?([^)'\"]+)", css.read_text()):
            target = local_target(match, css)
            assert not target or target.exists(), f"Missing stylesheet asset: {match}"
    assert (ROOT / ".nojekyll").is_file()
    print("PASS: local assets, links, anchor targets, image dimensions, structured data,")
    print("      canonical URL, social metadata, 1200×630 social card, sitemap, and app icons.")


if __name__ == "__main__":
    main()
