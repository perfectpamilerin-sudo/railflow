export function parseValidationMessage(message) {
  // Try to map Joi-style messages like '"body.email" is required' or '"body.purpose" must be one of [...]'
  const fieldErrors = {};
  if (!message) return { message: '', fieldErrors };

  // split composite messages by comma
  const parts = message.split(/,\s*/);
  for (const part of parts) {
    const m = part.match(/"body\.([a-zA-Z0-9_]+)"/);
    if (m) {
      const field = m[1];
      fieldErrors[field] = part.replace(/"body\.[a-zA-Z0-9_]+"\s*/,'').trim();
    }
  }

  return { message, fieldErrors };
}

export function isApiError(err) {
  return err && err.status && err.code;
}
