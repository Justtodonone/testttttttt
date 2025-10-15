import { kv } from '@vercel/kv';

export class TOTPStorage {
    // Store TOTP data with TTL
    async storeTOTP(username, secret, code) {
        const key = `totp:${username}`;
        const data = {
            secret,
            code,
            timestamp: Date.now(),
            attempts: 0
        };
        
        await kv.setex(key, 60, JSON.stringify(data)); // 60 seconds TTL
        return true;
    }

    // Get TOTP data
    async getTOTP(username) {
        const key = `totp:${username}`;
        const data = await kv.get(key);
        return data ? JSON.parse(data) : null;
    }

    // Increment attempt counter
    async incrementAttempts(username) {
        const data = await this.getTOTP(username);
        if (data) {
            data.attempts += 1;
            const key = `totp:${username}`;
            const ttl = await kv.ttl(key);
            await kv.setex(key, ttl, JSON.stringify(data));
        }
    }

    // Delete TOTP data
    async deleteTOTP(username) {
        const key = `totp:${username}`;
        await kv.del(key);
    }

    // Store user session
    async storeSession(username, sessionData) {
        const key = `session:${username}`;
        await kv.setex(key, 3600, JSON.stringify(sessionData)); // 1 hour session
    }

    // Get user session
    async getSession(username) {
        const key = `session:${username}`;
        const data = await kv.get(key);
        return data ? JSON.parse(data) : null;
    }
}
