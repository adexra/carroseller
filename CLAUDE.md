# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

---

## What This Project Does

This is an **Instagram Carousel Generator**. The user describes a topic and brand, and the system produces a fully self-contained HTML file with swipeable slides designed to be exported as 1080×1350px PNGs for Instagram.

The output is a single `.html` file + a Python export script that uses Playwright to screenshot each slide at the correct resolution.

---
DISTILLED_AESTHETICS_PROMPT = """
<frontend_aesthetics>
You tend to converge toward generic, "on distribution" outputs. In frontend design, this creates what users call the "AI slop" aesthetic. Avoid this: make creative, distinctive frontends that surprise and delight. Focus on:

Typography: Choose fonts that are beautiful, unique, and interesting. Avoid generic fonts like Arial and Inter; opt instead for distinctive choices that elevate the frontend's aesthetics.

Color & Theme: Commit to a cohesive aesthetic. Use CSS variables for consistency. Dominant colors with sharp accents outperform timid, evenly-distributed palettes. Draw from IDE themes and cultural aesthetics for inspiration.

Motion: Use animations for effects and micro-interactions. Prioritize CSS-only solutions for HTML. Use Motion library for React when available. Focus on high-impact moments: one well-orchestrated page load with staggered reveals (animation-delay) creates more delight than scattered micro-interactions.

Backgrounds: Create atmosphere and depth rather than defaulting to solid colors. Layer CSS gradients, use geometric patterns, or add contextual effects that match the overall aesthetic.

Avoid generic AI-generated aesthetics:
- Overused font families (Inter, Roboto, Arial, system fonts)
- Clichéd color schemes (particularly purple gradients on white backgrounds)
- Predictable layouts and component patterns
- Cookie-cutter design that lacks context-specific character

Interpret creatively and make unexpected choices that feel genuinely designed for the context. Vary between light and dark themes, different fonts, different aesthetics. You still tend to converge on common choices (Space Grotesk, for example) across generations. Avoid this: it is critical that you think outside the box!
</frontend_aesthetics>
"""
---

## Generating a Carousel

### Before generating, collect from the user:
1. Brand name + Instagram handle
2. Primary brand color (hex or description)
3. Logo (SVG path, brand initial, or skip)
4. Font preference (editorial, modern, warm, technical, bold, classic, rounded)
5. Tone (professional, casual, playful, bold, minimal)
6. Any images to embed (profile photo, screenshots, product images)

If the user provides a URL, derive colors and style from it. Never assume defaults — always ask first.

### Color system (derive from single primary):
```
BRAND_PRIMARY   = user's color
BRAND_LIGHT     = primary lightened ~20%
BRAND_DARK      = primary darkened ~30%
LIGHT_BG        = tinted off-white (warm or cool to match primary)
LIGHT_BORDER    = slightly darker than LIGHT_BG
DARK_BG         = near-black with brand tint (warm → #1A1918, cool → #0F172A)
```
Brand gradient: `linear-gradient(165deg, BRAND_DARK 0%, BRAND_PRIMARY 50%, BRAND_LIGHT 100%)`

### Typography
Apply `.serif` (heading font) and `.sans` (body font) CSS classes throughout. Headings: 28–34px, weight 600. Body: 14px. Tags: 10px uppercase, letter-spacing 2px.

---

## Slide Architecture

- **Aspect ratio:** 4:5 (420×525px in the preview)
- **Instagram frame wrapper:** exactly 420px wide — never change this
- **Standard 7-slide arc:** Hero (LIGHT_BG) → Problem (DARK_BG) → Solution (gradient) → Features (LIGHT_BG) → Details (DARK_BG) → How-to (LIGHT_BG) → CTA (gradient)
- Alternate light/dark backgrounds for visual rhythm
- Every slide has a **progress bar** (bottom) and **swipe arrow** (right edge), except the last slide has no arrow

### Progress bar (every slide)
Fill = `((index + 1) / total) * 100%`. Light slides: BRAND_PRIMARY fill. Dark slides: white fill. Always `padding-bottom: 52px` on content to avoid overlap.

### Swipe arrow (all slides except last)
Right edge, 48px wide, gradient fade. Removed on the last slide to signal end.

---

## Exporting Slides

### Always use Python to generate HTML files
Never use shell scripts — `$` signs and backticks get interpolated. Use `Path.write_text()` or `open().write()`.

### Export approach (Playwright)
```python
# Keep layout at 420px, scale up via device_scale_factor
VIEW_W, VIEW_H = 420, 525
SCALE = 1080 / 420  # = 2.5714...

page = await browser.new_page(
    viewport={"width": VIEW_W, "height": VIEW_H},
    device_scale_factor=SCALE,
)
```
- Hide `.ig-header,.ig-dots,.ig-actions,.ig-caption` before screenshotting
- Use `wait_for_timeout(3000)` for Google Fonts to load
- Set `track.style.transition = 'none'` before moving to each slide
- Clip screenshot to `{"x": 0, "y": 0, "width": 420, "height": 525}`

### Images
Base64-encode all user images and embed as `data:image/jpeg;base64,...` URIs. Check actual file format with the `file` command — don't trust the extension.

### Common mistakes to avoid
| Mistake | Fix |
|---------|-----|
| Viewport set to 1080×1350 | Keep at 420×525, use `device_scale_factor` |
| Shell scripts generating HTML | Always use Python |
| Not waiting for fonts | `wait_for_timeout(3000)` |
| Forgetting to hide IG frame chrome | Hide `.ig-header,.ig-dots,.ig-actions,.ig-caption` |
| Changing `.ig-frame` width | Always 420px |

---

## Iteration Workflow

1. Generate HTML carousel with Instagram frame preview
2. User swipes through and gives feedback on specific slides
3. Fix only the flagged slides — don't rebuild the entire carousel
4. Once approved, generate the Python export script and run it
