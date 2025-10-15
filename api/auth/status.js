import { TOTPStorage } from '../../lib/storage.js';

const storage = new TOTPStorage();

export default async function handler(req, res) {
    if (req.method !== 'GET') {
        return res.status(405).json({ error: 'Method not allowed' });
    }

    try {
        const { username } = req.query;
        
        if (!username) {
            return res.status(400).json({ error: 'Username is required' });
        }

        const session = await storage.getSession(username);
        const totpData = await storage.getTOTP(username);

        res.status(200).json({
            username,
            has_active_session: !!session,
            has_pending_totp: !!totpData,
            totp_attempts: totpData?.attempts || 0,
            session_expires: session ? await getSessionTTL(username) : null
        });

    } catch (error) {
        console.error('Status error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
}

async function getSessionTTL(username) {
    // This would require additional KV operations to get TTL
    return null; // Implement based on your KV capabilities
}
