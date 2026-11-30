
# Website localization

- Every change to public website copy must ship with a Spanish translation. Add or update the matching entry in src/locale.js in the same change, including titles, descriptions, notices, and navigation. Verify both the English route and its /es/ equivalent before publishing.
- FR Channel article titles, excerpts, author names and bodies stay in the publication language. Translate only the surrounding website UI, such as navigation, loading messages and section headings.
- Keep internal localized navigation inside /es/. Preserve canonical links, language alternates and the static HTML generated at build time.
- The footer language preference is stored in an essential first-party cookie. First-visit selection uses the region and language reported by the browser.
