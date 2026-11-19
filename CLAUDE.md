@AGENTS.md

## UI rule book

**Vengeance UI is our go-to UI library.** Before building any visual or animated component, or reaching for another library, check the Vengeance UI catalog first: https://www.vengenceui.com/components

- Add components with the shadcn CLI, one at a time:
  `npx shadcn@latest add https://raw.githubusercontent.com/Ashutoshx7/VengeanceUI/main/public/r/<name>.json`
  They land as source files in `src/components/ui/`. Read the file after adding it; it is our code now.
- Vengeance UI has no form controls. Keep the existing Radix-based primitives in `src/components/ui/` (button, input, select, dialog, drawer, dropdown-menu, calendar, date-field, time-select, tooltip) for forms and overlays. Restyle them to match Vengeance UI rather than replacing them.
- Use Vengeance UI for the parts people look at: metrics and numbers, cards, hover and link effects, empty states, loaders, the login screen, navigation polish.
- This is a work tool, not a landing page. Keep motion subtle and short. No 3D, shader or full-screen animated backgrounds inside the app screens; those are for the login page at most.
- Every animation must respect `prefers-reduced-motion`, and every screen must still work and read well in both light and dark mode.
- Keep using the existing design tokens in `src/app/globals.css` (brand, slate, page/card/ink). Map Vengeance UI's colors onto them instead of adding a second palette.
