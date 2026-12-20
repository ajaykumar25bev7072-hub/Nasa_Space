# Design System

## Color Palette
- Primary (deep space blue): #0B1426 / #070D1A
- Secondary (nebula blue): #3B82F6, #1E3A8A
- Accent (electric cyan): #06B6D4
- Accent (stellar gold): #F59E0B (used in gradients/progress)
- Text: #F8FAFC (off-white)
- Muted: #94A3B8
- Border: rgba(148, 163, 184, 0.18)
- Success/warn/danger: #10B981 / #F59E0B / #EF4444

## Typography
- Headers: Inter / Space Grotesk, letter-spacing 0.06-0.14em, uppercase for section titles.
- Body: Inter, 12.5-13px, line-height 1.5-1.65.
- Numeric: tabular-nums.

## Glassmorphism
- Cards: rgba(15,23,42,0.55) + backdrop-filter: blur(14px).
- Header: rgba(11,20,38,0.72) + blur(16px).

## Animations (framer-motion + CSS)
- Hero: fade-in + scale on load (1.1s), title gradient animation.
- Header: slide down on scroll (0.5s).
- Sidebar: slide in from left (0.5s).
- Map: fade in (0.6s).
- Details panel: slide in from right (0.45s).
- Ranked items: stagger 0.05s each.
- Markers: spring pop (0.55s).
- Scroll progress bar: fixed top, gradient fill.
- Starfield: canvas, 180 stars, twinkle, 60fps.

## Performance
- Bundle: ~880kb (limit 1.5MB).
- Animations target 60fps; reduced motion not yet implemented.
EOF