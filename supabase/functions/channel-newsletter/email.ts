export const site = "https://flatreality.eu";
export type Article = { title: string; slug: string; excerpt: string; cover: string | null };

export const escape = (text: string) => text.replace(/[&<>"']/g, (char) =>
  ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char] ?? char));

function coverUrl(value: string | null) {
  if (!value) return null;
  try {
    const url = new URL(value, site);
    return url.protocol === "https:" ? url.href : null;
  } catch {
    return null;
  }
}

export function newsletterEmail(locale: string, actionUrl: string, article?: Article, unsubscribe?: string) {
  const es = locale === "es";
  const subject = article?.title ?? (es ? "Confirma tu suscripción a Flat Reality Channel" : "Confirm your Flat Reality Channel subscription");
  const copy = article?.excerpt ?? (es
    ? "Confirma tu correo para recibir los nuevos artículos de Flat Reality Channel. Si no pediste la suscripción, puedes ignorar este mensaje."
    : "Confirm your email to receive new posts from Flat Reality Channel. If you did not request this, you can ignore this message.");
  const action = article ? (es ? "Leer artículo" : "Read the post") : (es ? "Confirmar suscripción" : "Confirm subscription");
  const privacy = es ? "Política de privacidad" : "Privacy Policy";
  const privacyUrl = `${site}${es ? "/es" : ""}/privacy/`;
  const leave = es ? "Cancelar suscripción" : "Unsubscribe";
  const cover = article && coverUrl(article.cover);
  const html = `<!doctype html><html lang="${es ? "es" : "en"}"><body style="margin:0;background:#f4f4f1;color:#111;font-family:Arial,sans-serif">
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#f4f4f1"><tr><td align="center" style="padding:24px 12px">
<table role="presentation" width="600" cellspacing="0" cellpadding="0" style="width:100%;max-width:600px;background:#fff;border:1px solid #e0e0e0">
<tr><td style="padding:22px 28px;background:#090909;color:#fff;font-size:18px;font-weight:bold"><img src="${site}/assets/logos/StudioLogo.png" alt="" width="34" height="34" style="vertical-align:middle;object-fit:contain;margin-right:8px"> Flat Reality Channel</td></tr>
${cover ? `<tr><td><img src="${escape(cover)}" width="598" alt="" style="display:block;width:100%;height:auto"></td></tr>` : ""}
<tr><td style="padding:30px 28px"><h1 style="margin:0 0 16px;color:#111;font-size:32px;line-height:1.13">${escape(subject)}</h1>
<p style="margin:0 0 24px;color:#434343;font-size:17px;line-height:1.55">${escape(copy)}</p>
<a href="${escape(actionUrl)}" style="display:inline-block;border:2px solid #111;background:#fff;color:#111;text-decoration:none;font-size:16px;font-weight:bold;padding:12px 18px;border-radius:5px">${action} &nbsp;↗</a>
</td></tr><tr><td style="padding:20px 28px;background:#090909;color:#eee;font-size:13px;line-height:1.6">
<a href="${privacyUrl}" style="color:#eee">${privacy}</a>${unsubscribe ? ` &nbsp;·&nbsp; <a href="${escape(unsubscribe)}" style="color:#eee">${leave}</a>` : ""}
</td></tr></table></td></tr></table></body></html>`;
  const text = `Flat Reality Channel\n\n${subject}\n\n${copy}\n\n${action}: ${actionUrl}\n\n${privacy}: ${privacyUrl}${unsubscribe ? `\n${leave}: ${unsubscribe}` : ""}`;
  return { subject: subject.replace(/[\r\n]+/g, " "), html, text };
}
