Project indexer

This project includes a small indexer that generates a JSON index of source files for quick searching.

Usage

Run from project root:

```bash
npm run build-index
```

This will create `.search/index.json` containing an object:

- `generatedAt`: timestamp
- `items`: array of entries with fields: `path`, `type`, `title`, `snippet`, `lang`, `mtime`, `size`

Notes

- Excludes `node_modules`, `.git`, `.next`, `dist`, `out`, `.search`, `public`, `build`.
- Indexes common source extensions: `.js`, `.ts`, `.tsx`, `.md`, `.json`, `.html`, `.css`, `.scss`, `.gql`, `.graphql`.
- Skips files larger than 2MB.
