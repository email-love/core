import { j as x } from "./edsContent-B48V_YkK.js";
function a(e, t, n) {
  if (Object.is(e, t)) return !0;
  if (typeof e != "object" || typeof t != "object" || e === null || t === null || Object.getPrototypeOf(e) !== Object.getPrototypeOf(t)) return !1;
  if (e instanceof Date) return Object.is(e.getTime(), t.getTime());
  if (e instanceof RegExp) return String(e) === String(t);
  if (n.get(e) === t) return !0;
  if (n.set(e, t), Array.isArray(e)) {
    if (e.length !== t.length) return !1;
    for (let i = 0; i < e.length; i++) if (i in e != i in t || !a(e[i], t[i], n)) return !1;
    return !0;
  }
  if (e instanceof Map || e instanceof Set)
    return e.size !== t.size ? !1 : e instanceof Set ? [...e].every((i) => t.has(i) || [...t].some((d) => a(i, d, n))) : [...e].every(([i, d]) => t.has(i) && a(d, t.get(i), n));
  const o = Object.keys(e);
  return o.length !== Object.keys(t).length ? !1 : o.every((i) => Object.prototype.hasOwnProperty.call(t, i) && a(e[i], t[i], n));
}
const p = (e, t) => a(e, t, /* @__PURE__ */ new Map()), u = [
  {
    key: "ueds_layout_1",
    template: `<mj-wrapper padding="0" background-color="{{tokens.color.surface}}">
  <mj-section padding="0">
    <mj-column width="100%" padding="0" css-class="eds-layout-column-1">
      {{#each column_1}}
        {{#eq kind "text"}}
        <mj-text font-family="{{tokens.font.body.stack}}" font-size="{{tokens.type.body.size}}px" line-height="{{tokens.type.body.line_height}}px" color="{{tokens.color.text}}" padding="12px 16px" css-class="eds-layout-item-1-{{@index}}">{{text}}</mj-text>
        {{/eq}}
        {{#eq kind "image"}}
          {{#if image.src}}
          <mj-image src="{{image.src}}" alt="{{image.alt}}" padding="12px 16px" css-class="eds-layout-item-1-{{@index}}" />
          {{else}}
            {{#eq render.mode "preview"}}
            <mj-text color="{{tokens.color.text_muted}}" font-size="14px" padding="24px 16px" align="center" css-class="eds-layout-item-1-{{@index}}">Choose an image</mj-text>
            {{/eq}}
          {{/if}}
        {{/eq}}
        {{#eq kind "button"}}
        <mj-button href="{{url}}" font-family="{{tokens.font.body.stack}}" font-size="{{tokens.button.font_size}}px" background-color="{{tokens.color.button_bg}}" color="{{tokens.color.button_text}}" border-radius="{{tokens.button.radius}}px" align="left" padding="12px 16px" inner-padding="12px 24px" css-class="eds-layout-item-1-{{@index}}">{{label}}</mj-button>
        {{/eq}}
        {{#eq kind "divider"}}
        <mj-divider border-color="{{tokens.color.border}}" border-width="1px" padding="12px 16px" css-class="eds-layout-item-1-{{@index}}" />
        {{/eq}}
        {{#eq kind "spacer"}}
        <mj-spacer height="{{height}}px" css-class="eds-layout-item-1-{{@index}}" />
        {{/eq}}
      {{else}}
        {{#eq render.mode "preview"}}
        <mj-text color="{{tokens.color.text_muted}}" font-size="14px" padding="24px 16px" align="center" css-class="eds-layout-empty-1">Drop content here</mj-text>
        {{/eq}}
      {{/each}}
    </mj-column>
  </mj-section>
</mj-wrapper>
`,
    fields: [
      {
        key: "column_1",
        type: "list",
        label: "Column 1",
        min_items: 0,
        max_items: 12,
        item_fields: [
          {
            key: "id",
            type: "text",
            label: "Content ID",
            required: !0,
            max_length: 100,
            default: ""
          },
          {
            key: "kind",
            type: "select",
            label: "Content type",
            required: !0,
            options: [
              "text",
              "image",
              "button",
              "divider",
              "spacer"
            ],
            default: "text"
          },
          {
            key: "text",
            type: "text",
            label: "Text",
            max_length: 2e3,
            default: ""
          },
          {
            key: "image",
            type: "image",
            label: "Image",
            default: {
              src: "",
              alt: "",
              decorative: !1
            }
          },
          {
            key: "label",
            type: "text",
            label: "Button text",
            max_length: 80,
            default: ""
          },
          {
            key: "url",
            type: "link",
            label: "Button link",
            required_if: "label",
            default: ""
          },
          {
            key: "height",
            type: "number",
            label: "Spacer height (px)",
            min: 0,
            max: 200,
            default: 24
          }
        ],
        default: [
          {
            kind: "text",
            text: "Add your text to column 1",
            id: "column_1_item_1"
          }
        ]
      }
    ]
  },
  {
    key: "ueds_layout_2",
    template: `<mj-wrapper padding="0" background-color="{{tokens.color.surface}}">
  <mj-section padding="0">
    <mj-column width="50%" padding="0" css-class="eds-layout-column-1">
      {{#each column_1}}
        {{#eq kind "text"}}
        <mj-text font-family="{{tokens.font.body.stack}}" font-size="{{tokens.type.body.size}}px" line-height="{{tokens.type.body.line_height}}px" color="{{tokens.color.text}}" padding="12px 16px" css-class="eds-layout-item-1-{{@index}}">{{text}}</mj-text>
        {{/eq}}
        {{#eq kind "image"}}
          {{#if image.src}}
          <mj-image src="{{image.src}}" alt="{{image.alt}}" padding="12px 16px" css-class="eds-layout-item-1-{{@index}}" />
          {{else}}
            {{#eq render.mode "preview"}}
            <mj-text color="{{tokens.color.text_muted}}" font-size="14px" padding="24px 16px" align="center" css-class="eds-layout-item-1-{{@index}}">Choose an image</mj-text>
            {{/eq}}
          {{/if}}
        {{/eq}}
        {{#eq kind "button"}}
        <mj-button href="{{url}}" font-family="{{tokens.font.body.stack}}" font-size="{{tokens.button.font_size}}px" background-color="{{tokens.color.button_bg}}" color="{{tokens.color.button_text}}" border-radius="{{tokens.button.radius}}px" align="left" padding="12px 16px" inner-padding="12px 24px" css-class="eds-layout-item-1-{{@index}}">{{label}}</mj-button>
        {{/eq}}
        {{#eq kind "divider"}}
        <mj-divider border-color="{{tokens.color.border}}" border-width="1px" padding="12px 16px" css-class="eds-layout-item-1-{{@index}}" />
        {{/eq}}
        {{#eq kind "spacer"}}
        <mj-spacer height="{{height}}px" css-class="eds-layout-item-1-{{@index}}" />
        {{/eq}}
      {{else}}
        {{#eq render.mode "preview"}}
        <mj-text color="{{tokens.color.text_muted}}" font-size="14px" padding="24px 16px" align="center" css-class="eds-layout-empty-1">Drop content here</mj-text>
        {{/eq}}
      {{/each}}
    </mj-column>
    <mj-column width="50%" padding="0" css-class="eds-layout-column-2">
      {{#each column_2}}
        {{#eq kind "text"}}
        <mj-text font-family="{{tokens.font.body.stack}}" font-size="{{tokens.type.body.size}}px" line-height="{{tokens.type.body.line_height}}px" color="{{tokens.color.text}}" padding="12px 16px" css-class="eds-layout-item-2-{{@index}}">{{text}}</mj-text>
        {{/eq}}
        {{#eq kind "image"}}
          {{#if image.src}}
          <mj-image src="{{image.src}}" alt="{{image.alt}}" padding="12px 16px" css-class="eds-layout-item-2-{{@index}}" />
          {{else}}
            {{#eq render.mode "preview"}}
            <mj-text color="{{tokens.color.text_muted}}" font-size="14px" padding="24px 16px" align="center" css-class="eds-layout-item-2-{{@index}}">Choose an image</mj-text>
            {{/eq}}
          {{/if}}
        {{/eq}}
        {{#eq kind "button"}}
        <mj-button href="{{url}}" font-family="{{tokens.font.body.stack}}" font-size="{{tokens.button.font_size}}px" background-color="{{tokens.color.button_bg}}" color="{{tokens.color.button_text}}" border-radius="{{tokens.button.radius}}px" align="left" padding="12px 16px" inner-padding="12px 24px" css-class="eds-layout-item-2-{{@index}}">{{label}}</mj-button>
        {{/eq}}
        {{#eq kind "divider"}}
        <mj-divider border-color="{{tokens.color.border}}" border-width="1px" padding="12px 16px" css-class="eds-layout-item-2-{{@index}}" />
        {{/eq}}
        {{#eq kind "spacer"}}
        <mj-spacer height="{{height}}px" css-class="eds-layout-item-2-{{@index}}" />
        {{/eq}}
      {{else}}
        {{#eq render.mode "preview"}}
        <mj-text color="{{tokens.color.text_muted}}" font-size="14px" padding="24px 16px" align="center" css-class="eds-layout-empty-2">Drop content here</mj-text>
        {{/eq}}
      {{/each}}
    </mj-column>
  </mj-section>
</mj-wrapper>
`,
    fields: [
      {
        key: "column_1",
        type: "list",
        label: "Column 1",
        min_items: 0,
        max_items: 12,
        item_fields: [
          {
            key: "id",
            type: "text",
            label: "Content ID",
            required: !0,
            max_length: 100,
            default: ""
          },
          {
            key: "kind",
            type: "select",
            label: "Content type",
            required: !0,
            options: [
              "text",
              "image",
              "button",
              "divider",
              "spacer"
            ],
            default: "text"
          },
          {
            key: "text",
            type: "text",
            label: "Text",
            max_length: 2e3,
            default: ""
          },
          {
            key: "image",
            type: "image",
            label: "Image",
            default: {
              src: "",
              alt: "",
              decorative: !1
            }
          },
          {
            key: "label",
            type: "text",
            label: "Button text",
            max_length: 80,
            default: ""
          },
          {
            key: "url",
            type: "link",
            label: "Button link",
            required_if: "label",
            default: ""
          },
          {
            key: "height",
            type: "number",
            label: "Spacer height (px)",
            min: 0,
            max: 200,
            default: 24
          }
        ],
        default: [
          {
            kind: "text",
            text: "Add your text to column 1",
            id: "column_1_item_1"
          }
        ]
      },
      {
        key: "column_2",
        type: "list",
        label: "Column 2",
        min_items: 0,
        max_items: 12,
        item_fields: [
          {
            key: "id",
            type: "text",
            label: "Content ID",
            required: !0,
            max_length: 100,
            default: ""
          },
          {
            key: "kind",
            type: "select",
            label: "Content type",
            required: !0,
            options: [
              "text",
              "image",
              "button",
              "divider",
              "spacer"
            ],
            default: "text"
          },
          {
            key: "text",
            type: "text",
            label: "Text",
            max_length: 2e3,
            default: ""
          },
          {
            key: "image",
            type: "image",
            label: "Image",
            default: {
              src: "",
              alt: "",
              decorative: !1
            }
          },
          {
            key: "label",
            type: "text",
            label: "Button text",
            max_length: 80,
            default: ""
          },
          {
            key: "url",
            type: "link",
            label: "Button link",
            required_if: "label",
            default: ""
          },
          {
            key: "height",
            type: "number",
            label: "Spacer height (px)",
            min: 0,
            max: 200,
            default: 24
          }
        ],
        default: [
          {
            kind: "text",
            text: "Add your text to column 2",
            id: "column_2_item_1"
          }
        ]
      }
    ]
  },
  {
    key: "ueds_layout_3",
    template: `<mj-wrapper padding="0" background-color="{{tokens.color.surface}}">
  <mj-section padding="0">
    <mj-column width="33.333333%" padding="0" css-class="eds-layout-column-1">
      {{#each column_1}}
        {{#eq kind "text"}}
        <mj-text font-family="{{tokens.font.body.stack}}" font-size="{{tokens.type.body.size}}px" line-height="{{tokens.type.body.line_height}}px" color="{{tokens.color.text}}" padding="12px 16px" css-class="eds-layout-item-1-{{@index}}">{{text}}</mj-text>
        {{/eq}}
        {{#eq kind "image"}}
          {{#if image.src}}
          <mj-image src="{{image.src}}" alt="{{image.alt}}" padding="12px 16px" css-class="eds-layout-item-1-{{@index}}" />
          {{else}}
            {{#eq render.mode "preview"}}
            <mj-text color="{{tokens.color.text_muted}}" font-size="14px" padding="24px 16px" align="center" css-class="eds-layout-item-1-{{@index}}">Choose an image</mj-text>
            {{/eq}}
          {{/if}}
        {{/eq}}
        {{#eq kind "button"}}
        <mj-button href="{{url}}" font-family="{{tokens.font.body.stack}}" font-size="{{tokens.button.font_size}}px" background-color="{{tokens.color.button_bg}}" color="{{tokens.color.button_text}}" border-radius="{{tokens.button.radius}}px" align="left" padding="12px 16px" inner-padding="12px 24px" css-class="eds-layout-item-1-{{@index}}">{{label}}</mj-button>
        {{/eq}}
        {{#eq kind "divider"}}
        <mj-divider border-color="{{tokens.color.border}}" border-width="1px" padding="12px 16px" css-class="eds-layout-item-1-{{@index}}" />
        {{/eq}}
        {{#eq kind "spacer"}}
        <mj-spacer height="{{height}}px" css-class="eds-layout-item-1-{{@index}}" />
        {{/eq}}
      {{else}}
        {{#eq render.mode "preview"}}
        <mj-text color="{{tokens.color.text_muted}}" font-size="14px" padding="24px 16px" align="center" css-class="eds-layout-empty-1">Drop content here</mj-text>
        {{/eq}}
      {{/each}}
    </mj-column>
    <mj-column width="33.333333%" padding="0" css-class="eds-layout-column-2">
      {{#each column_2}}
        {{#eq kind "text"}}
        <mj-text font-family="{{tokens.font.body.stack}}" font-size="{{tokens.type.body.size}}px" line-height="{{tokens.type.body.line_height}}px" color="{{tokens.color.text}}" padding="12px 16px" css-class="eds-layout-item-2-{{@index}}">{{text}}</mj-text>
        {{/eq}}
        {{#eq kind "image"}}
          {{#if image.src}}
          <mj-image src="{{image.src}}" alt="{{image.alt}}" padding="12px 16px" css-class="eds-layout-item-2-{{@index}}" />
          {{else}}
            {{#eq render.mode "preview"}}
            <mj-text color="{{tokens.color.text_muted}}" font-size="14px" padding="24px 16px" align="center" css-class="eds-layout-item-2-{{@index}}">Choose an image</mj-text>
            {{/eq}}
          {{/if}}
        {{/eq}}
        {{#eq kind "button"}}
        <mj-button href="{{url}}" font-family="{{tokens.font.body.stack}}" font-size="{{tokens.button.font_size}}px" background-color="{{tokens.color.button_bg}}" color="{{tokens.color.button_text}}" border-radius="{{tokens.button.radius}}px" align="left" padding="12px 16px" inner-padding="12px 24px" css-class="eds-layout-item-2-{{@index}}">{{label}}</mj-button>
        {{/eq}}
        {{#eq kind "divider"}}
        <mj-divider border-color="{{tokens.color.border}}" border-width="1px" padding="12px 16px" css-class="eds-layout-item-2-{{@index}}" />
        {{/eq}}
        {{#eq kind "spacer"}}
        <mj-spacer height="{{height}}px" css-class="eds-layout-item-2-{{@index}}" />
        {{/eq}}
      {{else}}
        {{#eq render.mode "preview"}}
        <mj-text color="{{tokens.color.text_muted}}" font-size="14px" padding="24px 16px" align="center" css-class="eds-layout-empty-2">Drop content here</mj-text>
        {{/eq}}
      {{/each}}
    </mj-column>
    <mj-column width="33.333333%" padding="0" css-class="eds-layout-column-3">
      {{#each column_3}}
        {{#eq kind "text"}}
        <mj-text font-family="{{tokens.font.body.stack}}" font-size="{{tokens.type.body.size}}px" line-height="{{tokens.type.body.line_height}}px" color="{{tokens.color.text}}" padding="12px 16px" css-class="eds-layout-item-3-{{@index}}">{{text}}</mj-text>
        {{/eq}}
        {{#eq kind "image"}}
          {{#if image.src}}
          <mj-image src="{{image.src}}" alt="{{image.alt}}" padding="12px 16px" css-class="eds-layout-item-3-{{@index}}" />
          {{else}}
            {{#eq render.mode "preview"}}
            <mj-text color="{{tokens.color.text_muted}}" font-size="14px" padding="24px 16px" align="center" css-class="eds-layout-item-3-{{@index}}">Choose an image</mj-text>
            {{/eq}}
          {{/if}}
        {{/eq}}
        {{#eq kind "button"}}
        <mj-button href="{{url}}" font-family="{{tokens.font.body.stack}}" font-size="{{tokens.button.font_size}}px" background-color="{{tokens.color.button_bg}}" color="{{tokens.color.button_text}}" border-radius="{{tokens.button.radius}}px" align="left" padding="12px 16px" inner-padding="12px 24px" css-class="eds-layout-item-3-{{@index}}">{{label}}</mj-button>
        {{/eq}}
        {{#eq kind "divider"}}
        <mj-divider border-color="{{tokens.color.border}}" border-width="1px" padding="12px 16px" css-class="eds-layout-item-3-{{@index}}" />
        {{/eq}}
        {{#eq kind "spacer"}}
        <mj-spacer height="{{height}}px" css-class="eds-layout-item-3-{{@index}}" />
        {{/eq}}
      {{else}}
        {{#eq render.mode "preview"}}
        <mj-text color="{{tokens.color.text_muted}}" font-size="14px" padding="24px 16px" align="center" css-class="eds-layout-empty-3">Drop content here</mj-text>
        {{/eq}}
      {{/each}}
    </mj-column>
  </mj-section>
</mj-wrapper>
`,
    fields: [
      {
        key: "column_1",
        type: "list",
        label: "Column 1",
        min_items: 0,
        max_items: 12,
        item_fields: [
          {
            key: "id",
            type: "text",
            label: "Content ID",
            required: !0,
            max_length: 100,
            default: ""
          },
          {
            key: "kind",
            type: "select",
            label: "Content type",
            required: !0,
            options: [
              "text",
              "image",
              "button",
              "divider",
              "spacer"
            ],
            default: "text"
          },
          {
            key: "text",
            type: "text",
            label: "Text",
            max_length: 2e3,
            default: ""
          },
          {
            key: "image",
            type: "image",
            label: "Image",
            default: {
              src: "",
              alt: "",
              decorative: !1
            }
          },
          {
            key: "label",
            type: "text",
            label: "Button text",
            max_length: 80,
            default: ""
          },
          {
            key: "url",
            type: "link",
            label: "Button link",
            required_if: "label",
            default: ""
          },
          {
            key: "height",
            type: "number",
            label: "Spacer height (px)",
            min: 0,
            max: 200,
            default: 24
          }
        ],
        default: [
          {
            kind: "text",
            text: "Add your text to column 1",
            id: "column_1_item_1"
          }
        ]
      },
      {
        key: "column_2",
        type: "list",
        label: "Column 2",
        min_items: 0,
        max_items: 12,
        item_fields: [
          {
            key: "id",
            type: "text",
            label: "Content ID",
            required: !0,
            max_length: 100,
            default: ""
          },
          {
            key: "kind",
            type: "select",
            label: "Content type",
            required: !0,
            options: [
              "text",
              "image",
              "button",
              "divider",
              "spacer"
            ],
            default: "text"
          },
          {
            key: "text",
            type: "text",
            label: "Text",
            max_length: 2e3,
            default: ""
          },
          {
            key: "image",
            type: "image",
            label: "Image",
            default: {
              src: "",
              alt: "",
              decorative: !1
            }
          },
          {
            key: "label",
            type: "text",
            label: "Button text",
            max_length: 80,
            default: ""
          },
          {
            key: "url",
            type: "link",
            label: "Button link",
            required_if: "label",
            default: ""
          },
          {
            key: "height",
            type: "number",
            label: "Spacer height (px)",
            min: 0,
            max: 200,
            default: 24
          }
        ],
        default: [
          {
            kind: "text",
            text: "Add your text to column 2",
            id: "column_2_item_1"
          }
        ]
      },
      {
        key: "column_3",
        type: "list",
        label: "Column 3",
        min_items: 0,
        max_items: 12,
        item_fields: [
          {
            key: "id",
            type: "text",
            label: "Content ID",
            required: !0,
            max_length: 100,
            default: ""
          },
          {
            key: "kind",
            type: "select",
            label: "Content type",
            required: !0,
            options: [
              "text",
              "image",
              "button",
              "divider",
              "spacer"
            ],
            default: "text"
          },
          {
            key: "text",
            type: "text",
            label: "Text",
            max_length: 2e3,
            default: ""
          },
          {
            key: "image",
            type: "image",
            label: "Image",
            default: {
              src: "",
              alt: "",
              decorative: !1
            }
          },
          {
            key: "label",
            type: "text",
            label: "Button text",
            max_length: 80,
            default: ""
          },
          {
            key: "url",
            type: "link",
            label: "Button link",
            required_if: "label",
            default: ""
          },
          {
            key: "height",
            type: "number",
            label: "Spacer height (px)",
            min: 0,
            max: 200,
            default: 24
          }
        ],
        default: [
          {
            kind: "text",
            text: "Add your text to column 3",
            id: "column_3_item_1"
          }
        ]
      }
    ]
  },
  {
    key: "ueds_layout_4",
    template: `<mj-wrapper padding="0" background-color="{{tokens.color.surface}}">
  <mj-section padding="0">
    <mj-column width="25%" padding="0" css-class="eds-layout-column-1">
      {{#each column_1}}
        {{#eq kind "text"}}
        <mj-text font-family="{{tokens.font.body.stack}}" font-size="{{tokens.type.body.size}}px" line-height="{{tokens.type.body.line_height}}px" color="{{tokens.color.text}}" padding="12px 16px" css-class="eds-layout-item-1-{{@index}}">{{text}}</mj-text>
        {{/eq}}
        {{#eq kind "image"}}
          {{#if image.src}}
          <mj-image src="{{image.src}}" alt="{{image.alt}}" padding="12px 16px" css-class="eds-layout-item-1-{{@index}}" />
          {{else}}
            {{#eq render.mode "preview"}}
            <mj-text color="{{tokens.color.text_muted}}" font-size="14px" padding="24px 16px" align="center" css-class="eds-layout-item-1-{{@index}}">Choose an image</mj-text>
            {{/eq}}
          {{/if}}
        {{/eq}}
        {{#eq kind "button"}}
        <mj-button href="{{url}}" font-family="{{tokens.font.body.stack}}" font-size="{{tokens.button.font_size}}px" background-color="{{tokens.color.button_bg}}" color="{{tokens.color.button_text}}" border-radius="{{tokens.button.radius}}px" align="left" padding="12px 16px" inner-padding="12px 24px" css-class="eds-layout-item-1-{{@index}}">{{label}}</mj-button>
        {{/eq}}
        {{#eq kind "divider"}}
        <mj-divider border-color="{{tokens.color.border}}" border-width="1px" padding="12px 16px" css-class="eds-layout-item-1-{{@index}}" />
        {{/eq}}
        {{#eq kind "spacer"}}
        <mj-spacer height="{{height}}px" css-class="eds-layout-item-1-{{@index}}" />
        {{/eq}}
      {{else}}
        {{#eq render.mode "preview"}}
        <mj-text color="{{tokens.color.text_muted}}" font-size="14px" padding="24px 16px" align="center" css-class="eds-layout-empty-1">Drop content here</mj-text>
        {{/eq}}
      {{/each}}
    </mj-column>
    <mj-column width="25%" padding="0" css-class="eds-layout-column-2">
      {{#each column_2}}
        {{#eq kind "text"}}
        <mj-text font-family="{{tokens.font.body.stack}}" font-size="{{tokens.type.body.size}}px" line-height="{{tokens.type.body.line_height}}px" color="{{tokens.color.text}}" padding="12px 16px" css-class="eds-layout-item-2-{{@index}}">{{text}}</mj-text>
        {{/eq}}
        {{#eq kind "image"}}
          {{#if image.src}}
          <mj-image src="{{image.src}}" alt="{{image.alt}}" padding="12px 16px" css-class="eds-layout-item-2-{{@index}}" />
          {{else}}
            {{#eq render.mode "preview"}}
            <mj-text color="{{tokens.color.text_muted}}" font-size="14px" padding="24px 16px" align="center" css-class="eds-layout-item-2-{{@index}}">Choose an image</mj-text>
            {{/eq}}
          {{/if}}
        {{/eq}}
        {{#eq kind "button"}}
        <mj-button href="{{url}}" font-family="{{tokens.font.body.stack}}" font-size="{{tokens.button.font_size}}px" background-color="{{tokens.color.button_bg}}" color="{{tokens.color.button_text}}" border-radius="{{tokens.button.radius}}px" align="left" padding="12px 16px" inner-padding="12px 24px" css-class="eds-layout-item-2-{{@index}}">{{label}}</mj-button>
        {{/eq}}
        {{#eq kind "divider"}}
        <mj-divider border-color="{{tokens.color.border}}" border-width="1px" padding="12px 16px" css-class="eds-layout-item-2-{{@index}}" />
        {{/eq}}
        {{#eq kind "spacer"}}
        <mj-spacer height="{{height}}px" css-class="eds-layout-item-2-{{@index}}" />
        {{/eq}}
      {{else}}
        {{#eq render.mode "preview"}}
        <mj-text color="{{tokens.color.text_muted}}" font-size="14px" padding="24px 16px" align="center" css-class="eds-layout-empty-2">Drop content here</mj-text>
        {{/eq}}
      {{/each}}
    </mj-column>
    <mj-column width="25%" padding="0" css-class="eds-layout-column-3">
      {{#each column_3}}
        {{#eq kind "text"}}
        <mj-text font-family="{{tokens.font.body.stack}}" font-size="{{tokens.type.body.size}}px" line-height="{{tokens.type.body.line_height}}px" color="{{tokens.color.text}}" padding="12px 16px" css-class="eds-layout-item-3-{{@index}}">{{text}}</mj-text>
        {{/eq}}
        {{#eq kind "image"}}
          {{#if image.src}}
          <mj-image src="{{image.src}}" alt="{{image.alt}}" padding="12px 16px" css-class="eds-layout-item-3-{{@index}}" />
          {{else}}
            {{#eq render.mode "preview"}}
            <mj-text color="{{tokens.color.text_muted}}" font-size="14px" padding="24px 16px" align="center" css-class="eds-layout-item-3-{{@index}}">Choose an image</mj-text>
            {{/eq}}
          {{/if}}
        {{/eq}}
        {{#eq kind "button"}}
        <mj-button href="{{url}}" font-family="{{tokens.font.body.stack}}" font-size="{{tokens.button.font_size}}px" background-color="{{tokens.color.button_bg}}" color="{{tokens.color.button_text}}" border-radius="{{tokens.button.radius}}px" align="left" padding="12px 16px" inner-padding="12px 24px" css-class="eds-layout-item-3-{{@index}}">{{label}}</mj-button>
        {{/eq}}
        {{#eq kind "divider"}}
        <mj-divider border-color="{{tokens.color.border}}" border-width="1px" padding="12px 16px" css-class="eds-layout-item-3-{{@index}}" />
        {{/eq}}
        {{#eq kind "spacer"}}
        <mj-spacer height="{{height}}px" css-class="eds-layout-item-3-{{@index}}" />
        {{/eq}}
      {{else}}
        {{#eq render.mode "preview"}}
        <mj-text color="{{tokens.color.text_muted}}" font-size="14px" padding="24px 16px" align="center" css-class="eds-layout-empty-3">Drop content here</mj-text>
        {{/eq}}
      {{/each}}
    </mj-column>
    <mj-column width="25%" padding="0" css-class="eds-layout-column-4">
      {{#each column_4}}
        {{#eq kind "text"}}
        <mj-text font-family="{{tokens.font.body.stack}}" font-size="{{tokens.type.body.size}}px" line-height="{{tokens.type.body.line_height}}px" color="{{tokens.color.text}}" padding="12px 16px" css-class="eds-layout-item-4-{{@index}}">{{text}}</mj-text>
        {{/eq}}
        {{#eq kind "image"}}
          {{#if image.src}}
          <mj-image src="{{image.src}}" alt="{{image.alt}}" padding="12px 16px" css-class="eds-layout-item-4-{{@index}}" />
          {{else}}
            {{#eq render.mode "preview"}}
            <mj-text color="{{tokens.color.text_muted}}" font-size="14px" padding="24px 16px" align="center" css-class="eds-layout-item-4-{{@index}}">Choose an image</mj-text>
            {{/eq}}
          {{/if}}
        {{/eq}}
        {{#eq kind "button"}}
        <mj-button href="{{url}}" font-family="{{tokens.font.body.stack}}" font-size="{{tokens.button.font_size}}px" background-color="{{tokens.color.button_bg}}" color="{{tokens.color.button_text}}" border-radius="{{tokens.button.radius}}px" align="left" padding="12px 16px" inner-padding="12px 24px" css-class="eds-layout-item-4-{{@index}}">{{label}}</mj-button>
        {{/eq}}
        {{#eq kind "divider"}}
        <mj-divider border-color="{{tokens.color.border}}" border-width="1px" padding="12px 16px" css-class="eds-layout-item-4-{{@index}}" />
        {{/eq}}
        {{#eq kind "spacer"}}
        <mj-spacer height="{{height}}px" css-class="eds-layout-item-4-{{@index}}" />
        {{/eq}}
      {{else}}
        {{#eq render.mode "preview"}}
        <mj-text color="{{tokens.color.text_muted}}" font-size="14px" padding="24px 16px" align="center" css-class="eds-layout-empty-4">Drop content here</mj-text>
        {{/eq}}
      {{/each}}
    </mj-column>
  </mj-section>
</mj-wrapper>
`,
    fields: [
      {
        key: "column_1",
        type: "list",
        label: "Column 1",
        min_items: 0,
        max_items: 12,
        item_fields: [
          {
            key: "id",
            type: "text",
            label: "Content ID",
            required: !0,
            max_length: 100,
            default: ""
          },
          {
            key: "kind",
            type: "select",
            label: "Content type",
            required: !0,
            options: [
              "text",
              "image",
              "button",
              "divider",
              "spacer"
            ],
            default: "text"
          },
          {
            key: "text",
            type: "text",
            label: "Text",
            max_length: 2e3,
            default: ""
          },
          {
            key: "image",
            type: "image",
            label: "Image",
            default: {
              src: "",
              alt: "",
              decorative: !1
            }
          },
          {
            key: "label",
            type: "text",
            label: "Button text",
            max_length: 80,
            default: ""
          },
          {
            key: "url",
            type: "link",
            label: "Button link",
            required_if: "label",
            default: ""
          },
          {
            key: "height",
            type: "number",
            label: "Spacer height (px)",
            min: 0,
            max: 200,
            default: 24
          }
        ],
        default: [
          {
            kind: "text",
            text: "Add your text to column 1",
            id: "column_1_item_1"
          }
        ]
      },
      {
        key: "column_2",
        type: "list",
        label: "Column 2",
        min_items: 0,
        max_items: 12,
        item_fields: [
          {
            key: "id",
            type: "text",
            label: "Content ID",
            required: !0,
            max_length: 100,
            default: ""
          },
          {
            key: "kind",
            type: "select",
            label: "Content type",
            required: !0,
            options: [
              "text",
              "image",
              "button",
              "divider",
              "spacer"
            ],
            default: "text"
          },
          {
            key: "text",
            type: "text",
            label: "Text",
            max_length: 2e3,
            default: ""
          },
          {
            key: "image",
            type: "image",
            label: "Image",
            default: {
              src: "",
              alt: "",
              decorative: !1
            }
          },
          {
            key: "label",
            type: "text",
            label: "Button text",
            max_length: 80,
            default: ""
          },
          {
            key: "url",
            type: "link",
            label: "Button link",
            required_if: "label",
            default: ""
          },
          {
            key: "height",
            type: "number",
            label: "Spacer height (px)",
            min: 0,
            max: 200,
            default: 24
          }
        ],
        default: [
          {
            kind: "text",
            text: "Add your text to column 2",
            id: "column_2_item_1"
          }
        ]
      },
      {
        key: "column_3",
        type: "list",
        label: "Column 3",
        min_items: 0,
        max_items: 12,
        item_fields: [
          {
            key: "id",
            type: "text",
            label: "Content ID",
            required: !0,
            max_length: 100,
            default: ""
          },
          {
            key: "kind",
            type: "select",
            label: "Content type",
            required: !0,
            options: [
              "text",
              "image",
              "button",
              "divider",
              "spacer"
            ],
            default: "text"
          },
          {
            key: "text",
            type: "text",
            label: "Text",
            max_length: 2e3,
            default: ""
          },
          {
            key: "image",
            type: "image",
            label: "Image",
            default: {
              src: "",
              alt: "",
              decorative: !1
            }
          },
          {
            key: "label",
            type: "text",
            label: "Button text",
            max_length: 80,
            default: ""
          },
          {
            key: "url",
            type: "link",
            label: "Button link",
            required_if: "label",
            default: ""
          },
          {
            key: "height",
            type: "number",
            label: "Spacer height (px)",
            min: 0,
            max: 200,
            default: 24
          }
        ],
        default: [
          {
            kind: "text",
            text: "Add your text to column 3",
            id: "column_3_item_1"
          }
        ]
      },
      {
        key: "column_4",
        type: "list",
        label: "Column 4",
        min_items: 0,
        max_items: 12,
        item_fields: [
          {
            key: "id",
            type: "text",
            label: "Content ID",
            required: !0,
            max_length: 100,
            default: ""
          },
          {
            key: "kind",
            type: "select",
            label: "Content type",
            required: !0,
            options: [
              "text",
              "image",
              "button",
              "divider",
              "spacer"
            ],
            default: "text"
          },
          {
            key: "text",
            type: "text",
            label: "Text",
            max_length: 2e3,
            default: ""
          },
          {
            key: "image",
            type: "image",
            label: "Image",
            default: {
              src: "",
              alt: "",
              decorative: !1
            }
          },
          {
            key: "label",
            type: "text",
            label: "Button text",
            max_length: 80,
            default: ""
          },
          {
            key: "url",
            type: "link",
            label: "Button link",
            required_if: "label",
            default: ""
          },
          {
            key: "height",
            type: "number",
            label: "Spacer height (px)",
            min: 0,
            max: 200,
            default: 24
          }
        ],
        default: [
          {
            kind: "text",
            text: "Add your text to column 4",
            id: "column_4_item_1"
          }
        ]
      }
    ]
  },
  {
    key: "ueds_layout_5",
    template: `<mj-wrapper padding="0" background-color="{{tokens.color.surface}}">
  <mj-section padding="0">
    <mj-column width="20%" padding="0" css-class="eds-layout-column-1">
      {{#each column_1}}
        {{#eq kind "text"}}
        <mj-text font-family="{{tokens.font.body.stack}}" font-size="{{tokens.type.body.size}}px" line-height="{{tokens.type.body.line_height}}px" color="{{tokens.color.text}}" padding="12px 16px" css-class="eds-layout-item-1-{{@index}}">{{text}}</mj-text>
        {{/eq}}
        {{#eq kind "image"}}
          {{#if image.src}}
          <mj-image src="{{image.src}}" alt="{{image.alt}}" padding="12px 16px" css-class="eds-layout-item-1-{{@index}}" />
          {{else}}
            {{#eq render.mode "preview"}}
            <mj-text color="{{tokens.color.text_muted}}" font-size="14px" padding="24px 16px" align="center" css-class="eds-layout-item-1-{{@index}}">Choose an image</mj-text>
            {{/eq}}
          {{/if}}
        {{/eq}}
        {{#eq kind "button"}}
        <mj-button href="{{url}}" font-family="{{tokens.font.body.stack}}" font-size="{{tokens.button.font_size}}px" background-color="{{tokens.color.button_bg}}" color="{{tokens.color.button_text}}" border-radius="{{tokens.button.radius}}px" align="left" padding="12px 16px" inner-padding="12px 24px" css-class="eds-layout-item-1-{{@index}}">{{label}}</mj-button>
        {{/eq}}
        {{#eq kind "divider"}}
        <mj-divider border-color="{{tokens.color.border}}" border-width="1px" padding="12px 16px" css-class="eds-layout-item-1-{{@index}}" />
        {{/eq}}
        {{#eq kind "spacer"}}
        <mj-spacer height="{{height}}px" css-class="eds-layout-item-1-{{@index}}" />
        {{/eq}}
      {{else}}
        {{#eq render.mode "preview"}}
        <mj-text color="{{tokens.color.text_muted}}" font-size="14px" padding="24px 16px" align="center" css-class="eds-layout-empty-1">Drop content here</mj-text>
        {{/eq}}
      {{/each}}
    </mj-column>
    <mj-column width="20%" padding="0" css-class="eds-layout-column-2">
      {{#each column_2}}
        {{#eq kind "text"}}
        <mj-text font-family="{{tokens.font.body.stack}}" font-size="{{tokens.type.body.size}}px" line-height="{{tokens.type.body.line_height}}px" color="{{tokens.color.text}}" padding="12px 16px" css-class="eds-layout-item-2-{{@index}}">{{text}}</mj-text>
        {{/eq}}
        {{#eq kind "image"}}
          {{#if image.src}}
          <mj-image src="{{image.src}}" alt="{{image.alt}}" padding="12px 16px" css-class="eds-layout-item-2-{{@index}}" />
          {{else}}
            {{#eq render.mode "preview"}}
            <mj-text color="{{tokens.color.text_muted}}" font-size="14px" padding="24px 16px" align="center" css-class="eds-layout-item-2-{{@index}}">Choose an image</mj-text>
            {{/eq}}
          {{/if}}
        {{/eq}}
        {{#eq kind "button"}}
        <mj-button href="{{url}}" font-family="{{tokens.font.body.stack}}" font-size="{{tokens.button.font_size}}px" background-color="{{tokens.color.button_bg}}" color="{{tokens.color.button_text}}" border-radius="{{tokens.button.radius}}px" align="left" padding="12px 16px" inner-padding="12px 24px" css-class="eds-layout-item-2-{{@index}}">{{label}}</mj-button>
        {{/eq}}
        {{#eq kind "divider"}}
        <mj-divider border-color="{{tokens.color.border}}" border-width="1px" padding="12px 16px" css-class="eds-layout-item-2-{{@index}}" />
        {{/eq}}
        {{#eq kind "spacer"}}
        <mj-spacer height="{{height}}px" css-class="eds-layout-item-2-{{@index}}" />
        {{/eq}}
      {{else}}
        {{#eq render.mode "preview"}}
        <mj-text color="{{tokens.color.text_muted}}" font-size="14px" padding="24px 16px" align="center" css-class="eds-layout-empty-2">Drop content here</mj-text>
        {{/eq}}
      {{/each}}
    </mj-column>
    <mj-column width="20%" padding="0" css-class="eds-layout-column-3">
      {{#each column_3}}
        {{#eq kind "text"}}
        <mj-text font-family="{{tokens.font.body.stack}}" font-size="{{tokens.type.body.size}}px" line-height="{{tokens.type.body.line_height}}px" color="{{tokens.color.text}}" padding="12px 16px" css-class="eds-layout-item-3-{{@index}}">{{text}}</mj-text>
        {{/eq}}
        {{#eq kind "image"}}
          {{#if image.src}}
          <mj-image src="{{image.src}}" alt="{{image.alt}}" padding="12px 16px" css-class="eds-layout-item-3-{{@index}}" />
          {{else}}
            {{#eq render.mode "preview"}}
            <mj-text color="{{tokens.color.text_muted}}" font-size="14px" padding="24px 16px" align="center" css-class="eds-layout-item-3-{{@index}}">Choose an image</mj-text>
            {{/eq}}
          {{/if}}
        {{/eq}}
        {{#eq kind "button"}}
        <mj-button href="{{url}}" font-family="{{tokens.font.body.stack}}" font-size="{{tokens.button.font_size}}px" background-color="{{tokens.color.button_bg}}" color="{{tokens.color.button_text}}" border-radius="{{tokens.button.radius}}px" align="left" padding="12px 16px" inner-padding="12px 24px" css-class="eds-layout-item-3-{{@index}}">{{label}}</mj-button>
        {{/eq}}
        {{#eq kind "divider"}}
        <mj-divider border-color="{{tokens.color.border}}" border-width="1px" padding="12px 16px" css-class="eds-layout-item-3-{{@index}}" />
        {{/eq}}
        {{#eq kind "spacer"}}
        <mj-spacer height="{{height}}px" css-class="eds-layout-item-3-{{@index}}" />
        {{/eq}}
      {{else}}
        {{#eq render.mode "preview"}}
        <mj-text color="{{tokens.color.text_muted}}" font-size="14px" padding="24px 16px" align="center" css-class="eds-layout-empty-3">Drop content here</mj-text>
        {{/eq}}
      {{/each}}
    </mj-column>
    <mj-column width="20%" padding="0" css-class="eds-layout-column-4">
      {{#each column_4}}
        {{#eq kind "text"}}
        <mj-text font-family="{{tokens.font.body.stack}}" font-size="{{tokens.type.body.size}}px" line-height="{{tokens.type.body.line_height}}px" color="{{tokens.color.text}}" padding="12px 16px" css-class="eds-layout-item-4-{{@index}}">{{text}}</mj-text>
        {{/eq}}
        {{#eq kind "image"}}
          {{#if image.src}}
          <mj-image src="{{image.src}}" alt="{{image.alt}}" padding="12px 16px" css-class="eds-layout-item-4-{{@index}}" />
          {{else}}
            {{#eq render.mode "preview"}}
            <mj-text color="{{tokens.color.text_muted}}" font-size="14px" padding="24px 16px" align="center" css-class="eds-layout-item-4-{{@index}}">Choose an image</mj-text>
            {{/eq}}
          {{/if}}
        {{/eq}}
        {{#eq kind "button"}}
        <mj-button href="{{url}}" font-family="{{tokens.font.body.stack}}" font-size="{{tokens.button.font_size}}px" background-color="{{tokens.color.button_bg}}" color="{{tokens.color.button_text}}" border-radius="{{tokens.button.radius}}px" align="left" padding="12px 16px" inner-padding="12px 24px" css-class="eds-layout-item-4-{{@index}}">{{label}}</mj-button>
        {{/eq}}
        {{#eq kind "divider"}}
        <mj-divider border-color="{{tokens.color.border}}" border-width="1px" padding="12px 16px" css-class="eds-layout-item-4-{{@index}}" />
        {{/eq}}
        {{#eq kind "spacer"}}
        <mj-spacer height="{{height}}px" css-class="eds-layout-item-4-{{@index}}" />
        {{/eq}}
      {{else}}
        {{#eq render.mode "preview"}}
        <mj-text color="{{tokens.color.text_muted}}" font-size="14px" padding="24px 16px" align="center" css-class="eds-layout-empty-4">Drop content here</mj-text>
        {{/eq}}
      {{/each}}
    </mj-column>
    <mj-column width="20%" padding="0" css-class="eds-layout-column-5">
      {{#each column_5}}
        {{#eq kind "text"}}
        <mj-text font-family="{{tokens.font.body.stack}}" font-size="{{tokens.type.body.size}}px" line-height="{{tokens.type.body.line_height}}px" color="{{tokens.color.text}}" padding="12px 16px" css-class="eds-layout-item-5-{{@index}}">{{text}}</mj-text>
        {{/eq}}
        {{#eq kind "image"}}
          {{#if image.src}}
          <mj-image src="{{image.src}}" alt="{{image.alt}}" padding="12px 16px" css-class="eds-layout-item-5-{{@index}}" />
          {{else}}
            {{#eq render.mode "preview"}}
            <mj-text color="{{tokens.color.text_muted}}" font-size="14px" padding="24px 16px" align="center" css-class="eds-layout-item-5-{{@index}}">Choose an image</mj-text>
            {{/eq}}
          {{/if}}
        {{/eq}}
        {{#eq kind "button"}}
        <mj-button href="{{url}}" font-family="{{tokens.font.body.stack}}" font-size="{{tokens.button.font_size}}px" background-color="{{tokens.color.button_bg}}" color="{{tokens.color.button_text}}" border-radius="{{tokens.button.radius}}px" align="left" padding="12px 16px" inner-padding="12px 24px" css-class="eds-layout-item-5-{{@index}}">{{label}}</mj-button>
        {{/eq}}
        {{#eq kind "divider"}}
        <mj-divider border-color="{{tokens.color.border}}" border-width="1px" padding="12px 16px" css-class="eds-layout-item-5-{{@index}}" />
        {{/eq}}
        {{#eq kind "spacer"}}
        <mj-spacer height="{{height}}px" css-class="eds-layout-item-5-{{@index}}" />
        {{/eq}}
      {{else}}
        {{#eq render.mode "preview"}}
        <mj-text color="{{tokens.color.text_muted}}" font-size="14px" padding="24px 16px" align="center" css-class="eds-layout-empty-5">Drop content here</mj-text>
        {{/eq}}
      {{/each}}
    </mj-column>
  </mj-section>
</mj-wrapper>
`,
    fields: [
      {
        key: "column_1",
        type: "list",
        label: "Column 1",
        min_items: 0,
        max_items: 12,
        item_fields: [
          {
            key: "id",
            type: "text",
            label: "Content ID",
            required: !0,
            max_length: 100,
            default: ""
          },
          {
            key: "kind",
            type: "select",
            label: "Content type",
            required: !0,
            options: [
              "text",
              "image",
              "button",
              "divider",
              "spacer"
            ],
            default: "text"
          },
          {
            key: "text",
            type: "text",
            label: "Text",
            max_length: 2e3,
            default: ""
          },
          {
            key: "image",
            type: "image",
            label: "Image",
            default: {
              src: "",
              alt: "",
              decorative: !1
            }
          },
          {
            key: "label",
            type: "text",
            label: "Button text",
            max_length: 80,
            default: ""
          },
          {
            key: "url",
            type: "link",
            label: "Button link",
            required_if: "label",
            default: ""
          },
          {
            key: "height",
            type: "number",
            label: "Spacer height (px)",
            min: 0,
            max: 200,
            default: 24
          }
        ],
        default: [
          {
            kind: "text",
            text: "Add your text to column 1",
            id: "column_1_item_1"
          }
        ]
      },
      {
        key: "column_2",
        type: "list",
        label: "Column 2",
        min_items: 0,
        max_items: 12,
        item_fields: [
          {
            key: "id",
            type: "text",
            label: "Content ID",
            required: !0,
            max_length: 100,
            default: ""
          },
          {
            key: "kind",
            type: "select",
            label: "Content type",
            required: !0,
            options: [
              "text",
              "image",
              "button",
              "divider",
              "spacer"
            ],
            default: "text"
          },
          {
            key: "text",
            type: "text",
            label: "Text",
            max_length: 2e3,
            default: ""
          },
          {
            key: "image",
            type: "image",
            label: "Image",
            default: {
              src: "",
              alt: "",
              decorative: !1
            }
          },
          {
            key: "label",
            type: "text",
            label: "Button text",
            max_length: 80,
            default: ""
          },
          {
            key: "url",
            type: "link",
            label: "Button link",
            required_if: "label",
            default: ""
          },
          {
            key: "height",
            type: "number",
            label: "Spacer height (px)",
            min: 0,
            max: 200,
            default: 24
          }
        ],
        default: [
          {
            kind: "text",
            text: "Add your text to column 2",
            id: "column_2_item_1"
          }
        ]
      },
      {
        key: "column_3",
        type: "list",
        label: "Column 3",
        min_items: 0,
        max_items: 12,
        item_fields: [
          {
            key: "id",
            type: "text",
            label: "Content ID",
            required: !0,
            max_length: 100,
            default: ""
          },
          {
            key: "kind",
            type: "select",
            label: "Content type",
            required: !0,
            options: [
              "text",
              "image",
              "button",
              "divider",
              "spacer"
            ],
            default: "text"
          },
          {
            key: "text",
            type: "text",
            label: "Text",
            max_length: 2e3,
            default: ""
          },
          {
            key: "image",
            type: "image",
            label: "Image",
            default: {
              src: "",
              alt: "",
              decorative: !1
            }
          },
          {
            key: "label",
            type: "text",
            label: "Button text",
            max_length: 80,
            default: ""
          },
          {
            key: "url",
            type: "link",
            label: "Button link",
            required_if: "label",
            default: ""
          },
          {
            key: "height",
            type: "number",
            label: "Spacer height (px)",
            min: 0,
            max: 200,
            default: 24
          }
        ],
        default: [
          {
            kind: "text",
            text: "Add your text to column 3",
            id: "column_3_item_1"
          }
        ]
      },
      {
        key: "column_4",
        type: "list",
        label: "Column 4",
        min_items: 0,
        max_items: 12,
        item_fields: [
          {
            key: "id",
            type: "text",
            label: "Content ID",
            required: !0,
            max_length: 100,
            default: ""
          },
          {
            key: "kind",
            type: "select",
            label: "Content type",
            required: !0,
            options: [
              "text",
              "image",
              "button",
              "divider",
              "spacer"
            ],
            default: "text"
          },
          {
            key: "text",
            type: "text",
            label: "Text",
            max_length: 2e3,
            default: ""
          },
          {
            key: "image",
            type: "image",
            label: "Image",
            default: {
              src: "",
              alt: "",
              decorative: !1
            }
          },
          {
            key: "label",
            type: "text",
            label: "Button text",
            max_length: 80,
            default: ""
          },
          {
            key: "url",
            type: "link",
            label: "Button link",
            required_if: "label",
            default: ""
          },
          {
            key: "height",
            type: "number",
            label: "Spacer height (px)",
            min: 0,
            max: 200,
            default: 24
          }
        ],
        default: [
          {
            kind: "text",
            text: "Add your text to column 4",
            id: "column_4_item_1"
          }
        ]
      },
      {
        key: "column_5",
        type: "list",
        label: "Column 5",
        min_items: 0,
        max_items: 12,
        item_fields: [
          {
            key: "id",
            type: "text",
            label: "Content ID",
            required: !0,
            max_length: 100,
            default: ""
          },
          {
            key: "kind",
            type: "select",
            label: "Content type",
            required: !0,
            options: [
              "text",
              "image",
              "button",
              "divider",
              "spacer"
            ],
            default: "text"
          },
          {
            key: "text",
            type: "text",
            label: "Text",
            max_length: 2e3,
            default: ""
          },
          {
            key: "image",
            type: "image",
            label: "Image",
            default: {
              src: "",
              alt: "",
              decorative: !1
            }
          },
          {
            key: "label",
            type: "text",
            label: "Button text",
            max_length: 80,
            default: ""
          },
          {
            key: "url",
            type: "link",
            label: "Button link",
            required_if: "label",
            default: ""
          },
          {
            key: "height",
            type: "number",
            label: "Spacer height (px)",
            min: 0,
            max: 200,
            default: 24
          }
        ],
        default: [
          {
            kind: "text",
            text: "Add your text to column 5",
            id: "column_5_item_1"
          }
        ]
      }
    ]
  },
  {
    key: "ueds_layout_6",
    template: `<mj-wrapper padding="0" background-color="{{tokens.color.surface}}">
  <mj-section padding="0">
    <mj-column width="16.6667%" padding="0" css-class="eds-layout-column-1">
      {{#each column_1}}
        {{#eq kind "text"}}
        <mj-text font-family="{{tokens.font.body.stack}}" font-size="{{tokens.type.body.size}}px" line-height="{{tokens.type.body.line_height}}px" color="{{tokens.color.text}}" padding="12px 16px" css-class="eds-layout-item-1-{{@index}}">{{text}}</mj-text>
        {{/eq}}
        {{#eq kind "image"}}
          {{#if image.src}}
          <mj-image src="{{image.src}}" alt="{{image.alt}}" padding="12px 16px" css-class="eds-layout-item-1-{{@index}}" />
          {{else}}
            {{#eq render.mode "preview"}}
            <mj-text color="{{tokens.color.text_muted}}" font-size="14px" padding="24px 16px" align="center" css-class="eds-layout-item-1-{{@index}}">Choose an image</mj-text>
            {{/eq}}
          {{/if}}
        {{/eq}}
        {{#eq kind "button"}}
        <mj-button href="{{url}}" font-family="{{tokens.font.body.stack}}" font-size="{{tokens.button.font_size}}px" background-color="{{tokens.color.button_bg}}" color="{{tokens.color.button_text}}" border-radius="{{tokens.button.radius}}px" align="left" padding="12px 16px" inner-padding="12px 24px" css-class="eds-layout-item-1-{{@index}}">{{label}}</mj-button>
        {{/eq}}
        {{#eq kind "divider"}}
        <mj-divider border-color="{{tokens.color.border}}" border-width="1px" padding="12px 16px" css-class="eds-layout-item-1-{{@index}}" />
        {{/eq}}
        {{#eq kind "spacer"}}
        <mj-spacer height="{{height}}px" css-class="eds-layout-item-1-{{@index}}" />
        {{/eq}}
      {{else}}
        {{#eq render.mode "preview"}}
        <mj-text color="{{tokens.color.text_muted}}" font-size="14px" padding="24px 16px" align="center" css-class="eds-layout-empty-1">Drop content here</mj-text>
        {{/eq}}
      {{/each}}
    </mj-column>
    <mj-column width="16.6667%" padding="0" css-class="eds-layout-column-2">
      {{#each column_2}}
        {{#eq kind "text"}}
        <mj-text font-family="{{tokens.font.body.stack}}" font-size="{{tokens.type.body.size}}px" line-height="{{tokens.type.body.line_height}}px" color="{{tokens.color.text}}" padding="12px 16px" css-class="eds-layout-item-2-{{@index}}">{{text}}</mj-text>
        {{/eq}}
        {{#eq kind "image"}}
          {{#if image.src}}
          <mj-image src="{{image.src}}" alt="{{image.alt}}" padding="12px 16px" css-class="eds-layout-item-2-{{@index}}" />
          {{else}}
            {{#eq render.mode "preview"}}
            <mj-text color="{{tokens.color.text_muted}}" font-size="14px" padding="24px 16px" align="center" css-class="eds-layout-item-2-{{@index}}">Choose an image</mj-text>
            {{/eq}}
          {{/if}}
        {{/eq}}
        {{#eq kind "button"}}
        <mj-button href="{{url}}" font-family="{{tokens.font.body.stack}}" font-size="{{tokens.button.font_size}}px" background-color="{{tokens.color.button_bg}}" color="{{tokens.color.button_text}}" border-radius="{{tokens.button.radius}}px" align="left" padding="12px 16px" inner-padding="12px 24px" css-class="eds-layout-item-2-{{@index}}">{{label}}</mj-button>
        {{/eq}}
        {{#eq kind "divider"}}
        <mj-divider border-color="{{tokens.color.border}}" border-width="1px" padding="12px 16px" css-class="eds-layout-item-2-{{@index}}" />
        {{/eq}}
        {{#eq kind "spacer"}}
        <mj-spacer height="{{height}}px" css-class="eds-layout-item-2-{{@index}}" />
        {{/eq}}
      {{else}}
        {{#eq render.mode "preview"}}
        <mj-text color="{{tokens.color.text_muted}}" font-size="14px" padding="24px 16px" align="center" css-class="eds-layout-empty-2">Drop content here</mj-text>
        {{/eq}}
      {{/each}}
    </mj-column>
    <mj-column width="16.6667%" padding="0" css-class="eds-layout-column-3">
      {{#each column_3}}
        {{#eq kind "text"}}
        <mj-text font-family="{{tokens.font.body.stack}}" font-size="{{tokens.type.body.size}}px" line-height="{{tokens.type.body.line_height}}px" color="{{tokens.color.text}}" padding="12px 16px" css-class="eds-layout-item-3-{{@index}}">{{text}}</mj-text>
        {{/eq}}
        {{#eq kind "image"}}
          {{#if image.src}}
          <mj-image src="{{image.src}}" alt="{{image.alt}}" padding="12px 16px" css-class="eds-layout-item-3-{{@index}}" />
          {{else}}
            {{#eq render.mode "preview"}}
            <mj-text color="{{tokens.color.text_muted}}" font-size="14px" padding="24px 16px" align="center" css-class="eds-layout-item-3-{{@index}}">Choose an image</mj-text>
            {{/eq}}
          {{/if}}
        {{/eq}}
        {{#eq kind "button"}}
        <mj-button href="{{url}}" font-family="{{tokens.font.body.stack}}" font-size="{{tokens.button.font_size}}px" background-color="{{tokens.color.button_bg}}" color="{{tokens.color.button_text}}" border-radius="{{tokens.button.radius}}px" align="left" padding="12px 16px" inner-padding="12px 24px" css-class="eds-layout-item-3-{{@index}}">{{label}}</mj-button>
        {{/eq}}
        {{#eq kind "divider"}}
        <mj-divider border-color="{{tokens.color.border}}" border-width="1px" padding="12px 16px" css-class="eds-layout-item-3-{{@index}}" />
        {{/eq}}
        {{#eq kind "spacer"}}
        <mj-spacer height="{{height}}px" css-class="eds-layout-item-3-{{@index}}" />
        {{/eq}}
      {{else}}
        {{#eq render.mode "preview"}}
        <mj-text color="{{tokens.color.text_muted}}" font-size="14px" padding="24px 16px" align="center" css-class="eds-layout-empty-3">Drop content here</mj-text>
        {{/eq}}
      {{/each}}
    </mj-column>
    <mj-column width="16.6667%" padding="0" css-class="eds-layout-column-4">
      {{#each column_4}}
        {{#eq kind "text"}}
        <mj-text font-family="{{tokens.font.body.stack}}" font-size="{{tokens.type.body.size}}px" line-height="{{tokens.type.body.line_height}}px" color="{{tokens.color.text}}" padding="12px 16px" css-class="eds-layout-item-4-{{@index}}">{{text}}</mj-text>
        {{/eq}}
        {{#eq kind "image"}}
          {{#if image.src}}
          <mj-image src="{{image.src}}" alt="{{image.alt}}" padding="12px 16px" css-class="eds-layout-item-4-{{@index}}" />
          {{else}}
            {{#eq render.mode "preview"}}
            <mj-text color="{{tokens.color.text_muted}}" font-size="14px" padding="24px 16px" align="center" css-class="eds-layout-item-4-{{@index}}">Choose an image</mj-text>
            {{/eq}}
          {{/if}}
        {{/eq}}
        {{#eq kind "button"}}
        <mj-button href="{{url}}" font-family="{{tokens.font.body.stack}}" font-size="{{tokens.button.font_size}}px" background-color="{{tokens.color.button_bg}}" color="{{tokens.color.button_text}}" border-radius="{{tokens.button.radius}}px" align="left" padding="12px 16px" inner-padding="12px 24px" css-class="eds-layout-item-4-{{@index}}">{{label}}</mj-button>
        {{/eq}}
        {{#eq kind "divider"}}
        <mj-divider border-color="{{tokens.color.border}}" border-width="1px" padding="12px 16px" css-class="eds-layout-item-4-{{@index}}" />
        {{/eq}}
        {{#eq kind "spacer"}}
        <mj-spacer height="{{height}}px" css-class="eds-layout-item-4-{{@index}}" />
        {{/eq}}
      {{else}}
        {{#eq render.mode "preview"}}
        <mj-text color="{{tokens.color.text_muted}}" font-size="14px" padding="24px 16px" align="center" css-class="eds-layout-empty-4">Drop content here</mj-text>
        {{/eq}}
      {{/each}}
    </mj-column>
    <mj-column width="16.6667%" padding="0" css-class="eds-layout-column-5">
      {{#each column_5}}
        {{#eq kind "text"}}
        <mj-text font-family="{{tokens.font.body.stack}}" font-size="{{tokens.type.body.size}}px" line-height="{{tokens.type.body.line_height}}px" color="{{tokens.color.text}}" padding="12px 16px" css-class="eds-layout-item-5-{{@index}}">{{text}}</mj-text>
        {{/eq}}
        {{#eq kind "image"}}
          {{#if image.src}}
          <mj-image src="{{image.src}}" alt="{{image.alt}}" padding="12px 16px" css-class="eds-layout-item-5-{{@index}}" />
          {{else}}
            {{#eq render.mode "preview"}}
            <mj-text color="{{tokens.color.text_muted}}" font-size="14px" padding="24px 16px" align="center" css-class="eds-layout-item-5-{{@index}}">Choose an image</mj-text>
            {{/eq}}
          {{/if}}
        {{/eq}}
        {{#eq kind "button"}}
        <mj-button href="{{url}}" font-family="{{tokens.font.body.stack}}" font-size="{{tokens.button.font_size}}px" background-color="{{tokens.color.button_bg}}" color="{{tokens.color.button_text}}" border-radius="{{tokens.button.radius}}px" align="left" padding="12px 16px" inner-padding="12px 24px" css-class="eds-layout-item-5-{{@index}}">{{label}}</mj-button>
        {{/eq}}
        {{#eq kind "divider"}}
        <mj-divider border-color="{{tokens.color.border}}" border-width="1px" padding="12px 16px" css-class="eds-layout-item-5-{{@index}}" />
        {{/eq}}
        {{#eq kind "spacer"}}
        <mj-spacer height="{{height}}px" css-class="eds-layout-item-5-{{@index}}" />
        {{/eq}}
      {{else}}
        {{#eq render.mode "preview"}}
        <mj-text color="{{tokens.color.text_muted}}" font-size="14px" padding="24px 16px" align="center" css-class="eds-layout-empty-5">Drop content here</mj-text>
        {{/eq}}
      {{/each}}
    </mj-column>
    <mj-column width="16.6667%" padding="0" css-class="eds-layout-column-6">
      {{#each column_6}}
        {{#eq kind "text"}}
        <mj-text font-family="{{tokens.font.body.stack}}" font-size="{{tokens.type.body.size}}px" line-height="{{tokens.type.body.line_height}}px" color="{{tokens.color.text}}" padding="12px 16px" css-class="eds-layout-item-6-{{@index}}">{{text}}</mj-text>
        {{/eq}}
        {{#eq kind "image"}}
          {{#if image.src}}
          <mj-image src="{{image.src}}" alt="{{image.alt}}" padding="12px 16px" css-class="eds-layout-item-6-{{@index}}" />
          {{else}}
            {{#eq render.mode "preview"}}
            <mj-text color="{{tokens.color.text_muted}}" font-size="14px" padding="24px 16px" align="center" css-class="eds-layout-item-6-{{@index}}">Choose an image</mj-text>
            {{/eq}}
          {{/if}}
        {{/eq}}
        {{#eq kind "button"}}
        <mj-button href="{{url}}" font-family="{{tokens.font.body.stack}}" font-size="{{tokens.button.font_size}}px" background-color="{{tokens.color.button_bg}}" color="{{tokens.color.button_text}}" border-radius="{{tokens.button.radius}}px" align="left" padding="12px 16px" inner-padding="12px 24px" css-class="eds-layout-item-6-{{@index}}">{{label}}</mj-button>
        {{/eq}}
        {{#eq kind "divider"}}
        <mj-divider border-color="{{tokens.color.border}}" border-width="1px" padding="12px 16px" css-class="eds-layout-item-6-{{@index}}" />
        {{/eq}}
        {{#eq kind "spacer"}}
        <mj-spacer height="{{height}}px" css-class="eds-layout-item-6-{{@index}}" />
        {{/eq}}
      {{else}}
        {{#eq render.mode "preview"}}
        <mj-text color="{{tokens.color.text_muted}}" font-size="14px" padding="24px 16px" align="center" css-class="eds-layout-empty-6">Drop content here</mj-text>
        {{/eq}}
      {{/each}}
    </mj-column>
  </mj-section>
</mj-wrapper>
`,
    fields: [
      {
        key: "column_1",
        type: "list",
        label: "Column 1",
        min_items: 0,
        max_items: 12,
        item_fields: [
          {
            key: "id",
            type: "text",
            label: "Content ID",
            required: !0,
            max_length: 100,
            default: ""
          },
          {
            key: "kind",
            type: "select",
            label: "Content type",
            required: !0,
            options: [
              "text",
              "image",
              "button",
              "divider",
              "spacer"
            ],
            default: "text"
          },
          {
            key: "text",
            type: "text",
            label: "Text",
            max_length: 2e3,
            default: ""
          },
          {
            key: "image",
            type: "image",
            label: "Image",
            default: {
              src: "",
              alt: "",
              decorative: !1
            }
          },
          {
            key: "label",
            type: "text",
            label: "Button text",
            max_length: 80,
            default: ""
          },
          {
            key: "url",
            type: "link",
            label: "Button link",
            required_if: "label",
            default: ""
          },
          {
            key: "height",
            type: "number",
            label: "Spacer height (px)",
            min: 0,
            max: 200,
            default: 24
          }
        ],
        default: [
          {
            kind: "text",
            text: "Add your text to column 1",
            id: "column_1_item_1"
          }
        ]
      },
      {
        key: "column_2",
        type: "list",
        label: "Column 2",
        min_items: 0,
        max_items: 12,
        item_fields: [
          {
            key: "id",
            type: "text",
            label: "Content ID",
            required: !0,
            max_length: 100,
            default: ""
          },
          {
            key: "kind",
            type: "select",
            label: "Content type",
            required: !0,
            options: [
              "text",
              "image",
              "button",
              "divider",
              "spacer"
            ],
            default: "text"
          },
          {
            key: "text",
            type: "text",
            label: "Text",
            max_length: 2e3,
            default: ""
          },
          {
            key: "image",
            type: "image",
            label: "Image",
            default: {
              src: "",
              alt: "",
              decorative: !1
            }
          },
          {
            key: "label",
            type: "text",
            label: "Button text",
            max_length: 80,
            default: ""
          },
          {
            key: "url",
            type: "link",
            label: "Button link",
            required_if: "label",
            default: ""
          },
          {
            key: "height",
            type: "number",
            label: "Spacer height (px)",
            min: 0,
            max: 200,
            default: 24
          }
        ],
        default: [
          {
            kind: "text",
            text: "Add your text to column 2",
            id: "column_2_item_1"
          }
        ]
      },
      {
        key: "column_3",
        type: "list",
        label: "Column 3",
        min_items: 0,
        max_items: 12,
        item_fields: [
          {
            key: "id",
            type: "text",
            label: "Content ID",
            required: !0,
            max_length: 100,
            default: ""
          },
          {
            key: "kind",
            type: "select",
            label: "Content type",
            required: !0,
            options: [
              "text",
              "image",
              "button",
              "divider",
              "spacer"
            ],
            default: "text"
          },
          {
            key: "text",
            type: "text",
            label: "Text",
            max_length: 2e3,
            default: ""
          },
          {
            key: "image",
            type: "image",
            label: "Image",
            default: {
              src: "",
              alt: "",
              decorative: !1
            }
          },
          {
            key: "label",
            type: "text",
            label: "Button text",
            max_length: 80,
            default: ""
          },
          {
            key: "url",
            type: "link",
            label: "Button link",
            required_if: "label",
            default: ""
          },
          {
            key: "height",
            type: "number",
            label: "Spacer height (px)",
            min: 0,
            max: 200,
            default: 24
          }
        ],
        default: [
          {
            kind: "text",
            text: "Add your text to column 3",
            id: "column_3_item_1"
          }
        ]
      },
      {
        key: "column_4",
        type: "list",
        label: "Column 4",
        min_items: 0,
        max_items: 12,
        item_fields: [
          {
            key: "id",
            type: "text",
            label: "Content ID",
            required: !0,
            max_length: 100,
            default: ""
          },
          {
            key: "kind",
            type: "select",
            label: "Content type",
            required: !0,
            options: [
              "text",
              "image",
              "button",
              "divider",
              "spacer"
            ],
            default: "text"
          },
          {
            key: "text",
            type: "text",
            label: "Text",
            max_length: 2e3,
            default: ""
          },
          {
            key: "image",
            type: "image",
            label: "Image",
            default: {
              src: "",
              alt: "",
              decorative: !1
            }
          },
          {
            key: "label",
            type: "text",
            label: "Button text",
            max_length: 80,
            default: ""
          },
          {
            key: "url",
            type: "link",
            label: "Button link",
            required_if: "label",
            default: ""
          },
          {
            key: "height",
            type: "number",
            label: "Spacer height (px)",
            min: 0,
            max: 200,
            default: 24
          }
        ],
        default: [
          {
            kind: "text",
            text: "Add your text to column 4",
            id: "column_4_item_1"
          }
        ]
      },
      {
        key: "column_5",
        type: "list",
        label: "Column 5",
        min_items: 0,
        max_items: 12,
        item_fields: [
          {
            key: "id",
            type: "text",
            label: "Content ID",
            required: !0,
            max_length: 100,
            default: ""
          },
          {
            key: "kind",
            type: "select",
            label: "Content type",
            required: !0,
            options: [
              "text",
              "image",
              "button",
              "divider",
              "spacer"
            ],
            default: "text"
          },
          {
            key: "text",
            type: "text",
            label: "Text",
            max_length: 2e3,
            default: ""
          },
          {
            key: "image",
            type: "image",
            label: "Image",
            default: {
              src: "",
              alt: "",
              decorative: !1
            }
          },
          {
            key: "label",
            type: "text",
            label: "Button text",
            max_length: 80,
            default: ""
          },
          {
            key: "url",
            type: "link",
            label: "Button link",
            required_if: "label",
            default: ""
          },
          {
            key: "height",
            type: "number",
            label: "Spacer height (px)",
            min: 0,
            max: 200,
            default: 24
          }
        ],
        default: [
          {
            kind: "text",
            text: "Add your text to column 5",
            id: "column_5_item_1"
          }
        ]
      },
      {
        key: "column_6",
        type: "list",
        label: "Column 6",
        min_items: 0,
        max_items: 12,
        item_fields: [
          {
            key: "id",
            type: "text",
            label: "Content ID",
            required: !0,
            max_length: 100,
            default: ""
          },
          {
            key: "kind",
            type: "select",
            label: "Content type",
            required: !0,
            options: [
              "text",
              "image",
              "button",
              "divider",
              "spacer"
            ],
            default: "text"
          },
          {
            key: "text",
            type: "text",
            label: "Text",
            max_length: 2e3,
            default: ""
          },
          {
            key: "image",
            type: "image",
            label: "Image",
            default: {
              src: "",
              alt: "",
              decorative: !1
            }
          },
          {
            key: "label",
            type: "text",
            label: "Button text",
            max_length: 80,
            default: ""
          },
          {
            key: "url",
            type: "link",
            label: "Button link",
            required_if: "label",
            default: ""
          },
          {
            key: "height",
            type: "number",
            label: "Spacer height (px)",
            min: 0,
            max: 200,
            default: 24
          }
        ],
        default: [
          {
            kind: "text",
            text: "Add your text to column 6",
            id: "column_6_item_1"
          }
        ]
      }
    ]
  }
], c = "starting_content", y = /* @__PURE__ */ new Set(["text", "image", "button", "divider", "spacer", "product_feed"]), g = /* @__PURE__ */ new Set(["id", "kind", "text", "image", "label", "url", "height", "text_style"]), s = (e) => e !== null && typeof e == "object" && !Array.isArray(e), r = (e, t) => {
  if (Array.isArray(e)) return Array.isArray(t) && e.length === t.length && e.every((l, o) => r(l, t[o]));
  if (!s(e) || !s(t)) return e === t;
  const n = Object.keys(e);
  return n.length === Object.keys(t).length && n.every((l) => Object.hasOwn(t, l) && r(e[l], t[l]));
}, m = ({ default: e, [c]: t, ...n }) => n;
function k(e, t) {
  return Array.isArray(e) && Array.isArray(t) && e.length === t.length && e.every((n, l) => s(n) && s(t[l]) && r(m(n), m(t[l])));
}
function b(e) {
  const t = /* @__PURE__ */ new Set();
  for (const n of e) {
    const l = n?.default;
    if (!Array.isArray(l) || l.length > (n.max_items ?? 1 / 0)) return !1;
    for (const o of l) {
      if (!s(o) || !y.has(o.kind) || typeof o.id != "string" || !o.id.trim() || o.id !== o.id.trim() || o.id.length > 100 || t.has(o.id) || Object.keys(o).some((i) => !g.has(i) && !(o.kind === "product_feed" && i === "content")) || o.kind === "product_feed" && (!s(o.content) || x("product_feed", o.content).errors.length)) return !1;
      t.add(o.id);
    }
  }
  return !0;
}
const f = (e, t) => k(e, t) && b(e), h = (e) => Array.isArray(e) && e.length > 0 && e.every((t) => t?.[c] === !0), _ = new Map(u.map(({ key: e, template: t, fields: n }) => [e, { template: t, fields: n }]));
function q(e) {
  const t = _.get(e?.key);
  return !t || e.missingVersion || e.template !== t.template ? !1 : p(e.fields, t.fields) ? !0 : h(e.fields) && f(e.fields, t.fields);
}
function v(e) {
  return { ...e, localLayoutSupported: q(e) };
}
export {
  v as e,
  q as s
};
