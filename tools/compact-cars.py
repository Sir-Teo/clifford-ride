#!/usr/bin/env python3
"""Halve the vehicle atlas for the compact ride after changing cars.webp.

Alpha holds how much of the paint colour a texel takes. Average the straight
channels and keep RGB under every alpha value. Needs Pillow with WebP.
"""
from pathlib import Path
from PIL import Image

models = Path(__file__).resolve().parent.parent / 'models'
with Image.open(models / 'cars.webp') as atlas:
    atlas.reduce(2).save(models / 'compact-cars.webp', quality=97, alpha_quality=100, method=6, exact=True)
