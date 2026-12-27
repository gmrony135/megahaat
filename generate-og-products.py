#!/usr/bin/env python3
"""Regenerate api/og-products.json from the product seed in index.html.
Run this in the same deploy batch whenever products are added/changed,
so Facebook link previews stay in sync with the catalog."""
import json, os, sys

root = sys.argv[1] if len(sys.argv) > 1 else os.path.dirname(os.path.abspath(__file__))
html = open(os.path.join(root, 'index.html'), encoding='utf-8').read()
i = html.index('products:[') + len('products:')
arr, _ = json.JSONDecoder().raw_decode(html[i:])
og = {
    p['slug']: {
        'name': p['name'],
        'price': p.get('price'),
        'image': (p.get('images') or [''])[0],
        'description': (p.get('description') or '')[:180],
    }
    for p in arr if p.get('slug') and p.get('active', True)
}
out = os.path.join(root, 'api', 'og-products.json')
os.makedirs(os.path.dirname(out), exist_ok=True)
with open(out, 'w', encoding='utf-8') as f:
    json.dump(og, f, ensure_ascii=False)
print(f'og-products.json: {len(og)} products')
