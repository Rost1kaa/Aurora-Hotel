type FormspreeErrorPayload = {
  errors?: Array<{ message?: string }>;
  error?: string;
};

type FormspreePayload = {
  name: string;
  email: string;
  subject?: string;
  message: string;
};

type FormspreeFailure = {
  ok: false;
  status: number;
  detail: string;
};

type FormspreeSuccess = {
  ok: true;
};

export type FormspreeResult = FormspreeFailure | FormspreeSuccess;

async function parseFailure(response: Response): Promise<FormspreeFailure> {
  let detail = "Formspree rejected the request.";

  try {
    const data = (await response.json()) as FormspreeErrorPayload;
    detail =
      data.errors?.[0]?.message ??
      data.error ??
      `Formspree responded with status ${response.status}.`;
  } catch {
    const text = (await response.text()).slice(0, 200).trim();

    if (text) {
      detail = text;
    }
  }

  return {
    ok: false,
    status: response.status,
    detail,
  };
}

async function sendOnce(formId: string, payload: FormspreePayload): Promise<FormspreeResult> {
  try {
    const response = await fetch(`https://formspree.io/f/${formId}`, {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        name: payload.name,
        email: payload.email,
        subject: payload.subject ?? "",
        _subject: payload.subject ?? "",
        message: payload.message,
      }),
      cache: "no-store",
    });

    if (!response.ok) {
      return parseFailure(response);
    }

    return { ok: true };
  } catch {
    return {
      ok: false,
      status: 502,
      detail: "Network error while forwarding to Formspree.",
    };
  }
}

export async function sendFormspreeMessage(
  payload: FormspreePayload,
  options?: { attempts?: number },
): Promise<FormspreeResult> {
  const formId = process.env.FORMSPREE_FORM_ID?.trim();

  if (!formId) {
    return {
      ok: false,
      status: 500,
      detail: "FORMSPREE_FORM_ID is not configured.",
    };
  }

  const attempts = Math.max(1, Math.min(options?.attempts ?? 1, 3));
  let lastFailure: FormspreeFailure | null = null;

  for (let index = 0; index < attempts; index += 1) {
    const result = await sendOnce(formId, payload);

    if (result.ok) {
      return result;
    }

    lastFailure = result;

    if (result.status < 500 || index === attempts - 1) {
      return result;
    }
  }

  return (
    lastFailure ?? {
      ok: false,
      status: 502,
      detail: "Formspree request failed.",
    }
  );
}
