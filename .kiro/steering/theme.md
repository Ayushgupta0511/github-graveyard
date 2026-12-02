# Theme

- Use CSS variables from `src/styles/tokens.css`. Never hard-code palette colors in components.
- Palette: void #0b0614, deep indigo, ghost green #7CFFB2, bone #EDE7D9, blood red for warnings.
- Display font (Creepster / UnifrakturCook) for headings only. Body text uses Inter with AA contrast.
- Animate `transform` and `opacity` only. Cap particle counts and pause when the tab is hidden.
- Every animation must respect `prefers-reduced-motion` (use `useReducedMotion` and the CSS media query).
- Interactive elements need a visible focus style.
