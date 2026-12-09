const crypto = require('node:crypto');

const COOKIE_NAME = 'admin_session';
const SESSION_LIFETIME_SECONDS = 8 * 60 * 60;
const sessionSecret = process.env.AUTH_SECRET
    ? Buffer.from(process.env.AUTH_SECRET)
    : crypto.randomBytes(32);

function constantTimeStringEqual(expected, actual) {
    if (typeof expected !== 'string' || typeof actual !== 'string') {
        return false;
    }

    const expectedHash = crypto.createHash('sha256').update(expected).digest();
    const actualHash = crypto.createHash('sha256').update(actual).digest();
    return crypto.timingSafeEqual(expectedHash, actualHash);
}

function verifyCredentials(username, password) {
    const usernameMatches = constantTimeStringEqual(process.env.ADMIN_USERNAME, username);
    const passwordMatches = constantTimeStringEqual(process.env.ADMIN_PASSWORD, password);
    return usernameMatches && passwordMatches;
}

function getCookieValue(req, name) {
    const cookieHeader = req.headers.cookie;
    if (typeof cookieHeader !== 'string') {
        return null;
    }

    for (const part of cookieHeader.split(';')) {
        const separator = part.indexOf('=');
        if (separator < 0 || part.slice(0, separator).trim() !== name) {
            continue;
        }

        return part.slice(separator + 1).trim();
    }

    return null;
}

function signatureFor(expiration) {
    return crypto
        .createHmac('sha256', sessionSecret)
        .update(`${COOKIE_NAME}:${expiration}`)
        .digest('hex');
}

function isAuthenticated(req) {
    const value = getCookieValue(req, COOKIE_NAME);
    if (!value) {
        return false;
    }

    const separator = value.indexOf('.');
    if (separator < 1) {
        return false;
    }

    const expiration = value.slice(0, separator);
    const signature = value.slice(separator + 1);
    if (!/^\d+$/.test(expiration) || !/^[a-f0-9]{64}$/.test(signature)) {
        return false;
    }

    const expirationTime = Number(expiration);
    if (!Number.isSafeInteger(expirationTime) || expirationTime <= Math.floor(Date.now() / 1000)) {
        return false;
    }

    const expected = Buffer.from(signatureFor(expiration), 'hex');
    const provided = Buffer.from(signature, 'hex');
    return crypto.timingSafeEqual(expected, provided);
}

function cookieOptions() {
    const options = ['Path=/', 'HttpOnly', 'SameSite=Lax'];
    if (process.env.NODE_ENV === 'production') {
        options.push('Secure');
    }
    return options;
}

function issueAuthCookie(res) {
    const expiration = Math.floor(Date.now() / 1000) + SESSION_LIFETIME_SECONDS;
    const value = `${expiration}.${signatureFor(expiration)}`;
    const options = cookieOptions();
    options.push(`Max-Age=${SESSION_LIFETIME_SECONDS}`);
    res.append('Set-Cookie', `${COOKIE_NAME}=${value}; ${options.join('; ')}`);
}

function clearAuthCookie(res) {
    const options = cookieOptions();
    options.push('Max-Age=0', 'Expires=Thu, 01 Jan 1970 00:00:00 GMT');
    res.append('Set-Cookie', `${COOKIE_NAME}=; ${options.join('; ')}`);
}

function requireAuth(req, res, next) {
    if (isAuthenticated(req)) {
        return next();
    }

    if (req.originalUrl.startsWith('/api/')) {
        return res.status(401).json({ message: 'Your session has expired. Please sign in again.' });
    }

    return res.redirect(303, '/login');
}

module.exports = {
    clearAuthCookie,
    isAuthenticated,
    issueAuthCookie,
    requireAuth,
    verifyCredentials
};
