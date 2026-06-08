function errorHandler(err, req, res, next) {
  const timestamp = new Date().toISOString();
  console.error(`[${timestamp}] ERROR: ${err.message}`);

  if (err.message?.includes('quota') || err.message?.includes('rate') || err.message?.includes('429')) {
    return res.status(429).json({ error: 'AI rate limit reached. Please wait 30 seconds and try again.' });
  }
  if (err.message?.includes('API') || err.message?.includes('key') || err.message?.includes('auth')) {
    return res.status(503).json({ error: 'AI service configuration error. Check your GROQ_API_KEY.' });
  }
  if (err.message?.includes('parse') || err.message?.includes('JSON')) {
    return res.status(500).json({ error: 'AI returned an unexpected format. Please try again.' });
  }
  if (err.type === 'entity.too.large') {
    return res.status(413).json({ error: 'Requirement text is too large. Please shorten it.' });
  }

  res.status(500).json({ error: err.message || 'Something went wrong. Please try again.' });
}

module.exports = errorHandler;
