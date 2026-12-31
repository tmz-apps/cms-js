# Agent and review guidance

This is a shared library. Keep shared components free of application hostnames, private schemas and permission assumptions.

## Icons and navigation

Applies to `src/` and `demo/src/`. Full mapping: [ICONS.md](ICONS.md).

- `eye` always means view in CMS (page, read-only modal or mode switch), and no other icon does. An eye must not edit, preview, download or leave the CMS.
- `external` means view at permalink and is rendered only by `PermalinkIcon` (`src/plugins/ncr/components/permalink-icon/index.js`). It opens a new tab. No other icon opens a permalink. The demo's static icon catalogue is the one exception.
- Permalink eligibility is decided only in `src/plugins/ncr/getPermalink.js`. Unpublished nodes keep their permalink because staff can open them. Teasers, deleted nodes and incomplete URLs get none.
- A hidden control renders nothing: never leave an empty, focusable anchor.
- Content titles and other text links rendered by the CMS open the CMS view, not edit or the permalink.
- Preserve user-authored links.
- Keep preview, download, edit (`pencil`) and other actions distinct from view and permalink.

## Verification

- Use the Node version in `.nvmrc`, then run `npm test` and `npm run build`.
- Add regression coverage for behavior you change, including suppressed destinations.
- Tests cannot see everything. Trace conditional icons, forwarded props, click handlers and modal permissions to what they actually do.
- Check rendered links, keyboard access, new tabs, read-only permissions and picker selection.
