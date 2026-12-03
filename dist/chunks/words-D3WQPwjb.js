const o = (r) => {
  const e = String(r ?? "").slice(0, 4e4), c = e.lastIndexOf(">") + 1;
  return (e.slice(0, c).replace(/<[^>]+>/g, " ") + e.slice(c)).replace(/&nbsp;|&#160;/gi, " ").replace(/&amp;/gi, "&").replace(/&lt;/gi, "<").replace(/&gt;/gi, ">").replace(/&quot;|&#34;/gi, '"').replace(/&#39;|&rsquo;/gi, "’").replace(/\s+/g, " ").trim();
}, t = /\b(?:code|coupon|promo(?:tion)?|voucher|discount)\b/i;
export {
  t as O,
  o as p
};
