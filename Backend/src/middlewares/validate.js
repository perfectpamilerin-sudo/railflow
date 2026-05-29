import { HttpError } from "../utils/httpError.js";

const options = {
  abortEarly: false,
  allowUnknown: false,
  stripUnknown: true,
};

export const validate = (schema) => (req, _res, next) => {
  const payload = {
    body: req.body,
    params: req.params,
    query: req.query,
  };

  const { error, value } = schema.validate(payload, options);

  if (error) {
    const details = error.details.map((item) => item.message);
    return next(new HttpError(400, details.join(", "), "VALIDATION_ERROR"));
  }

  req.body = value.body || {};
  req.params = value.params || {};
  req.query = value.query || {};
  return next();
};
