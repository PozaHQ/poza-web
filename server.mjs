import express from "express";
import compression from "compression";
import { Resend } from "resend";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const port = Number(process.env.PORT ?? 80);
const fromAddress = process.env.POZA_EARLY_ACCESS_FROM ?? "hello@poza.co";
const toAddress = process.env.POZA_EARLY_ACCESS_TO ?? "george@poza.co";
const siteUrl = process.env.POZA_SITE_URL ?? "https://poza.co";
const resendApiKey = process.env.POZA_RESEND_API_KEY ?? process.env.RESEND_API_KEY;
const resend = resendApiKey ? new Resend(resendApiKey) : undefined;

app.disable("x-powered-by");
app.use(compression());
app.use(express.json({ limit: "16kb" }));
app.use(express.urlencoded({ extended: false, limit: "16kb" }));

app.get("/health", (_request, response) => {
  response.type("text/plain").send("ok\n");
});

app.post("/api/early-access", async (request, response) => {
  try {
    const submission = parseSubmission(request.body);
    await sendEarlyAccessEmail(submission, request);
    response.status(202).json({ ok: true });
  } catch (error) {
    const message = error instanceof InputError ? error.message : "We could not send your request. Please try again.";
    const status = error instanceof InputError ? 400 : 500;
    if (!(error instanceof InputError)) {
      console.error("early-access-email-failed", error);
    }
    response.status(status).json({ ok: false, message });
  }
});

app.use(
  express.static(path.join(__dirname, "dist"), {
    extensions: ["html"],
    setHeaders(response, filePath) {
      if (filePath.includes(`${path.sep}_astro${path.sep}`)) {
        response.setHeader("Cache-Control", "public, max-age=31536000, immutable");
      } else if (/\.(?:png|jpe?g|gif|svg|ico|webp|avif|woff2?)$/i.test(filePath)) {
        response.setHeader("Cache-Control", "public, max-age=86400");
      } else {
        response.setHeader("Cache-Control", "public, max-age=0, must-revalidate");
      }
    },
  }),
);

app.use(async (request, response, next) => {
  if (request.method !== "GET" || request.path.includes(".")) {
    next();
    return;
  }

  try {
    response.status(404).type("html").send(await readFile(path.join(__dirname, "dist", "404.html"), "utf8"));
  } catch {
    response.status(404).type("text/plain").send("Not found");
  }
});

app.listen(port, () => {
  console.log(`Poza web listening on ${port}`);
});

class InputError extends Error {}

function parseSubmission(body) {
  const email = normalizeEmail(body?.email);
  const name = normalizeText(body?.name, 80);
  const country = normalizeText(body?.country, 80);
  const note = normalizeText(body?.note, 600);
  const website = normalizeText(body?.website, 120);

  if (website) {
    throw new InputError("Request received.");
  }

  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new InputError("Enter a valid email address.");
  }

  return {
    email,
    name: name || "Not provided",
    country: country || "Not provided",
    note: note || "Not provided",
  };
}

function normalizeEmail(value) {
  return typeof value === "string" ? value.trim().toLowerCase().slice(0, 254) : "";
}

function normalizeText(value, maxLength) {
  return typeof value === "string" ? value.trim().replace(/\s+/g, " ").slice(0, maxLength) : "";
}

async function sendEarlyAccessEmail(submission, request) {
  const submittedAt = new Date().toISOString();
  const sourceIp = request.headers["x-forwarded-for"]?.split(",")[0]?.trim() ?? request.socket.remoteAddress ?? "unknown";
  const subject = `Poza early access request from ${submission.email}`;
  const text = [
    "New Poza early access request",
    "",
    `Name: ${submission.name}`,
    `Email: ${submission.email}`,
    `Country/context: ${submission.country}`,
    `Note: ${submission.note}`,
    `Submitted: ${submittedAt}`,
    `Source IP: ${sourceIp}`,
    `Site: ${siteUrl}`,
  ].join("\n");
  const html = `
    <div style="font-family:Inter,Arial,sans-serif;color:#14212b;line-height:1.6">
      <h1 style="margin:0 0 16px;font-size:24px">New Poza early access request</h1>
      <p><strong>Name:</strong> ${escapeHtml(submission.name)}</p>
      <p><strong>Email:</strong> <a href="mailto:${escapeHtml(submission.email)}">${escapeHtml(submission.email)}</a></p>
      <p><strong>Country/context:</strong> ${escapeHtml(submission.country)}</p>
      <p><strong>Note:</strong> ${escapeHtml(submission.note)}</p>
      <hr style="border:none;border-top:1px solid #eceef0;margin:20px 0" />
      <p style="color:#61707a;font-size:13px">Submitted ${escapeHtml(submittedAt)} from ${escapeHtml(sourceIp)} via ${escapeHtml(siteUrl)}.</p>
    </div>
  `;

  if (!resend) {
    throw new Error("POZA_RESEND_API_KEY or RESEND_API_KEY is required.");
  }

  const { error } = await resend.emails.send({
    from: fromAddress,
    to: [toAddress],
    replyTo: submission.email,
    subject,
    text,
    html,
  });

  if (error) {
    throw new Error(`Resend early access email failed: ${error.message}`);
  }
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}
