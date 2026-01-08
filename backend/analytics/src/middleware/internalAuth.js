
const internalAuth = (req, res, next) => {
    // If running in development without key, or if explicit bypass is allowed (optional)
    if (!process.env.INTERNAL_API_KEY) {
        console.warn('[Security] No INTERNAL_API_KEY set, allowing request (unsafe)');
        return next();
    }

    const clientSecret = req.headers['x-internal-secret'];
    
    if (clientSecret !== process.env.INTERNAL_API_KEY) {
        console.error(`[Security] Invalid Internal Key: ${clientSecret}`);
        return res.status(403).json({ message: 'Forbidden: Internal Access Only' });
    }
    
    next();
};

module.exports = internalAuth;
