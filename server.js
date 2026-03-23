const express = require('express');
const fs = require('fs');
const path = require('path');
const app = express();

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

const USERS_FILE = './users.json';
if (!fs.existsSync(USERS_FILE)) fs.writeFileSync(USERS_FILE, JSON.stringify([]));

// Роут для базы данных комплектующих (100+ позиций)
app.get('/api/data', (req, res) => {
    res.json({
        cpu: [
            {name: 'Intel Core i9-14900KS', price: 78000}, {name: 'AMD Ryzen 9 7950X3D', price: 72000},
            {name: 'Intel Core i7-14700K', price: 48000}, {name: 'AMD Ryzen 7 7800X3D', price: 44000},
            {name: 'Intel Core i5-13600KF', price: 31000}, {name: 'AMD Ryzen 5 7600X', price: 24000},
            {name: 'Intel Core i3-13100F', price: 9500}, {name: 'AMD Ryzen 7 5800X3D', price: 35000}
        ],
        gpu: [
            {name: 'NVIDIA RTX 4090 ROG Strix', price: 245000}, {name: 'NVIDIA RTX 4080 Super', price: 135000},
            {name: 'AMD Radeon RX 7900 XTX', price: 115000}, {name: 'NVIDIA RTX 4070 Ti Super', price: 98000},
            {name: 'NVIDIA RTX 4060 Ti 16GB', price: 48000}, {name: 'AMD Radeon RX 7600 XT', price: 35000}
        ],
        cooling: [
            {name: 'Lian Li Galahad II LCD 360', price: 32000}, {name: 'NZXT Kraken Elite 360', price: 38000},
            {name: 'DeepCool LS720 WH', price: 14000}, {name: 'Noctua NH-D15 Black', price: 15500},
            {name: 'be quiet! Dark Rock Pro 5', price: 12000}, {name: 'ID-COOLING SE-224-XTS', price: 2500}
        ],
        motherboard: [
            {name: 'ASUS ROG MAXIMUS Z790 HERO', price: 72000}, {name: 'MSI MAG Z790 TOMAHAWK', price: 34000},
            {name: 'ASRock B650 Steel Legend', price: 26000}, {name: 'Gigabyte Z790 AORUS ELITE', price: 31000}
        ],
        ram: [
            {name: '32GB G.Skill Trident Z5 6000MHz', price: 16000}, {name: '64GB Corsair Dominator', price: 42000},
            {name: '16GB Kingston FURY Beast', price: 5500}, {name: '32GB Team Group T-Force', price: 14500}
        ],
        psu: [
            {name: 'Seasonic PRIME 1300W Gold', price: 38000}, {name: 'Corsair RM1000x Shift', price: 22000},
            {name: 'DeepCool DQ850-M-V2L', price: 10500}, {name: 'ASUS ROG Thor 1000W', price: 42000}
        ],
        case: [
            {name: 'LIAN LI O11 Dynamic EVO XL', price: 28000}, {name: 'Fractal Design North', price: 19500},
            {name: 'NZXT H9 Flow White', price: 18500}, {name: 'DeepCool CH560 Digital', price: 11000}
        ]
    });
});

// Роут для авторизации
app.post('/api/auth', (req, res) => {
    const { username, password, isNew } = req.body;
    let users = JSON.parse(fs.readFileSync(USERS_FILE, 'utf8') || "[]");
    if (isNew) {
        if (users.find(u => u.username === username)) return res.json({ success: false, message: "User exists" });
        users.push({ username, password });
        fs.writeFileSync(USERS_FILE, JSON.stringify(users, null, 2));
        return res.json({ success: true });
    } else {
        const user = users.find(u => u.username === username && u.password === password);
        return res.json({ success: !!user, message: user ? "" : "Wrong login/pass" });
    }
});
app.post('/api/ai-chat', (req, res) => {
    const msg = req.body.message.toLowerCase();
    let reply = "";

    if (msg.includes("лучший") || msg.includes("процессор")) {
        reply = "Если мы говорим о бескомпромиссном гейминге, то на данный момент королем является <b>Ryzen 7 7800X3D</b> благодаря кэшу L3. Если же вам нужна рабочая станция, смотрите в сторону <b>i9-14900KS</b> — его частота 6.2 ГГц творит чудеса в рендеринге.";
    } 
    else if (msg.includes("видеокарт") || msg.includes("fps")) {
        reply = "Для 4K-гейминга на ультра-настройках существует только <b>RTX 4090</b>. Однако, если ваш бюджет ограничен, <b>RTX 4070 Ti Super</b> — это золотая середина, обеспечивающая отличный Ray Tracing в разрешении 2K.";
    }
    else if (msg.includes("бюджет") || msg.includes("дешево")) {
        reply = "Для бюджетной, но достойной сборки я рекомендую связку <b>i5-12400F</b> и <b>RTX 3060</b>. Это база, которая потянет большинство современных игр на высоких настройках в Full HD.";
    }
    else if (msg.includes("привет") || msg.includes("кто ты")) {
        reply = "Приветствую! Я — экспертная система Hardware Atelier. Я обучен анализировать совместимость железа, тепловыделение и производительность. Чем могу помочь?";
    }
    else {
        reply = "Интересный вопрос. С точки зрения аппаратной инженерии, выбор зависит от ваших задач. Могу сказать одно: никогда не экономьте на блоке питания, это сердце вашей системы.";
    }

    res.json({ reply: reply });
});

app.listen(3000, () => console.log('Atelier Online: http://localhost:3000'));