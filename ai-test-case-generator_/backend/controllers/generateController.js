const { generateTestCases } = require('../services/geminiService');
const Joi = require('joi');

const schema = Joi.object({
  requirement: Joi.string().min(10).max(8000).required().messages({
    'string.min': 'Requirement must be at least 10 characters',
    'string.max': 'Requirement must not exceed 8000 characters',
    'any.required': 'Requirement field is required'
  })
});

async function generate(req, res, next) {
  try {
    const { error, value } = schema.validate(req.body);
    if (error) return res.status(400).json({ error: error.details[0].message });

    const { requirement } = value;
    const preview = requirement.replace(/\n/g, ' ').substring(0, 100);
    console.log(`[${new Date().toISOString()}] Generating → "${preview}..."`);

    const result = await generateTestCases(requirement);
    console.log(`[${new Date().toISOString()}] ✅ Generated ${(result.functional?.length || 0) + (result.negative?.length || 0)} test cases`);
    res.json(result);
  } catch (err) {
    next(err);
  }
}

module.exports = { generate };
