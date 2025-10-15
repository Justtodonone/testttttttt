import { TOTPSystem } from '../../lib/totp.js';
import { TOTPStorage } from '../../lib/storage.js';

const totpSystem = new TOTPSystem();
const storage = new TOTPStorage();

export default async function handler(req, res) {
    if (req.method !== 'POST') {
        return res.status(405).json({ error: 'Method not allowed' });
    }

    try {
        const { username, code } = req.body;
        
        if (!username || !code) {
            return res.status(400).json({ error: 'Username and code are required' });
        }

        // Get TOTP data from storage
        const totpData = await storage.getTOTP(username);
        
        if (!totpData) {
            return res.status(400).json({ error: 'No active TOTP session found or code expired' });
        }

        // Check attempts
        if (totpData.attempts >= 3) {
            await storage.deleteTOTP(username);
            return res.status(400).json({ error: 'Too many attempts. Please request a new code.' });
        }

        // Verify code
        const isValid = totpSystem.verifyTOTP(totpData.secret, code);
        
        if (!isValid) {
            await storage.incrementAttempts(username);
            return res.status(400).json({ error: 'Invalid code' });
        }

        // Code is valid - create session
        const sessionData = {
            username,
            loggedIn: true,
            loginTime: Date.now(),
            userAgent: req.headers['user-agent']
        };

        await storage.storeSession(username, sessionData);
        
        // Clean up TOTP data
        await storage.deleteTOTP(username);

        res.status(200).json({
            success: true,
            message: 'Login successful',
            session: sessionData
        });

    } catch (error) {
        console.error('Verification error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
}
