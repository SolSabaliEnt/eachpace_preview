# eachpace. — Public early-access website

Draft public marketing site only. The four-role app remains in the private eachpace repository. Do not publish its build artifacts here. Planned private development URL: preview.eachpace.com, behind host-enforced authentication for approved adults, using synthetic data only. No public origin or asset bypass.

## Run locally

`python3 -m http.server 8080` from this directory. Open http://localhost:8080.

## Launch gates

This form is intentionally disabled; no submission endpoint, storage, analytics or email sending is configured. Before enabling it, approve a separate marketing-data backend, server-side validation/deduplication/rate limits, consent tracking, retention and deletion process, privacy notice, authenticated lead access, and error/success handling. No PHI or child data. Do not store registrations in this public repository, GitHub issues, browser storage, or public files. Verify custom domain ownership and HTTPS before publishing. Use a hosting service suitable for commercial marketing and keep the private preview separate. The logo SVGs and brand tokens come from the owner's existing assets. The font is specified but not yet bundled.
