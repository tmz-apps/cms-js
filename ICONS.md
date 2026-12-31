# Icons

What each action icon means in this library and the demo. Applies to `src/` and `demo/src/`.
Icon names are the keys in `src/components/icon/mapNameToIcon.js`.

## Rules

- `eye` always means "view in CMS" and is the only icon that does. The view may be a page, a read-only modal or a mode switch.
- `external` always means "view at permalink" and is the only icon that does. It always opens a new tab and is omitted when a node has no working permalink. Render it only through `PermalinkIcon` (`src/plugins/ncr/components/permalink-icon/index.js`).
- Text links rendered by the CMS, including content titles, behave like the eye.
- Preview and downloads are separate actions and never use `external`.

Permalink eligibility lives only in `src/plugins/ncr/getPermalink.js`. Unpublished nodes (draft, scheduled, pending, expired, archived) keep the icon because staff can open them on the front end. Teasers and deleted nodes get none. All nodes need an ID. Nodes with the sluggable mixin also need a slug. Image assets use their ID alone.

## Mapping

| Icon | Action | Never use for |
| --- | --- | --- |
| `eye` | View in CMS | Editing, preview, download, external pages |
| `external` | View at permalink (via `PermalinkIcon`) | Preview, downloads, third-party tools, CMS pages |
| `pencil` | Edit CMS content: open an editor, enter edit mode, Patch | Viewing |
| `edit` | Mark As Draft | Opening an editor |
| `trash` | Delete, or remove an item from a list or selection | Dismissing a dialog |
| `delete` | Clear a picked asset or media field | Deleting a node |
| `save-diskette` | Save changes | Confirming without saving |
| `save` (a checkmark) | Confirm: Done, Update, Select | Saving to the server |
| `revert` | Discard unsaved changes to a value or order | Deleting |
| `download` | Download a file | Opening a permalink |
| `refresh` | Reload data, or retry | Navigating |
| `plus-outline` | Create or add | Viewing |
| `plus`, `minus` | Insert a block; step a size control | Viewing |
| `documents` | Duplicate (copy) a node | Copying text to the clipboard |
| `link` | Insert a text link, link assets, mark a URL field | Permalinks |
| `unlink` | Remove a text link, unlink assets | Deleting |
| `drag` | Reorder handle | Anything clickable |
| `close-sm` | Dismiss a modal | Removing data |
| `close` | Collapse a search filter panel | Removing data |
| `check-outline`, `check-solid` | Success status | A save button |

## Text links and exceptions

Links that users author (for example in text blocks) are exempt: keep their destination and target.

**Proposed exception (not final):** these stay plain text links with no external icon.

- Third-party tools and vendor docs, such as HLS Player and the help links on app screens.
- Web and API Status in the top bar shown outside production.
- Generated block-preview text showing an embed's or form's own URL, including `eme-form-block-preview`.

The demo's static icon catalogue may show any glyph, including `external`, as an example.

## Enforcement

`npm test` runs the checks in `src/components/icon/audit/` against `src/` and `demo/src/`. It fails when:

- `external` is used outside `PermalinkIcon` (the demo catalogue sample is allowed).
- An `eye` link goes anywhere but a CMS view, or another icon opens a CMS view or a permalink.
- A permalink does not open a new tab, or a text link opens edit or a permalink.

The checks are static. They do not cover every row of the mapping, and they cannot resolve every dynamic icon, forwarded prop or handler, so review those by hand.

Apps can run the same rules on their own source. Import `audit`, `diagnostics` and `formatDiagnostic` from `@tmz-apps/cms-js/components/icon/audit/iconRules.js` in a test or script, with `@babel/core` as a dev dependency.

## Adding an icon or exception

1. Add the SVG to `src/components/icon/` and register it in `mapNameToIcon.js`.
2. If it stands for an action, add a row to the mapping. Do not reuse an icon for a second meaning.
3. For an exception, get product agreement, record it under "Text links and exceptions", and update the rules in `src/components/icon/audit/` with a test. Keep exceptions as narrow as possible.
