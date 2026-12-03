# The formats

What Core reads, as the Builder uses them today. `checkDesignSystem(designSystem)` (`@email-love/core/format`) says what's wrong with a design system, in words.

## Document

```json
{ "subject": "…", "preheader": "…", "blocks": [{ "id": "b1", "component": "ueds_basic_button", "version": 1, "fields": { "button_label": "Shop now" } }] }
```

A block names a component by `key` and `version`, and holds its own values. A field it doesn't hold takes the component's default. `cleanDocument` gives the document as saved, or throws `DocumentError`.

`lang` (a language code, `en` when there's none) and `dir` (`ltr`, `rtl` or `auto`) are optional. An email reads right to left when its `dir` says so, else when its language is written that way (Arabic, Hebrew, Persian, Urdu and the others), else when its design system's `tokens.direction` does. It renders as the mirror image of its templates: rows lay their columns out from the right (Outlook's tables too), text starts at the right, and a line of English in it reads left to right. In a design system that reads right to left, what a block sets itself (a row's side padding) stays where it was set; an email that reads the other way from its design system has that mirrored too. An email that reads left to right renders as it always has.

## Design system

`{ "tokens": { … }, "components": [ … ] }`

### Tokens

| Key | Holds |
| --- | --- |
| `color`, `color_on` | Colors by role (`primary`, `secondary`, `accent`, `text`, `text_muted`, `background`…), and the ink that goes on them |
| `font` | `heading` and `body`: `family`, `fallback`, `weight`, `webfont_url` |
| `type` | Text styles (`h1`–`h4`, `body`, `small`…): `size`, `line_height`, `weight`, `space_after` |
| `button` | `radius`, `padding_y`, `padding_x`, `font_size`, `weight`, `transform` |
| `layout` | `width`, `gutter`, `gutter_mobile`, `section_spacing` |
| `logo`, `logo_on_dark` | `src`, `alt`, `width` |
| `social_icons`, `social_icons_on_dark` | An image address for each network |
| `direction` | Optional. `rtl` when the design system's emails read right to left (a website build whose words do sets it) |

### Component

| Key | |
| --- | --- |
| `key`, `name` | Required. `key` is unique in the design system. |
| `version` | A whole number from 1. A changed component is a new version, and emails keep the one they use. |
| `template` | Required. MJML with `{{field}}`, `{{{rich_text_field}}}`, `{{tokens.…}}` and blocks for lists and conditions. It starts with `<mj-wrapper>` or `<mj-section>`. |
| `fields` | Required. What a person can edit, in order. |
| `category`, `zone`, `description`, `order`, `listed` | How an editor files and describes it. |

### Field

Every field has `key`, `type` and `label`, and may have `default`, `required`, `group`, `hint`, `visible_if`, `required_if` and `optional` (`"on"`, `"off"` or `false`; text, images, lists and code only).

| `type` | Also |
| --- | --- |
| `text`, `rich_text` | `max_length` |
| `link` | Checked: `javascript:` and other unsafe addresses are refused |
| `image` | The value is `{ src, alt, decorative?, preview_src? }`; alt text is asked for unless decorative |
| `select` | `options` |
| `color` | `options`: color roles from the tokens |
| `number` | `min`, `max` |
| `boolean` | |
| `list` | `item_fields` (fields), `min_items`, `max_items` |
| `code` | `max_length`. Written out as it is, for ESP code; `<script>` is refused |

## Your own components

`addComponents(designSystem, components)` (`@email-love/core/components`) adds components of your own after a design system's, each checked as above. It gives back `{ designSystem, added, problems }`: a component that can't be used is left out, and `problems` says which and why (`{ component, message }`). A key the design system already has is refused, so give yours a prefix of your own.

`category` files it in an editor's list: `header`, `hero`, `content`, `ecommerce`, `conversion`, `structure` or `footer` (`CATEGORIES`). Anything else goes under Other. `componentProblems(component)` checks one without adding it. The template's MJML is checked when the email is drawn.

## The starter

`starterDesignSystem()` (`@email-love/core/starter`) is the Ultimate Email Design System, [free on Figma](https://www.figma.com/community/file/1247396968159079452): its tokens and every component, as a new Email Love account gets it. `starterEmails()` gives the four emails made from it.

Most of its pictures are on Email Love's CDN. A few (its logo, social icons) are on Email Love's app (`STARTER_ASSET_BASE`, https://app.emaillove.com); to serve those yourself, copy them and pass `{ assetBase: 'https://your.host' }`. The same option to `renderEmail` sets where the carousel and accordion icons come from.
