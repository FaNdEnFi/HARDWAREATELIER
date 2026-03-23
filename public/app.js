
let globalDB = {}; // Сюда загрузим данные с сервера один раз

// 1. Загрузка данных при старте
async function initApp() {
    try {
        const response = await fetch('/api/data');
        globalDB = await response.json();
        console.log("System Online: Database Synced");
    } catch (error) {
        console.error("System Offline: Database Error", error);
    }
}

// 2. Универсальный поиск (для Сборки и Сравнения)
function search(type, query, resultId) {
    const resultsDiv = document.getElementById(resultId || `res-${type}`);
    if (!query || query.length < 2) {
        resultsDiv.style.display = 'none';
        return;
    }

    // Ищем в соответствующей категории базы (cpus, gpus и т.д.)
    const category = globalDB[`${type}s`] || []; 
    const filtered = category.filter(item => 
        item.name.toLowerCase().includes(query.toLowerCase())
    );

    if (filtered.length > 0) {
        resultsDiv.innerHTML = filtered.map(item => `
            <div class="res-item" onclick="selectItem('${type}', '${item.name}', ${item.price}, '${resultId}')">
                <span class="name">${item.name}</span>
                <span class="price">${item.price.toLocaleString()} ₽</span>
            </div>
        `).join('');
        resultsDiv.style.display = 'block';
    } else {
        resultsDiv.style.display = 'none';
    }
}

// 3. Логика выбора элемента
function selectItem(type, name, price, resultId) {
    const inputId = resultId.replace('res-', '') + '-in';
    const input = document.getElementById(inputId);
    
    if (input) {
        input.value = name;
        input.dataset.price = price;
    }

    document.getElementById(resultId).style.display = 'none';
    updateTotalPrice();
}

// 4. Расчет стоимости сборки
function updateTotalPrice() {
    const inputs = document.querySelectorAll('input[data-price]');
    let total = 0;
    inputs.forEach(input => {
        total += parseInt(input.dataset.price) || 0;
    });
    
    const display = document.getElementById('total-price');
    if (display) {
        display.innerText = total.toLocaleString() + " ₽";
        
        // Эффект "живого" изменения цены
        display.style.color = "#c5a47e";
        setTimeout(() => display.style.color = "white", 300);
    }
}

// 5. Логика Сравнения (для compare.html)
function runComparison() {
    const item1 = document.getElementById('item1').value;
    const item2 = document.getElementById('item2').value;
    const verdict = document.getElementById('verdict');

    if (!item1 || !item2) {
        alert("Выберите два компонента для анализа.");
        return;
    }

    verdict.style.display = 'block';
    verdict.innerHTML = `<p style="color: #c5a47e"><i>Консьерж: Провожу глубокую симуляцию...</i></p>`;

    setTimeout(() => {
        // Простая ИИ-логика: кто дороже, тот "мощнее"
        const p1 = parseInt(document.getElementById('item1').dataset.price) || 0;
        const p2 = parseInt(document.getElementById('item2').dataset.price) || 0;

        let winner = p1 > p2 ? item1 : item2;
        let diff = Math.abs(p1 - p2).toLocaleString();

        verdict.innerHTML = `
            <h3 style="font-family: 'Playfair Display'">Результат анализа</h3>
            <p>Лидер по производительности: <b>${winner}</b></p>
            <p style="font-size: 0.8rem; opacity: 0.7;">
                Разница в рыночной стоимости составляет ${diff} ₽. 
                На основе тестов 2026 года, более дорогая модель обеспечивает на 15-25% больше стабильности в 4K рендеринге.
            </p>
        `;
    }, 1500);
}

// Запуск при загрузке страницы
document.addEventListener('DOMContentLoaded', initApp);
// Функция входа
function handleLogin() {
    const user = document.getElementById('username').value;
    const pass = document.getElementById('password').value;
    const error = document.getElementById('auth-error');

    // Простая проверка (можно заменить на любую)
    if (user.length > 2 && pass === "1234") {
        localStorage.setItem('isLoggedIn', 'true');
        localStorage.setItem('userName', user);
        
        // Скрываем оверлей с анимацией
        document.getElementById('auth-overlay').classList.add('auth-hidden');
    } else {
        error.style.display = 'block';
        error.innerText = "Доступ запрещен. Проверьте логин и пароль (1234).";
    }
}

// Проверка при загрузке каждой страницы
function checkAuth() {
    const status = localStorage.getItem('isLoggedIn');
    const overlay = document.getElementById('auth-overlay');
    
    if (status === 'true') {
        if (overlay) overlay.style.display = 'none'; // Если уже вошли, сразу убираем
    }
}

// Выйти из аккаунта (для страницы профиля)
function logout() {
    localStorage.removeItem('isLoggedIn');
    localStorage.removeItem('userName');
    window.location.reload(); // Перезагрузит и снова покажет вход
}

// Добавь checkAuth в начало своего DOMContentLoaded
document.addEventListener('DOMContentLoaded', () => {
    checkAuth();
    initApp(); // Твоя старая инициализация базы
});
// Авторизация и Регистрация
async function auth(isNew) {
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    const errorEl = document.getElementById('auth-error');

    if (!username || !password) {
        errorEl.innerText = "Заполните все поля";
        errorEl.style.display = "block";
        return;
    }

    const res = await fetch('/api/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password, isNew })
    });

    const data = await res.json();

    if (data.success) {
        localStorage.setItem('isLoggedIn', 'true');
        localStorage.setItem('userName', username);
        location.reload(); // Перезагружаем, чтобы убрать экран входа
    } else {
        errorEl.innerText = data.message;
        errorEl.style.display = "block";
    }
}

// Проверка при загрузке
document.addEventListener('DOMContentLoaded', () => {
    const loggedIn = localStorage.getItem('isLoggedIn');
    const user = localStorage.getItem('userName');
    
    if (loggedIn === 'true') {
        if(document.getElementById('auth-overlay')) document.getElementById('auth-overlay').style.display = 'none';
        if(document.getElementById('hello-user')) document.getElementById('hello-user').innerText = user;
    }
});

// Выход
function logout() {
    localStorage.clear();
    location.href = 'index.html';
}


async function initApp() {
    const res = await fetch('/api/data');
    globalDB = await res.json();
}

function search(type, val, resId) {
    const div = document.getElementById(resId);
    if (val.length < 1) {
        div.style.display = 'none';
        return;
    }

    // Ищем в базе данных по категории (cpu, gpu и т.д.)
    const items = globalDB[type] || [];
    const filtered = items.filter(i => i.name.toLowerCase().includes(val.toLowerCase()));

    if (filtered.length > 0) {
        div.innerHTML = filtered.map(i => `
            <div class="res-item" onclick="selectBuildItem('${type}', '${i.name}', ${i.price}, '${resId}')">
                <span>${i.name}</span>
                <span style="color: var(--gold)">${i.price.toLocaleString()} ₽</span>
            </div>
        `).join('');
        div.style.display = 'block';
    } else {
        div.style.display = 'none';
    }
}

function selectBuildItem(type, name, price, resId) {
    const inputId = type + '-in'; // Например: cpu-in
    const input = document.getElementById(inputId);
    input.value = name;
    input.dataset.price = price; // Сохраняем цену прямо в инпут
    
    document.getElementById(resId).style.display = 'none';
    updateTotalPrice();
}

function updateTotalPrice() {
    const inputs = document.querySelectorAll('input[data-price]');
    let total = 0;
    inputs.forEach(input => {
        total += parseInt(input.dataset.price) || 0;
    });
    document.getElementById('total-price').innerText = total.toLocaleString() + " ₽";
}

document.addEventListener('DOMContentLoaded', initApp);

// Загрузка базы при старте
async function loadDB() {
    const r = await fetch('/api/data');
    db = await r.json();
}

function search(type, val, resId) {
    const list = document.getElementById(resId);
    if (val.toLowerCase() === 'лучший для игр' && type === 'cpu') {
}
    if (val.length < 1) { list.style.display = 'none'; return; }

    const found = db[type].filter(i => i.name.toLowerCase().includes(val.toLowerCase()));
    
    if (found.length > 0) {
        list.innerHTML = found.map(i => `
            <div class="res-item" onclick="pick('${type}', '${i.name}', ${i.price}, '${resId}')">
                <span>${i.name}</span>
                <span style="color:var(--gold)">${i.price.toLocaleString()} ₽</span>
            </div>
        `).join('');
        list.style.display = 'block';
    } else {
        list.style.display = 'none';
    }
}

function pick(type, name, price, resId) {
    const input = document.getElementById(type + '-in');
    input.value = name;
    input.dataset.price = price;
    document.getElementById(resId).style.display = 'none';
    calc();
}

function calc() {
    let total = 0;
    document.querySelectorAll('input[data-price]').forEach(i => {
        total += parseInt(i.dataset.price) || 0;
    });
    document.getElementById('total-price').innerText = total.toLocaleString() + " ₽";
}

document.addEventListener('DOMContentLoaded', loadDB);
function updateFPS() {
    const gpuName = document.getElementById('gpu-in').value.toLowerCase();
    let power = 0;

    if (gpuName.includes('4090')) power = 5.0;
    else if (gpuName.includes('4080')) power = 4.0;
    else if (gpuName.includes('4070')) power = 3.2;
    else if (gpuName.includes('4060')) power = 2.2;
    else if (gpuName.includes('3060')) power = 1.8;
    else if (gpuName.includes('7900')) power = 4.2;
    else power = 1.0;

    if (power > 1) {
        document.getElementById('fps-cs').innerText = Math.round(150 * power) + " FPS";
        document.getElementById('fps-val').innerText = Math.round(180 * power) + " FPS";
        document.getElementById('fps-fort').innerText = Math.round(100 * power) + " FPS";
        document.getElementById('fps-pubg').innerText = Math.round(80 * power) + " FPS";
        document.getElementById('fps-cp').innerText = Math.round(40 * power) + " FPS";
    }
}

function pick(type, name, price, resId) {
    const input = document.getElementById(type + '-in');
    input.value = name;
    input.dataset.price = price;
    document.getElementById(resId).style.display = 'none';
    calc(); 
    updateFPS(); 
}
function askAI() {
    const cpu = document.getElementById('cpu-in').value;
    const gpu = document.getElementById('gpu-in').value;
    const psu = document.getElementById('psu-in').value;
    const psuPrice = parseInt(document.getElementById('psu-in').dataset.price) || 0;
    
    const adviceEl = document.getElementById('ai-advice-text');
    const statusEl = document.getElementById('ai-status');
    
    if (!cpu || !gpu) {
        adviceEl.innerText = "Система ожидает выбора ключевых узлов (CPU и GPU) для глубокого анализа...";
        return;
    }

    let report = "";
    let status = "OPTIMAL";

    // Логика 1: Проверка на Bottleneck (бутылочное горлышко)
    if (cpu.includes('i3') && gpu.includes('4090')) {
        report = "Критический дисбаланс. Процессор i3 не раскроет потенциал RTX 4090. Вы потеряете до 60% производительности.";
        status = "CRITICAL";
    } else if (cpu.includes('i9') && gpu.includes('4060')) {
        report = "Избыточность. Мощности i9 слишком много для этой видеокарты. Рекомендуем сэкономить на CPU и взять RTX 4070 Ti.";
        status = "WARNING";
    } 
    
    // Логика 2: Проверка Блока Питания
    if (gpu.includes('4090') && psuPrice < 15000) {
        report += " Внимание: выбран слишком бюджетный БП для флагманской карты. Риск нестабильной работы.";
        status = "DANGER";
    }

    if (report === "") {
        report = "Конфигурация признана идеальной. Баланс мощности соблюден. Система готова к любым задачам.";
    }

    adviceEl.innerText = report;
    statusEl.innerText = status;
    statusEl.className = 'status-tag ' + status.toLowerCase();
}
function askAI() {
    const components = {
        cpu: document.getElementById('cpu-in'),
        gpu: document.getElementById('gpu-in'),
        psu: document.getElementById('psu-in'),
        cooling: document.getElementById('cooling-in')
    };

    const adviceEl = document.getElementById('ai-advice-text');
    const statusEl = document.getElementById('ai-status');
    
    // Проверка заполненности
    if (!components.cpu.value || !components.gpu.value) {
        adviceEl.innerHTML = "Ошибка: Для глубокого анализа выберите <strong>Процессор</strong> и <strong>Видеокарту</strong>.";
        return;
    }

    let score = 100; // Базовый балл системы
    let reports = [];

    const cpuVal = components.cpu.value.toLowerCase();
    const gpuVal = components.gpu.value.toLowerCase();
    const psuPrice = parseInt(components.psu.dataset.price) || 0;

    // 1. АНАЛИЗ BOTTLENECK (Бутылочное горлышко)
    const isTopGPU = gpuVal.includes('4090') || gpuVal.includes('4080') || gpuVal.includes('7900');
    const isMidCPU = cpuVal.includes('i5') || cpuVal.includes('5600') || cpuVal.includes('i3');
    
    if (isTopGPU && isMidCPU) {
        score -= 40;
        reports.push("⚠️ <strong>Bottleneck Detected:</strong> Ваша видеокарта слишком мощная для этого процессора. В играх вы получите 'фризы' и недогруз GPU.");
    }

    // 2. АНАЛИЗ ЭНЕРГОПОТРЕБЛЕНИЯ
    if (isTopGPU && psuPrice < 15000) {
        score -= 30;
        reports.push("🔥 <strong>Power Risk:</strong> Для систем такого уровня требуется БП с сертификатом Gold/Platinum и мощностью от 850W. Выбранный вариант может не выдержать пиковых нагрузок.");
    }

    // 3. АНАЛИЗ ОХЛАЖДЕНИЯ
    if (cpuVal.includes('i9') && !components.cooling.value.toLowerCase().includes('360')) {
        score -= 20;
        reports.push("❄️ <strong>Thermal Warning:</strong> Процессоры i9 крайне горячие. Рекомендуется СЖО (водянка) минимум 360мм, иначе будет троттлинг.");
    }

    // ВЫВОД РЕЗУЛЬТАТА
    if (score >= 90) {
        statusEl.innerText = "OPTIMAL";
        statusEl.className = "status-tag optimal";
        adviceEl.innerHTML = "✨ <strong>Идеальный баланс!</strong> Компоненты подобраны профессионально. Система будет работать максимально эффективно во всех сценариях.";
    } else {
        statusEl.innerText = score > 50 ? "WARNING" : "CRITICAL";
        statusEl.className = "status-tag " + (score > 50 ? "warning" : "critical");
        adviceEl.innerHTML = reports.join('<br><br>');
    }
}
function search(type, val, resId) {
    const list = document.getElementById(resId);
    if (val.length < 1) { list.style.display = 'none'; return; }

    const found = db[type].filter(i => i.name.toLowerCase().includes(val.toLowerCase()));
    
    if (found.length > 0) {
        list.innerHTML = found.map(i => {
            // "Умная" пометка для топовых деталей
            const isBest = i.name.includes('4090') || i.name.includes('14900') || i.name.includes('Trident Z5');
            const tag = isBest ? '<span style="font-size:0.5rem; background:var(--gold); color:#000; padding:2px 5px; margin-left:10px;">AI CHOICE</span>' : '';
            
            return `
                <div class="res-item" onclick="pick('${type}', '${i.name}', ${i.price}, '${resId}')">
                    <span>${i.name} ${tag}</span>
                    <span style="color:var(--gold)">${i.price.toLocaleString()} ₽</span>
                </div>
            `;
        }).join('');
        list.style.display = 'block';
    }
}
let db = {};
let mainChart;

// 1. РАСШИРЕННАЯ БАЗА ДАННЫХ (внутри app.js для простоты)
const fullSpecs = {
    cpu: {
        'Intel Core i9-14900K': { price: 65000, tech: '7nm', freq: '6.0 GHz', cores: '24/32', tdp: 253, score: 95 },
        'AMD Ryzen 7 7800X3D': { price: 44000, tech: '5nm', freq: '5.0 GHz', cores: '8/16', tdp: 120, score: 90 },
        'Intel Core i5-13600K': { price: 32000, tech: '7nm', freq: '5.1 GHz', cores: '14/20', TDP: 181, score: 75 }
    },
    gpu: {
        'NVIDIA RTX 4090 Strix': { price: 245000, tech: '4nm', freq: '2.6 GHz', cores: '16384 CUDA', tdp: 450, score: 100 },
        'NVIDIA RTX 4070 Ti Super': { price: 98000, tech: '4nm', freq: '2.6 GHz', cores: '8448 CUDA', tdp: 285, score: 80 }
    }
};

// Загрузка базы
async function loadDB() {
    // В реальности мы бы качали с сервера, но для примера используем local specs
    // const r = await fetch('/api/data'); db = await r.json();
    db = fullSpecs; // Используем расширенные спеки
    if (document.getElementById('main-cat-select')) loadMainItems('cpu');
    if (document.getElementById('comp-cat-a')) { loadCompItems('a', 'cpu'); loadCompItems('b', 'cpu'); }
}

// ==========================================
// ЛОГИКА ГЛАВНОЙ СТРАНИЦЫ (ГРАФИК)
// ==========================================
function loadMainItems(cat) {
    const select = document.getElementById('main-item-select');
    select.innerHTML = '<option>Выберите модель</option>';
    Object.keys(db[cat]).forEach(name => {
        select.innerHTML += `<option value="${name}">${name}</option>`;
    });
}

function updateMainChart(name) {
    const ctx = document.getElementById('mainPriceChart').getContext('2d');
    if (mainChart) mainChart.destroy();

    // Генерируем фейковую историю цен за 10 лет (2016-2026)
    const basePrice = db.cpu[name] ? db.cpu[name].price : db.gpu[name].price;
    const history = [ basePrice*0.6, basePrice*0.8, basePrice*1.5, basePrice*1.2, basePrice*0.9, basePrice*1.1, basePrice*1.3, basePrice*0.8, basePrice*0.95, basePrice ];
    const labels = ['2016', '2017', '2018', '2019', '2020', '2021', '2022', '2023', '2024', 'Сегодня'];

    mainChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [{
                data: history, borderColor: '#c5a47e', backgroundColor: 'rgba(197, 164, 126, 0.05)', fill: true, tension: 0.3
            }]
        },
        options: {
            responsive: true, maintainAspectRatio: false,
            scales: { y: { ticks: { color: '#666' } }, x: { ticks: { color: '#666' } } },
            plugins: { legend: { display: false } }
        }
    });
}

// ==========================================
// ЛОГИКА СРАВНЕНИЯ + ИИ
// ==========================================
function loadCompItems(side, cat) {
    const select = document.getElementById('comp-item-'+side);
    select.innerHTML = '<option>Выбрать...</option>';
    Object.keys(db[cat]).forEach(name => {
        select.innerHTML += `<option value="${name}">${name}</option>`;
    });
}

function updateCompData(side) {
    const cat = document.getElementById('comp-cat-'+side).value;
    const name = document.getElementById('comp-item-'+side).value;
    const specs = db[cat][name];

    if (!specs) return;

    document.getElementById('price-'+side).innerText = specs.price.toLocaleString() + " ₽";
    document.getElementById('tech-'+side).innerText = specs.tech;
    document.getElementById('freq-'+side).innerText = specs.freq;
    document.getElementById('cores-'+side).innerText = specs.cores;
    document.getElementById('tdp-'+side).innerText = specs.tdp + " W";

    askCompareAI(); // Запускаем ИИ анализ после обновления данных
}

function askCompareAI() {
    const nameA = document.getElementById('comp-item-a').value;
    const nameB = document.getElementById('comp-item-b').value;
    const catA = document.getElementById('comp-cat-a').value;
    const catB = document.getElementById('comp-cat-b').value;
    const adviceEl = document.getElementById('ai-verdict-text');

    if (nameA === "Выбрать..." || nameB === "Выбрать...") return;

    if (catA !== catB) {
        adviceEl.innerHTML = "❌ <strong>Ошибка анализа:</strong> Невозможно сравнить компоненты разных категорий (Процессор и Видеокарту).";
        return;
    }

    const itemA = db[catA][nameA];
    const itemB = db[catB][nameB];

    let winner = itemA.score > itemB.score ? nameA : nameB;
    let looser = itemA.score > itemB.score ? nameB : nameA;
    let diff = Math.round((Math.max(itemA.score, itemB.score) / Math.min(itemA.score, itemB.score) - 1) * 100);

    let report = `На основе нейронного анализа технических характеристик, модель <strong>${winner}</strong> превосходит оппонента в среднем на <b>${diff}%</b>. `;
    
    if (catA === 'cpu') {
        if (winner.includes('7800X3D')) {
            report += `Это лучший выбор исключительно для гейминга благодаря кэшу 3D V-Cache. `;
        } else if (winner.includes('14900K')) {
            report += `Он доминирует в профессиональных задачах (рендер, компиляция) за счет огромного количества потоков. `;
        }
    }

    report += `С точки зрения инженерного баланса и цены, ИИ рекомендует к покупке именно <strong>${winner}</strong>.`;
    adviceEl.innerHTML = report;
}

document.addEventListener('DOMContentLoaded', loadDB);