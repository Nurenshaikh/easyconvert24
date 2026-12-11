# EasyConvert24 website

Static website source for https://easyconvert24.com/.

## Passport Photo Maker included
This package includes `passport-size-photo.html` and `passport-size-photo.js`, linked from the homepage and included in the sitemap. The tool creates 35 × 45 mm passport-style photos, supports background colours and framing adjustments, offers optional in-browser AI background removal, and exports a single image or a print sheet. AI background removal requires an internet connection to download its code and model. Review the result and confirm the photo requirements of the relevant issuing authority before using it for official documents.

## Deploy
1. Upload the contents of this folder to the root of your hosting repository.
2. Confirm that the deployed homepage and every linked page load over HTTPS.
3. Test every conversion tool with non-sensitive sample files on desktop and mobile.
4. Submit `https://easyconvert24.com/sitemap.xml` in Google Search Console and inspect important URLs.
5. In AdSense, request another review only after the live site matches the tested files and any policy issues are addressed.

## Contact
`onestopcsccentre@gmail.com`

## Optional API deployment
If you deploy the API, set `ALLOWED_ORIGINS=https://easyconvert24.com` (and add any exact alternate origins you operate). Do not use a wildcard origin for a public conversion endpoint. Configure upload limits, rate limiting, abuse protection and file cleanup on the host.

## Important tool limitations
- Compress PDF re-saves the PDF with object streams; it does not recompress embedded images and may not reduce file size.
- PDF-to-Word extracts selectable text; scanned pages need OCR and are not supported by this tool.
- PDF-to-Excel extracts text into a basic worksheet and does not reconstruct complex tables.
- Word-to-PDF renders converted content as page-sized images; output text may not be selectable and layout may vary.
- Excel-to-PDF exports the first worksheet as simple text lines, not a full-fidelity spreadsheet printout.
- Optional server conversion is available only for Word-to-PDF and Excel-to-PDF when the API is deployed and `CONVERTEASY_API_URL` is configured in `app.js`. Selecting that option uploads the selected file to that API.

## AdSense note
No design or content change guarantees approval. Keep advertising away from tool interaction states such as file selection, processing, errors and download controls. Review Google Publisher Policies and the actual live pages before requesting review.
