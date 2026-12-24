// Self-contained HTML email templates for Brevo sends (lib/emails.ts).
// Table layout + inline styles only — Outlook and other clients don't
// reliably support <style> blocks or modern CSS, so nothing here can lean on
// globals.css or Tailwind.
import type { EmailBody } from "./emails";

const BRAND = {
  primary: "#141414",
  ink: "#141414",
  muted: "#62625e",
  page: "#f5f5f3",
  line: "#e3e3df",
};

function layout(bodyHtml: string): string {
  return `<!doctype html>
<html>
  <body style="margin:0;padding:32px 16px;background:${BRAND.page};font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:480px;background:#ffffff;border:1px solid ${BRAND.line};border-radius:12px;overflow:hidden;">
            <tr>
              <td style="padding:28px 32px 0 32px;">
                <span style="display:inline-block;width:32px;height:32px;border-radius:8px;background:${BRAND.primary};color:#ffffff;font-weight:800;font-size:14px;line-height:32px;text-align:center;">PT</span>
              </td>
            </tr>
            <tr>
              <td style="padding:20px 32px 32px 32px;color:${BRAND.ink};">
                ${bodyHtml}
              </td>
            </tr>
          </table>
          <p style="max-width:480px;margin:16px 0 0 0;font-size:12px;color:${BRAND.muted};">
            Post Train &middot; you&rsquo;re receiving this because someone at Post Train invited you.
          </p>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

export function inviteEmail(link: string): { subject: string; body: EmailBody } {
  const subject = "You're invited to the Post Train beta";
  const text = [
    "You're invited to the Post Train beta.",
    "",
    "Film it once, post it everywhere: Post Train schedules your content to every platform you use, from one place.",
    "",
    `Create your account: ${link}`,
    "",
    "This link is just for you and works once.",
    "",
    "The Post Train team",
  ].join("\n");
  const html = layout(`
    <h1 style="margin:0 0 12px 0;font-size:24px;font-weight:800;">You&rsquo;re in</h1>
    <p style="margin:0 0 24px 0;font-size:15px;line-height:23px;">
      You&rsquo;re invited to the Post Train beta. Film it once, post it everywhere: schedule your
      content to every platform you use, from one place.
    </p>
    <a href="${link}" style="display:inline-block;padding:13px 24px;border-radius:999px;background:${BRAND.primary};color:#ffffff;font-size:15px;font-weight:700;text-decoration:none;">Create your account</a>
    <p style="margin:24px 0 0 0;font-size:13px;line-height:20px;color:${BRAND.muted};">
      This link is just for you and works once.
    </p>
  `);
  return { subject, body: { text, html } };
}
