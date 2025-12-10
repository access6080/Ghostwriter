UI/UX Overhaul Walkthrough
The Chime application has undergone a complete visual transformation to the "Obsidian & Gold" Glassmorphism aesthetic.

1. Visual Overhaul
Theme: The application now runs in a deep Obsidian (#09090B) environment with Gold accents.
Glassmorphism: Sidebars (BeatSheet, Codex) are now floating glass panels with background blur effects.
Typography: Updated to a cleaner sans-serif stack (Inter friendly) with refined hierarchies.
2. Key Changes
The Floating Shell
The main window is no longer a rigid grid. Components float above a subtle, animated gradient mesh background.

Left: Beat Sheet (Manuscript Tree)
Center: Prose Editor (Writing Surface)
Right: Codex (Entities & Lore)
The Editor (Zen Mode)
The writing experience has been simplified:

Toolbar: Automagically appears when hovering near the top.
Stats: A minimalist "Zen" stats pill floats in the bottom right.
Focus: The editor canvas is centered with generous breathing room.
Interactive Elements
Hover Effects: Lists and cards now glow subtly on hover.
Animations: Panels slide in gently on launch (powered by Framer Motion).
3. How to Verify
Run the dev server: npm run dev
Open the app.
Check Layout: Ensure panels are floating and background gradient is visible.
Check Beat Sheet: Hover over items to see the new pill-shaped highlight.
Check Editor: Verify the stats pill in the bottom right updates as you type.
4. Next Steps
Consider adding user-customizable themes in settings.
Explore more advanced "focus mode" toggles (e.g., hiding sidebars completely with a hotkey).