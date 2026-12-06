# audit/ — trips website SEO

| File | Content |
|---|---|
| `SEO-IMPLEMENTATION.md` | WEDOIT backlog (32 tickets) applied to the trips site: changes, validation, open decisions, content issues |
| `MIGRATION-MATRIX.csv` | Every page URL of the old artchitectourstravel.com (Yoast sitemaps, 6 Nov 2026) → new URL, HTTP code and match type (`exact`, `inferred`, `fallback-review`, `gone-proposed`, `retained`) |
| `redirect-validation-report.json` | Last run of the redirect validator |
| `scripts/build-matrix.py` | Rebuilds the matrix from the old-site title export and the public trips API |
| `scripts/gen-redirects.mjs` | Matrix → `src/lib/redirects.generated.ts` (`npm run redirects`) |
| `scripts/validate-redirects.mjs` | Checks every row (single 301, target 200, 410s) against a running build |

The tours site's audit folder (`../architectural-canvas/audit/`) holds the shared deliverables: design guidelines, UX review, SEO implementation plan.
