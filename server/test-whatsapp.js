// test-whatsapp.js
require('dotenv').config();
const whatsappService = require('./src/services/whatsappService');

async function runTest() {
    const testPhone = process.argv[2] || '+918754839531';
    console.log(`Running WhatsApp send test to: ${testPhone}`);
    console.log('Using Environment Settings:');
    console.log(`- WHATSAPP_PHONE_NUMBER_ID: ${process.env.WHATSAPP_PHONE_NUMBER_ID || '(Not configured)'}`);
    console.log(`- WHATSAPP_TOKEN: ${process.env.WHATSAPP_TOKEN ? '***PRESENT***' : '(Not configured)'}`);

    const success = await whatsappService.sendNotification(testPhone, 'Hello from Car Rental Admin! Your test WhatsApp service is successfully configured and working.');

    if (success) {
        console.log('✅ WhatsApp message dispatch request completed successfully!');
    } else {
        console.error('❌ WhatsApp dispatch failed. Please verify credentials in your server/.env file.');
    }
}

runTest();
