import { TOTPSystem } from '../../lib/totp.js';
import { TOTPStorage } from '../../lib/storage.js';
import { sendTOTPToDiscord } from '../../lib/discord.js';

const totpSystem = new TOTPSystem();
const storage = new TOTPStorage();

export default async function handler(req, res) {
    if (req.method !== 'POST') {
        return res.status(405).json({ error: 'Method not allowed' });
    }

    try {
        const { username } = req.body;
        
        if (!username) {
            return res.status(400).json({ error: 'Username is required' });
        }

        // Generate unique secret for this user
        const secret = totpSystem.generateUserSecret(username);
        
        // Generate TOTP code
        const totpCode = totpSystem.generateTOTP(secret);
        
        // Store in Redis with TTL
        await storage.storeTOTP(username, secret, totpCode);
        
        // Send to Discord webhook
        const ip = req.headers['x-forwarded-for'] || req.connection.remoteAddress;
        await sendTOTPToDiscord(username, totpCode, ip);

        res.status(200).json({
            success: true,
            message: 'TOTP code generated and sent to Discord',
            username: username,
            expires_in: 60
        });

    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
}
