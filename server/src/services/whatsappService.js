// whatsappService.js
class WhatsAppService {
    /**
     * Send WhatsApp notification to a phone number.
     * @param {string} phone - Target phone number in E.164 format (e.g. +919999999999)
     * @param {string} message - Message body content
     * @returns {Promise<boolean>} True if successful
     */
    async sendNotification(phone, message) {
        if (process.env.NODE_ENV !== 'test') {
            console.log(`[WhatsApp Service] [To: ${phone}] Content: "${message}"`);
        }

        // Direct Integration with Official Meta Cloud API (using built-in fetch in Node 18+)
        const token = process.env.WHATSAPP_TOKEN;
        const phoneId = process.env.WHATSAPP_PHONE_NUMBER_ID;

        if (token && phoneId) {
            try {
                // Strip out any non-numeric characters for E.164 compatibility.
                // Meta API needs the phone number to be in raw format without + or spaces (e.g., 919999999999)
                const cleanPhone = phone.replace(/\D/g, '');

                if (process.env.NODE_ENV !== 'test') {
                    console.log(`[WhatsApp Service] Sending using Meta Cloud API Phone ID: ${phoneId}`);
                }

                const response = await fetch(`https://graph.facebook.com/v17.0/${phoneId}/messages`, {
                    method: 'POST',
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        messaging_product: "whatsapp",
                        recipient_type: "individual",
                        to: cleanPhone,
                        type: "text",
                        text: {
                            preview_url: false,
                            body: message
                        }
                    })
                });

                const resData = await response.json();

                if (response.ok) {
                    if (process.env.NODE_ENV !== 'test') {
                        console.log(`[WhatsApp Service] Successfully sent message via Meta API to ${cleanPhone}. Message ID: ${resData.messages?.[0]?.id}`);
                    }
                    return true;
                } else {
                    console.error('[WhatsApp Service] Meta API Error Details:', JSON.stringify(resData));
                    return false;
                }
            } catch (err) {
                console.error('[WhatsApp Service] Request execution failed:', err.message);
                return false;
            }
        } else {
            if (process.env.NODE_ENV !== 'test') {
                console.warn('[WhatsApp Service] Meta Cloud API Credentials missing. Running in standard console fallback logging mode. (Define WHATSAPP_TOKEN & WHATSAPP_PHONE_NUMBER_ID in .env)');
            }
        }

        return true;
    }
}

module.exports = new WhatsAppService();
