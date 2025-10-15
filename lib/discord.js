import axios from 'axios';

export async function sendTOTPToDiscord(username, totpCode, ip = 'Unknown') {
    const webhookURL = process.env.DISCORD_WEBHOOK_URL;
    
    if (!webhookURL) {
        console.warn('Discord webhook URL not configured');
        return false;
    }

    try {
        const embed = {
            title: "🔐 TOTP Login Code Generated",
            description: `A login attempt was made for user: **${username}**`,
            color: 0x0099ff,
            fields: [
                {
                    name: "TOTP Code",
                    value: `\`\`\`${totpCode}\`\`\``,
                    inline: false
                },
                {
                    name: "Expires In",
                    value: "60 seconds",
                    inline: true
                },
                {
                    name: "IP Address",
                    value: ip || "Unknown",
                    inline: true
                },
                {
                    name: "Timestamp",
                    value: new Date().toISOString(),
                    inline: false
                }
            ],
            footer: {
                text: "TOTP Login System"
            },
            timestamp: new Date().toISOString()
        };

        await axios.post(webhookURL, {
            embeds: [embed]
        });

        return true;
    } catch (error) {
        console.error('Failed to send Discord webhook:', error);
        return false;
    }
}
