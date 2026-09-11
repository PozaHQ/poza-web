const API_BASE_URL =
  (import.meta.env.PUBLIC_POZA_API_BASE_URL as string | undefined) ??
  "https://dev.poza.co";

const forms = document.querySelectorAll<HTMLFormElement>("[data-waitlist-form]");

for (const form of forms) {
  const input = form.querySelector<HTMLInputElement>("input[type='email']");
  const submit = form.querySelector<HTMLButtonElement>("button[type='submit']");
  const message = form.querySelector<HTMLParagraphElement>(
    "[data-waitlist-message]",
  );

  const setMessage = (text: string, tone: "ok" | "error") => {
    if (!message) return;
    message.textContent = text;
    message.dataset.tone = tone;
  };

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!input || !submit) return;

    const email = input.value.trim();
    if (!email || !input.checkValidity()) {
      setMessage("Enter a valid email address.", "error");
      input.setAttribute("aria-invalid", "true");
      input.focus();
      return;
    }

    input.removeAttribute("aria-invalid");
    submit.disabled = true;
    const idleLabel = submit.textContent;
    submit.textContent = "Joining…";

    try {
      const response = await fetch(`${API_BASE_URL}/v1/waitlist`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ EmailAddress: email }),
      });
      if (!response.ok) {
        const body = (await response.json().catch(() => null)) as
          | { Message?: string }
          | null;
        throw new Error(body?.Message ?? "Request failed");
      }
      form.reset();
      setMessage("You're on the list. We'll be in touch soon.", "ok");
      document.dispatchEvent(new CustomEvent("poza:waitlist-joined", {
        detail: { formId: input.id || "waitlist" },
      }));
    } catch {
      setMessage("Something went wrong. Please try again.", "error");
    } finally {
      submit.disabled = false;
      submit.textContent = idleLabel;
    }
  });
}
