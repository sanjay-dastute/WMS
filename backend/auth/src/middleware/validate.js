
const { z } = require('zod');

const validate = (schema) => (req, res, next) => {
  try {
    // Validate request body, query, or params based on schema structure
    // Schema should expect obj like { body: ..., query: ..., params: ... }
    schema.parse({
      body: req.body,
      query: req.query,
      params: req.params,
    });
    next();
  } catch (error) {
    if (error instanceof z.ZodError) {
        return res.status(400).json({ 
            message: 'Validation Error', 
            errors: error.errors.map(e => ({ path: e.path.join('.'), message: e.message })) 
        });
    }
    next(error);
  }
};

module.exports = validate;
