# Email Love Core

Render an email from a design system and a document. Check documents, import MJML or HTML, and apply editing operations. No database and no server: it runs in Node and in the browser.

It's the engine inside the [Email Love](https://www.emaillove.com) Builder, and it comes with the Ultimate Email Design System ([free on Figma](https://www.figma.com/community/file/1247396968159079452)) built in.

Want people to edit emails visually? [@email-love/editor](https://github.com/email-love/email-love-sdk/tree/main/packages/editor), in the same repository, is the drag-and-drop editor built on Core.

```sh
npm install @email-love/core
```

```js
import { renderEmail } from '@email-love/core'
import { starterDesignSystem, starterEmails } from '@email-love/core/starter'

const designSystem = starterDesignSystem()
const [welcome] = starterEmails()

const { ok, html, errors } = await renderEmail(designSystem, welcome.document)
```

`html` is email-ready HTML (MJML underneath), tested across the inbox clients Email Love supports.

## What's in it

| Import | |
| --- | --- |
| `@email-love/core` | `renderEmail(designSystem, document, options)` → `{ ok, html, mjml, errors, warnings }`. `cleanDocument`, `createDesignSystem`, `documentOps` / `applyDocumentOps` |
| `@email-love/core/starter` | The Ultimate Email Design System (`starterDesignSystem()`) and its four emails (`starterEmails()`) |
| `@email-love/core/components` | `addComponents(designSystem, components)`: your own components, checked |
| `@email-love/core/format` | `checkDesignSystem(designSystem)`: what's wrong with a design system, in words |
| `@email-love/core/editing` | A headless editor: insert, move, duplicate and remove sections, set fields, undo and redo |
| `@email-love/core/preview` | `renderPreview(…)`: the marked-up preview an editor's canvas draws |
| `@email-love/core/import` | `importMjml(mjml)` and `importHtml(html, designSystem)` |
| `@email-love/core/plain-text` | `plainTextOf(html)`: the plain-text part, with links and merge tags kept |

[FORMAT.md](FORMAT.md) describes the document and design system formats, and how to write your own components. TypeScript types are included.

## Options

- `mode`: `'export'` (the default) is what you send. `'preview'` with `annotate: true` marks sections and fields for an editor.
- `assetBase`: where the starter's few app-served pictures (logo, social icons, carousel and accordion arrows) are. Default `https://app.emaillove.com`. The design system's other pictures are on Email Love's CDN.

## Licence

BSD 3-Clause ([LICENSE](LICENSE)). Third-party notices are in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md). "Email Love" and its logo are trademarks and aren't covered by the licence.

Issues and pull requests are welcome. Sign off your commits (`git commit -s`, the [Developer Certificate of Origin](https://developercertificate.org)).
