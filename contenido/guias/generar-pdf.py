"""Genera el PDF de la guía a partir del HTML (necesita Python con Playwright).
Uso: python3 contenido/guias/generar-pdf.py
"""
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[2]
SRC = ROOT / "contenido/guias/10-tareas-automatizar.html"
OUT = ROOT / "public/descargas/guia-10-tareas-automatizar-yidox.pdf"

with sync_playwright() as p:
    browser = p.chromium.launch()
    page = browser.new_page()
    page.goto(SRC.as_uri(), wait_until="networkidle")
    page.evaluate("document.fonts.ready")
    page.pdf(path=str(OUT), format="A4", print_background=True, prefer_css_page_size=True)
    browser.close()
print(f"PDF generado: {OUT} ({OUT.stat().st_size // 1024} KB)")
