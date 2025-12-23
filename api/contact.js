import { Resend } from 'resend';

const resend = new Resend(process.env.RESEND_API_KEY);

export default async function handler(req, res) {
    // Разрешаем только POST запросы (отправка формы)
    if (req.method !== 'POST') {
        return res.status(405).json({ error: 'Method not allowed' });
    }

    const { name, email, question } = req.body;

    // Валидация данных
    if (!name || !email || !question) {
        return res.status(400).json({ error: 'Все поля обязательны' });
    }

    try {
        // 1. Отправка письма АДМИНУ (тебе)
        await resend.emails.send({
            from: 'onboarding@resend.dev', // В демо-режиме Resend можно слать только отсюда
            to: 'твой_email@gmail.com', // Замени на свою почту
            subject: `Новый вопрос от ${name}`,
            text: `Пользователь ${name} (${email}) спрашивает: ${question}`,
        });

        // 2. Отправка письма ПОЛЬЗОВАТЕЛЮ (подтверждение)
        await resend.emails.send({
            from: 'onboarding@resend.dev',
            to: email, 
            subject: 'Ваш вопрос получен',
            text: `Здравствуйте, ${name}! Мы получили ваш вопрос: "${question}". Скоро ответим.`,
        });

        return res.status(200).json({ message: 'Сообщение отправлено успешно!' });
    } catch (error) {
        return res.status(500).json({ error: error.message });
    }
}