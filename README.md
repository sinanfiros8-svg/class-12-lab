# Salt Analysis — Class XII Visual Scheme

A minimal, visual study guide for **Class XII Chemistry Salt Analysis**, built to help students memorize reagent sequences, colour/odour/gas cues, confirmatory tests, and exam shortcuts before practical exams.

**Live Site (GitHub Pages):** https://sinanfiros8-svg.github.io/class-12-lab/

---

## Features

- **Visual Flowchart Scheme (`01. ANIONS`, `02. CATIONS`, `03. PRELIM`)**
  - Clean reagent → observation → inference branching paths with curved SVG arrows.
  - Covers Preliminary Analysis (Colour, Flame & Ash tests), Anion Analysis & Confirmatory Tests, and Cation Group Identification (Groups 0–VI) + Group-wise Analyses.
- **Semantic Chemical Iconography & Symbol Guide**
  - Coloured dots strictly indicate **precipitates** (white, black, yellow, brown, blue, plus curdy, gelatinous, and golden spangles).
  - Dedicated icons for **gas evolution (`↑`)**, **dense fumes**, **odour/smell**, **flame colour**, **ash test**, **coloured solution**, **brown ring**, and **negative (`—`)** results.
  - Built-in **Symbol Guide** modal (`#guide`) explaining every visual symbol at a glance.
- **Exam Shortcuts & Skip Matrix (`★ 04. TIPS`)**
  - **Rule #0 (Colourless Salt):** Group II ($\text{Cu}^{2+}$) always skipped.
  - **Anion → Cation 7-Group Skip Matrix:** Immediately see which cation groups to skip, check, or prioritize once an anion is confirmed (including Carbonate's water-soluble vs. water-insoluble fork).
  - **Anion Order Ladder:** Weak Acid → Strong Acid → Solution progression.
- **Interactive Visual Experience**
  - Benzene ($\text{C}_6\text{H}_6$) loading animation, WebGL fluid distortion & chromatic aberration shader, periodic-table particle backdrop, Liquid Glass navigation capsules, `LIGHTS ON / OFF` dark & light modes, and offline download of the original 4-page `Scheme_of_Salt_Analysis.pdf`.

---

## Files

- `index.html` — Layout shell, Liquid Glass SVG filter, modals, and mobile landscape prompt
- `styles.css` — Apple SF typography, dark/light themes, schematic grid, and responsive styles
- `data.js` — Structured Class XII salt analysis scheme and exam shortcuts dataset
- `app.js` — Ambient periodic canvas, WebGL fluid distortion shader, cursor trail, and flowchart renderer
- `Scheme_of_Salt_Analysis.pdf` — Original 4-page practical reference sheet

---

## License

**All Rights Reserved** — See [LICENSE](./LICENSE). Publicly viewable for personal study; modification, redistribution, or commercial use is not permitted without explicit permission.
