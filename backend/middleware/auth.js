const jwt = require('jsonwebtoken');

module.exports = (req, res, next) => {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    const secret = process.env.JWT_SECRET;

    // Never fall back to a hardcoded secret — misconfiguration should fail loudly, not silently
    if (!secret) {
        console.error('FATAL: JWT_SECRET is not set in the environment.');
        return res.status(500).json({ message: 'Server misconfigured' });
    }

    if (!token || token === 'null' || token === 'undefined') {
        return res.status(401).json({ message: 'No token, access denied' });
    }

    try {
        req.user = jwt.verify(token, secret);
        return next();
    } catch (err) {
        return res.status(401).json({ message: 'Invalid token' });
    }
};