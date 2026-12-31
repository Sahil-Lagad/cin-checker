# FileSure.in — CIN & LLPIN Checker

**Live tool:** https://sahil-lagad.github.io/cin-checker/ · **Browser tests (111 passing):** https://sahil-lagad.github.io/cin-checker/tests.html

Paste one Indian CIN or LLPIN per line. Check the batch, filter or search results, copy codes, and export all rows or every matching row across pages as CSV.

## What the results mean

- **Valid** means the format and supported code checks pass. FileSure does not query MCA or confirm registration, current status or ownership.
- **Invalid** identifies a format error, unknown state or company code, or incorporation year outside 1850 through the current year in India.
- **Needs Review** flags listed PTC or OPC combinations, an all-zero industry code or an all-zero registration number. Errors take priority.
- **Duplicates** point to the first matching input line after trimming and uppercasing. Blank lines are ignored. Duplicates retain their own validation status.

CINs provide listing, state or territory, incorporation year and company classification. LLPINs such as `AAA-1234` identify an LLP. Listing is inapplicable, and state and year are unavailable from the identifier.

## Project structure

| Section | Contents |
| --- | --- |
| Data | `data/` holds state, jurisdiction and company type lookups. |
| Logic | `logic/` handles parsing, validation and batch processing. |
| UI and extras | `index.html`, `style.css`, `app.js` and `export.js` provide the interface and exports. `tests.html` runs browser tests. |

## Run locally

From the repository root, start a local server with Python 3.

```sh
python -m http.server 8000 --bind 127.0.0.1
```

Open [the checker](http://127.0.0.1:8000/) or [the browser tests](http://127.0.0.1:8000/tests.html). Tests run on page load. Use HTTP because browsers restrict ES modules opened directly from disk.

## Theme and privacy

- Light is the default. The header switch saves only `filesure.theme` (`light` or `dark`) in local storage. If storage is blocked, switching still works on the open page.
- Validation, search and export run in the browser. The app has no backend, analytics or external dependencies. It does not send identifiers to MCA or save input and results in browser storage.
- **CSV files include original input and normalized identifiers.** Filtered exports include all matching pages. Copy invalid codes uses the full batch. Handle downloads and clipboard contents as client data.

## Limits

- The February 2026 ROC mappings include DC (Delhi-II), MR (Mumbai-II), ME (Nagpur), UW (Noida) and WR (Kolkata-II). The pairs OD/OR, TS/TG and UT/UR are supported. Static mappings may lag MCA changes. A series does not prove current ROC jurisdiction.
- Industry codes are checked for digit format only. Large batches run on the main thread, so very large pastes can briefly pause the interface. Results show 50 rows per page.

## Pre-deployment checks

The local Chrome audit passed 111 browser tests under `/FileSure.in/`. Separate checks covered theme persistence, a 10,002-line batch, filtered CSV contents and viewport widths from 320 to 1315 px. These checks cover a simulated subpath. Verify the published URL and clipboard permissions on your target browsers after deployment.

## GitHub Pages

Include `index.html`, `style.css`, `app.js`, `export.js`, `tests.html`, `README.md`, `data/` and `logic/` in the published branch. In **Settings → Pages**, publish from the branch containing the project, using **/ (root)**. Relative paths support repository subpaths without a build step. Replace the URL above after deployment.

## Live page
<img width="1315" height="824" alt="CIN   LLPIN Checker · FileSure" src="https://github.com/user-attachments/assets/02b9a9b4-65a7-4807-9926-cc440b05be0c" />
