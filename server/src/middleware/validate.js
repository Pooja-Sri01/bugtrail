// validate(schema, 'body' | 'query' | 'params') parses the request and replaces it with the cleaned value.
// Zod errors are turned into 400 responses by the central error handler.
const validate = (schema, source = 'body') => (req, res, next) => {
  try {
    const parsed = schema.parse(req[source]);
    if (source === 'query') {
      // req.query is a getter in newer Express versions, so keep the parsed copy separately.
      req.validatedQuery = parsed;
    } else {
      req[source] = parsed;
    }
    next();
  } catch (err) {
    next(err);
  }
};

module.exports = validate;
