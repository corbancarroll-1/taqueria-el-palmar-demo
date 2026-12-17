# Taquería El Palmar: demo website

Concept site for **Taquería El Palmar**, 12800 S IH 35 Service Rd, Jarrell, TX 76537, (512) 713-8065.
Live: https://corbancarroll-1.github.io/taqueria-el-palmar-demo/

## The pitch
A food truck living on I-35 drive-by traffic with 4.7★ / 195 reviews and no website. Travelers searching "tacos near me" see no menu or hours. This bilingual site (English / Español toggle) gives them the menu board, a live open/closed pill (open 6:30 AM to 10–11 PM), and one-tap directions and calling.

## Real vs. guessed
| Item | Source |
|---|---|
| Name, address, phone, 4.7★ / 195 reviews, hours, Latino-owned, no website | Google Maps (Dec 2026) |
| Meats, tacos, tortas, plates, breakfast, weekend menudo | The truck's own menu board (Google Maps photos) |
| Prices | **Taped over on the board: confirm** |
| Photos | Google Maps listing |

Look: Dela Gothic One + Sora, night purple / truck yellow / neon pink / palm green, highway exit-sign motif.

## Stack & standards
- Plain HTML/CSS/JS, no build step. Preview with `python3 -m http.server` and open http://localhost:8000.
- Fonts self-hosted from Fontsource (SIL OFL, see `assets/fonts/OFL-LICENSE.txt`).
- Security: strict CSP (no inline JS/CSS, no third-party hosts), HSTS, nosniff, frame-deny, referrer and permissions policy in `_headers` and `vercel.json`. JSON data is validated before use and rendered with `textContent` only. Demo forms validate on the client, have a honeypot, and send nothing.
- Accessibility: semantic landmarks, skip link, visible focus, keyboard tabs and menu (Escape closes), labelled fields with inline errors, count-ups announce the final number only, pausable ticker, all motion off under `prefers-reduced-motion`. axe-core (WCAG 2.1 A/AA): 0 violations, desktop and 390px mobile, no horizontal scroll.
- Live open/closed status in Central Time from `data/hours.json` (where present): the owner edits one file.

## Before going live
- Confirm everything marked Confirm / Demo / Prices to add on the page.
- Swap Google Maps customer photos (or illustrations) for the business's own.
- Wire any form to a real endpoint and add its host to `connect-src` / `form-action`.
