const pink = "#ed5aa6";
const linkStyle = "color:"+pink+" !important;text-decoration:underline;font-weight:700";
const linkCss = `<style>a:not(.aurora-button),a[x-apple-data-detectors]{color:${pink} !important}</style>`;

function esc(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({
    "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;"
  })[char]);
}

function contactLink(value, kind) {
  let href;
  if (kind === "email" && /^[^\s@?&#,%]+@[^\s@?&#,%]+\.[^\s@?&#,%]+$/.test(value)) href = "mailto:"+value;
  if (kind === "phone") {
    const tel = String(value).replace(/[\s().-]/g,"");
    if (/^\+?\d{4,15}$/.test(tel)) href = "tel:"+tel;
  }
  return href ? `<a href="${esc(href)}" style="${linkStyle}">${esc(value)}</a>` : esc(value);
}

module.exports = {linkStyle, linkCss, contactLink, esc};
