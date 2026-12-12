"""Optional maintainer tool. Run against the local preview, then rebuild.
No user files are read. Requires Python Playwright and the local Chrome channel.
"""
from html import escape
from pathlib import Path
from playwright.sync_api import sync_playwright
import argparse
import re

root = Path(__file__).resolve().parents[1]
output = root / 'src/assets/social'
output.mkdir(exist_ok=True)
parser = argparse.ArgumentParser()
parser.add_argument('--port', type=int, default=4322)
base = 'http://127.0.0.1:' + str(parser.parse_args().port)
icon = (root / 'src/assets/icon.svg').read_text(encoding='utf-8')

with sync_playwright() as pw:
    browser = pw.chromium.launch(channel='chrome', headless=True)
    source = browser.new_page()
    card = browser.new_page(viewport={'width': 1200, 'height': 630})
    source.set_default_timeout(15000)

    def render(slug, heading, kind, hint, art):
        card.set_content(f"""<!doctype html><html lang="en"><meta charset="utf-8">
        <style>
        *{{box-sizing:border-box}}
        body{{margin:0;font:26px/1.45 'Segoe UI',Arial,sans-serif;background:#fbf2f3;color:#4b303d;
              width:1200px;height:630px;padding:46px 66px;display:grid;grid-template-columns:1fr 504px;gap:46px;align-items:center}}
        header{{font:700 35px Georgia,serif;letter-spacing:-1px;display:flex;align-items:center;gap:14px}}
        header svg{{width:44px}}
        small{{display:block;font-size:18px;font-weight:bold;letter-spacing:3px;margin:64px 0 21px;color:#88405d;text-transform:uppercase}}
        h1{{font:normal 79px/1.02 Georgia,serif;letter-spacing:-3px;margin:0 0 32px;text-wrap:balance}}
        p{{margin:0;max-width:460px}}
        figure{{padding:24px;background:#fff8ea;transform:rotate(2deg);margin:0;box-shadow:0 20px 40px -15px #5a2c3e40}}
        figure svg,figure img{{display:block;width:100%;height:auto;max-height:432px}}
        </style><body><main><header>{icon}StitchShelf</header><small>{escape(kind)}</small>
        <h1>{escape(heading)}</h1><p>{escape(hint)}</p></main><figure>{art}</figure></body></html>""")
        assert card.evaluate("document.body.scrollWidth === 1200 && document.body.scrollHeight === 630")
        card.screenshot(path=output/(slug+'.png'))

    harbour = (root/'src/assets/harbour.svg').read_text(encoding='utf-8')
    render('collection', 'A picture worth stitching.', 'Stitch studio',
           'Photo charts, miniature patterns and needlepoint guides.', harbour)
    source.goto(base+'/photo-to-cross-stitch/?sample=harbour')
    source.wait_for_selector('#proof-chart')
    sample = source.locator('#proof-chart').evaluate('c => c.toDataURL()')
    render('photo', 'Photo to cross stitch', 'Free pattern maker',
           'Try a palette, plan your threads and print your chart.', f'<img src="{sample}">')
    source.goto(base+'/needlepoint/')
    for link in source.locator('.needlepoint-card').all():
        slug = link.get_attribute('href').split('/')[-2]
        assert re.fullmatch('[a-z-]+', slug)
        art = link.locator('.needlepoint-thumb').inner_html()
        render(slug, link.locator('h3').inner_text(), 'Free needlepoint pattern',
               link.locator('.kicker').inner_text() + ' squares', art)
    browser.close()
