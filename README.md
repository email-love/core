# Email Love: open-source email editor and engine

Build HTML emails from a design system, in your own app. Two packages, one repository:

| Package | |
| --- | --- |
| [`@email-love/editor`](packages/editor) | The drag-and-drop email editor: components from a design system, edited in place, saved through your own app. React |
| [`@email-love/core`](packages/core) | The engine underneath: renders an email from a design system and a document, checks it, imports MJML or HTML. Node or the browser, no React |

Both come with the Ultimate Email Design System ([free on Figma](https://www.figma.com/community/file/1247396968159079452)): 217 components and four starter emails.

```sh
npm install @email-love/editor react react-dom   # the editor
npm install @email-love/core                     # just the engine
```

They're what the [Email Love](https://www.emaillove.com) Builder is built on. Sending test emails, live co-editing, AI and accounts are the Builder's own and aren't here: the editor gives your app the HTML, MJML and plain text, and every change, to add your own.

## Working on it

```sh
npm install
npm test        # Core's tests, then the editor's build and tests
npm run demo    # the editor at http://localhost:5341/packages/editor/demo/
```

The editor uses Core's source directly (`packages/core/src`), so a change to Core shows in the editor at once.

## Licence

BSD 3-Clause, Copyright Email Love LLC. Each package lists the third-party code it includes. The Email Love name and logo aren't covered by the licence.
