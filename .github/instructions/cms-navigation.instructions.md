---
applyTo: "src/**/*.{js,jsx,ts,tsx},demo/src/**/*.{js,jsx,ts,tsx}"
---

# CMS icon and navigation review

`eye` means "view in CMS" and is the only icon that does. `external` means "view at permalink", is the only icon that does, always opens a new tab and is rendered only by `PermalinkIcon`, with eligibility decided in `src/plugins/ncr/getPermalink.js`. CMS text links and content titles behave like the eye.

## What to trace

Follow changed icons, conditional icons, forwarded props, click handlers, modal permissions and titles to what activating them actually does, in both edit and read-only states.

## Report violations

- An eye that opens edit, an editable modal, a preview, a download or an external page.
- A non-eye icon that opens a CMS view.
- An external glyph outside `PermalinkIcon`, except the static icon catalogue in the demo.
- Another glyph that opens a canonical permalink.
- A permalink that does not open in a new tab.
- A permalink control on a teaser, a deleted node or an incomplete URL.
- A hidden icon that leaves an empty focusable anchor.
- A CMS-rendered title that opens edit or the canonical URL.
- An icon used in a way that conflicts with `ICONS.md`.
- A new exception that is not documented in `ICONS.md`.

## Preserve intentional behavior

- CMS views may be a page, a read-only modal or a mode switch.
- Unpublished nodes (draft, scheduled, pending, expired, archived) keep their permalink because staff can open them.
- User-authored links keep their destination and target.
- Plain text links with no external icon, proposed and pending product approval: third-party tools and vendor docs, Web and API Status in the non-production top bar, and generated block-preview text showing an embed's or form's own URL.
- Preview and downloads are separate actions.
- The demo icon catalogue shows glyphs as examples.

## Review comments

Name the control, the icon, what it actually does, the expected action and the smallest fix. If a destination cannot be established statically, say what needs verifying instead of reporting a violation.
