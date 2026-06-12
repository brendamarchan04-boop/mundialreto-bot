// bot.js - Código para que @MundialRetoBot responda mensajes

const express = require('express');
const app = express();

// Token de tu bot
const TOKEN = '8726009586:AAH5phN8mDJIaccuKJSrJAdWSsKJpi30mWg';
const WEBAPP_URL = 'https://brendamarchan04-boop.github.io/mundial-reto/';

// Servir una página simple para que Render sepa que está vivo
app.get('/', (req, res) => {
    res.send('🤖 Bot de Mundial Reto está funcionando!');
});

// Configurar webhook para recibir mensajes de Telegram
app.post(`/webhook/${TOKEN}`, express.json(), async (req, res) => {
    const message = req.body.message;
    
    if (message && message.text) {
        const chatId = message.chat.id;
        const text = message.text;
        
        // Responder al comando /start
        if (text === '/start') {
            const reply = {
                method: 'sendMessage',
                chat_id: chatId,
                text: `⚽ ¡Bienvenido a MUNDIAL RETO, ${message.chat.first_name || 'Fan'}! 🏆\n\nPredice los resultados de cada partido, acumula puntos y conviértete en el #1 del ranking.\n\n🔥 ¡Toca el botón abajo y empieza a jugar ahora!`,
                reply_markup: {
                    keyboard: [[{ text: '🎮 JUGAR AHORA', web_app: { url: WEBAPP_URL } }]],
                    resize_keyboard: true,
                    one_time_keyboard: true
                }
            };
            
            // Enviar respuesta
            await fetch(`https://api.telegram.org/bot${TOKEN}/sendMessage`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(reply)
            });
        }
        // Responder a otros mensajes
        else if (text === '/jugar' || text === '🎮 JUGAR AHORA') {
            await fetch(`https://api.telegram.org/bot${TOKEN}/sendMessage`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    method: 'sendMessage',
                    chat_id: chatId,
                    text: '🎮 Abriendo el juego...',
                    reply_markup: {
                        inline_keyboard: [[{ text: '🔮 ABRIR MUNDIAL RETO', web_app: { url: WEBAPP_URL } }]]
                    }
                })
            });
        }
        else {
            await fetch(`https://api.telegram.org/bot${TOKEN}/sendMessage`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    method: 'sendMessage',
                    chat_id: chatId,
                    text: '⚽ Usa el botón de abajo para jugar a MUNDIAL RETO 👇',
                    reply_markup: {
                        keyboard: [[{ text: '🎮 JUGAR AHORA', web_app: { url: WEBAPP_URL } }]],
                        resize_keyboard: true
                    }
                })
            });
        }
    }
    
    res.sendStatus(200);
});

// Iniciar el servidor
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Bot funcionando en puerto ${PORT}`);
    console.log(`WebApp URL: ${WEBAPP_URL}`);
});

// Configurar el webhook con Telegram
async function setWebhook() {
    const url = `https://mundialreto-bot.onrender.com/webhook/${TOKEN}`;
    const response = await fetch(`https://api.telegram.org/bot${TOKEN}/setWebhook?url=${url}`);
    const data = await response.json();
    console.log('Webhook configurado:', data);
}

// Llamar a setWebhook después de iniciar
setTimeout(setWebhook, 2000);