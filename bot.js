const express = require('express');
const app = express();

// ============================================
// CONFIGURACIÓN
// ============================================

const TOKEN = '8726009586:AAH5phN8mDJIaccuKJSrJAdWSsKJpi30mWg';
const WEBAPP_URL = 'https://brendamarchan04-boop.github.io/mundial-reto/';

// Base de datos temporal para guardar usuarios (en memoria)
// En producción usarías Firebase, pero esto funciona para empezar
let usuarios = {};

// ============================================
// FUNCIÓN PARA ENVIAR MENSAJES
// ============================================

async function enviarMensaje(chatId, texto, teclado = null) {
    try {
        const payload = {
            chat_id: chatId,
            text: texto,
            parse_mode: 'HTML'
        };
        
        if (teclado) {
            payload.reply_markup = teclado;
        }
        
        const response = await fetch(`https://api.telegram.org/bot${TOKEN}/sendMessage`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });
        
        return await response.json();
    } catch (error) {
        console.error('Error enviando mensaje:', error);
        return null;
    }
}

// ============================================
// FUNCIÓN PARA ENVIAR NOTIFICACIONES A TODOS
// ============================================

async function enviarNotificacionATodos(texto) {
    console.log(`📢 Enviando notificación a ${Object.keys(usuarios).length} usuarios...`);
    
    for (const chatId in usuarios) {
        await enviarMensaje(chatId, texto);
        // Pequeña pausa para no saturar la API de Telegram
        await new Promise(resolve => setTimeout(resolve, 50));
    }
    
    console.log('✅ Notificaciones enviadas');
}

// ============================================
// CONFIGURAR WEBHOOK
// ============================================

app.use(express.json());

app.get('/', (req, res) => {
    res.send('🤖 Bot de Mundial Reto funcionando con notificaciones!');
});

app.post(`/webhook/${TOKEN}`, async (req, res) => {
    const message = req.body.message;
    
    if (message && message.text) {
        const chatId = message.chat.id;
        const text = message.text;
        const nombre = message.chat.first_name || 'Fan';
        
        // Guardar usuario (para poder notificarle después)
        usuarios[chatId] = {
            nombre: nombre,
            username: message.chat.username,
            ultimo_mensaje: Date.now()
        };
        console.log(`✅ Usuario registrado: ${nombre} (${chatId})`);
        
        // Responder al comando /start
        if (text === '/start') {
            await enviarMensaje(chatId, 
                `⚽ <b>¡BIENVENIDO A MUNDIAL RETO, ${nombre}!</b> 🏆\n\n` +
                `Predice los resultados de cada partido, acumula puntos y conviértete en el #1 del ranking.\n\n` +
                `🔥 ¡Toca el botón abajo y empieza a jugar ahora!`,
                {
                    keyboard: [[{ text: '🎮 JUGAR AHORA', web_app: { url: WEBAPP_URL } }]],
                    resize_keyboard: true,
                    one_time_keyboard: true
                }
            );
        }
        // Responder a /jugar
        else if (text === '/jugar') {
            await enviarMensaje(chatId,
                `🎮 Abriendo MUNDIAL RETO...`,
                {
                    inline_keyboard: [[{ text: '🔮 ABRIR JUEGO', web_app: { url: WEBAPP_URL } }]]
                }
            );
        }
        // Responder a otros mensajes
        else {
            await enviarMensaje(chatId,
                `⚽ <b>MUNDIAL RETO</b>\n\nUsa el botón de abajo para jugar 👇`,
                {
                    keyboard: [[{ text: '🎮 JUGAR AHORA', web_app: { url: WEBAPP_URL } }]],
                    resize_keyboard: true
                }
            );
        }
    }
    
    res.sendStatus(200);
});

// ============================================
// SISTEMA DE NOTIFICACIONES PROGRAMADAS
// ============================================

// Función para obtener los partidos del día (simplificada)
function obtenerMensajeDelDia() {
    const hoy = new Date();
    const dia = hoy.getDate();
    const mes = hoy.getMonth() + 1;
    
    // Partidos reales del mundial según las imágenes que me diste
    const partidosPorFecha = {
        '13-6': ['⚽ Catar vs Suiza (15:00)', '⚽ Brasil vs Marruecos (18:00)', '⚽ Haití vs Escocia (21:00)'],
        '14-6': ['⚽ Alemania vs Curazao (13:00)', '⚽ Países Bajos vs Japón (16:00)', '⚽ Costa de Marfil vs Ecuador (19:00)'],
        '15-6': ['⚽ España vs Cabo Verde (12:00)', '⚽ Bélgica vs Egipto (15:00)', '⚽ Arabia Saudí vs Uruguay (18:00)']
    };
    
    const clave = `${dia}-${mes}`;
    const partidos = partidosPorFecha[clave];
    
    if (partidos) {
        return `🌅 <b>¡BUENOS DÍAS, FAN DEL FÚTBOL!</b>\n\n` +
               `📅 <b>Partidos de hoy:</b>\n${partidos.join('\n')}\n\n` +
               `🔥 Entra a MUNDIAL RETO y haz tus predicciones. ¡Gana puntos y sube en el ranking!`;
    } else {
        return `🌅 <b>¡BUENOS DÍAS!</b>\n\n` +
               `No hay partidos del mundial hoy, pero puedes seguir acumulando puntos con tu racha diaria.\n\n` +
               `🔥 Abre MUNDIAL RETO y reclama tu recompensa.`;
    }
}

// Programa que revisa cada minuto si hay que enviar notificaciones
setInterval(async () => {
    const ahora = new Date();
    const hora = ahora.getHours();
    const minutos = ahora.getMinutes();
    
    // Notificación matutina (8:00 AM)
    if (hora === 8 && minutos === 0) {
        console.log('📢 Enviando notificaciones matutinas...');
        const mensaje = obtenerMensajeDelDia();
        await enviarNotificacionATodos(mensaje);
    }
    
    // Notificación pre-partido (12:00 PM - mediodía)
    if (hora === 12 && minutos === 0) {
        console.log('📢 Enviando recordatorio de mediodía...');
        await enviarNotificacionATodos(
            `⚽ <b>¡ATENCIÓN!</b>\n\n` +
            `Los primeros partidos del día comienzan en 3 horas.\n\n` +
            `🔥 Entra a MUNDIAL RETO y haz tus predicciones antes de que empiecen.`
        );
    }
    
    // Último aviso (14:00 - 2 PM, 1 hora antes del primer partido)
    if (hora === 14 && minutos === 0) {
        console.log('📢 Enviando último aviso...');
        await enviarNotificacionATodos(
            `🚨 <b>¡ÚLTIMO AVISO!</b>\n\n` +
            `Los partidos comienzan en 1 hora.\n\n` +
            `🎮 Entra a MUNDIAL RETO AHORA y haz tus predicciones.`
        );
    }
    
}, 60000); // Revisar cada minuto

// ============================================
// INICIAR SERVIDOR
// ============================================

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`🤖 Bot funcionando en puerto ${PORT}`);
    console.log(`📢 Notificaciones automáticas ACTIVADAS`);
    console.log(`🌐 WebApp URL: ${WEBAPP_URL}`);
});

// Configurar webhook con Telegram
async function configurarWebhook() {
    const url = `https://mundialreto-bot.onrender.com/webhook/${TOKEN}`;
    
    try {
        const response = await fetch(`https://api.telegram.org/bot${TOKEN}/setWebhook?url=${url}`);
        const data = await response.json();
        console.log('Webhook configurado:', data);
    } catch (error) {
        console.error('Error configurando webhook:', error);
    }
}

configurarWebhook();