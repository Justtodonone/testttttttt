import crypto from 'crypto';

export class TOTPSystem {
    constructor() {
        this.stepSize = 30; // 30-second intervals
        this.codeLength = 6;
        this.ttl = 60; // 60 seconds TTL
    }

    // Generate unique secret for user
    generateUserSecret(username) {
        const salt = process.env.TOTP_SALT || 'vercel-totp-salt';
        return crypto
            .createHmac('sha256', salt)
            .update(username + Date.now().toString())
            .digest('hex')
            .slice(0, 32);
    }

    // Generate TOTP code
    generateTOTP(secret) {
        const time = Math.floor(Date.now() / 1000 / this.stepSize);
        const timeBuffer = Buffer.alloc(8);
        timeBuffer.writeBigInt64BE(BigInt(time), 0);
        
        const hmac = crypto.createHmac('sha1', secret);
        hmac.update(timeBuffer);
        const hmacResult = hmac.digest();
        
        // Dynamic truncation
        const offset = hmacResult[hmacResult.length - 1] & 0xf;
        const code = (
            ((hmacResult[offset] & 0x7f) << 24) |
            ((hmacResult[offset + 1] & 0xff) << 16) |
            ((hmacResult[offset + 2] & 0xff) << 8) |
            (hmacResult[offset + 3] & 0xff)
        ) % Math.pow(10, this.codeLength);
        
        return code.toString().padStart(this.codeLength, '0');
    }

    // Verify TOTP code with time drift tolerance
    verifyTOTP(secret, code, tolerance = 1) {
        for (let i = -tolerance; i <= tolerance; i++) {
            const time = Math.floor(Date.now() / 1000 / this.stepSize) + i;
            const timeBuffer = Buffer.alloc(8);
            timeBuffer.writeBigInt64BE(BigInt(time), 0);
            
            const hmac = crypto.createHmac('sha1', secret);
            hmac.update(timeBuffer);
            const hmacResult = hmac.digest();
            
            const offset = hmacResult[hmacResult.length - 1] & 0xf;
            const generatedCode = (
                ((hmacResult[offset] & 0x7f) << 24) |
                ((hmacResult[offset + 1] & 0xff) << 16) |
                ((hmacResult[offset + 2] & 0xff) << 8) |
                (hmacResult[offset + 3] & 0xff)
            ) % Math.pow(10, this.codeLength);
            
            const formattedCode = generatedCode.toString().padStart(this.codeLength, '0');
            if (formattedCode === code) {
                return true;
            }
        }
        return false;
    }
}
