# Chambers website motion and appointment requests

## Local preview

Run `python -m http.server 8765 --bind 127.0.0.1` from the project folder. Open http://127.0.0.1:8765/ and http://127.0.0.1:8765/appointment/. The site stays buildless and uses local GSAP 3.14.2, ScrollTrigger and SplitText. Their original license notices are retained in the files under `runtime/vendor/`. No CDN or external animation service is required.

For browser checks, install `playwright-core` in a temporary directory, set `PLAYWRIGHT_MODULE` to its absolute module directory and `CHROME_PATH` to an installed Chromium-compatible browser, then run `node tests/motion-browser.cjs`. Use `TEST_BASE_URL` if serving on a different port. The suite intercepts its own test endpoint and does not send requests to an actual appointment provider.

## Reuse

Include `brand/motion.css` after the existing brand stylesheet and load the vendor scripts followed by `runtime/chambers-motion.js` with `defer`. Use the existing page headings, optional `data-motion-photo` wrappers, and semantic `details`/ `summary` disclosures. Brand colours and typography still come from `brand/brand.css`. The motion runtime uses responsive media queries, normal hyperlinks, a short entrance on normal internal page navigation, and a reduced-motion fallback. An existing SVG cannot be drawn when supplied only as a raster layer, so the current logo uses a brief lift and opacity signature with a gold rule.

The About page reuses the biography and legal-practice sections. Team and contact also remain accessible on the homepage. The primary navigation uses separate pages, and Let’s Talk opens the appointment request page directly. Insights retain their existing blog routes. No matching engraving–portrait pair, verified dated timeline or practice category filter is present. Existing approved photos are used and no extra articles or case details were added. The insights grid stays in normal document flow to keep all article links reachable. The existing static enquiry and client portal have no service integration in this repository.

## Appointment submission

The appointment route is marked noindex and ships with sending disabled. It displays preferred date and time in Asia/Kolkata and never advertises available appointments. The form does not store entered values outside the current page and sends nothing in its default configuration.

Before enabling public requests, obtain the firm's approval for the workflow and wording and supply the applicable privacy notice and consent language. Configure a real, same-origin server endpoint. The static Vercel configuration does not create one. Enable the form only after the firm has approved it and the endpoint has been verified.

Set `data-approved="true"` and `data-endpoint="/api/your-approved-endpoint"` on the form after configuration. The client sends a JSON POST with `subject`, `mode`, `date`, `time`, `name`, `email`, `phone` and `timezone`. An `Idempotency-Key` header is reused for retries of the same payload. The server must validate and authorize the request, enforce rate limits and spam protection, deduplicate requests by key, keep secrets server-side, and persist confirmed receipts through a real provider or private storage. Avoid personal data in application logs. Return a successful status and `{"received":true,"reference":"optional-reference"}` only after durable receipt. A receipt does not confirm an appointment.

GSAP license information is available at https://gsap.com/standard-license/.
