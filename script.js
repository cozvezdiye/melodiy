

// --- 2. НАСТОЯЩИЙ АУДИОПЛЕЕР ДЛЯ 3 ПЕСЕН ---
const playingStates = { 1: false, 2: false, 3: false };

function togglePlay(btn, id) {
    const currentAudio = document.getElementById(`audio-${id}`);
    const icon = btn.querySelector('i');
    const progressBar = document.querySelector(`.progress-bar-${id}`);
    const timeDisplay = document.querySelector(`.time-display-${id}`);

    // Останавливаем другие треки при включении нового
    [1, 2, 3].forEach(otherId => {
        if (otherId !== id && playingStates[otherId]) {
            stopAudio(otherId);
        }
    });

    if (!playingStates[id]) {
        // Включаем воспроизведение
        currentAudio.play();
        playingStates[id] = true;
        icon.className = "fa-solid fa-pause";
        btn.classList.add('scale-105');

        // Отслеживаем прогресс песни
        currentAudio.ontimeupdate = () => {
            if (currentAudio.duration) {
                const percent = (currentAudio.currentTime / currentAudio.duration) * 100;
                progressBar.style.width = `${percent}%`;

                const curMin = Math.floor(currentAudio.currentTime / 60);
                const curSec = String(Math.floor(currentAudio.currentTime % 60)).padStart(2, '0');
                const durMin = Math.floor(currentAudio.duration / 60);
                const durSec = String(Math.floor(currentAudio.duration % 60)).padStart(2, '0');

                timeDisplay.innerText = `${curMin}:${curSec} / ${durMin}:${durSec}`;
            }
        };

        // Когда песня закончилась
        currentAudio.onended = () => {
            stopAudio(id);
        };
    } else {
        // Ставим на паузу
        currentAudio.pause();
        playingStates[id] = false;
        icon.className = "fa-solid fa-play ml-1";
        btn.classList.remove('scale-105');
    }
}

function submitForm(event) {
    // 1. Блокируем стандартную перезагрузку браузера
    event.preventDefault();

    const telegramInput = document.getElementById('telegram');
    const contestNameInput = document.getElementById('contest-name');
    const ageInput = document.getElementById('age');

    const telegram = telegramInput ? telegramInput.value : '';
    const contestName = contestNameInput ? contestNameInput.value : '';
    const age = ageInput ? ageInput.value : '';

    // 2. Записываем в localStorage
    const currentList = JSON.parse(localStorage.getItem('contest_registrations') || '[]');
    currentList.push({ telegram, contestName, age });
    localStorage.setItem('contest_registrations', JSON.stringify(currentList));

    // 3. Открываем модальное окно успеха
    const modal = document.getElementById('modal');
    const modalContent = document.getElementById('modal-content');

    if (modal && modalContent) {
        modal.classList.remove('hidden');
        setTimeout(() => {
            modal.classList.remove('opacity-0');
            modalContent.classList.remove('scale-95');
        }, 10);
    }

    // 4. Очищаем поля формы
    document.getElementById('contest-form').reset();
    
    return false;
}

// Настройка закрытия модального окна
document.addEventListener('DOMContentLoaded', () => {
    const closeModalBtn = document.getElementById('close-modal');
    const modal = document.getElementById('modal');
    const modalContent = document.getElementById('modal-content');

    if (closeModalBtn && modal) {
        closeModalBtn.addEventListener('click', () => {
            modal.classList.add('opacity-0');
            if (modalContent) modalContent.classList.add('scale-95');
            setTimeout(() => modal.classList.add('hidden'), 300);
        });
    }
});

function setupHeroGlow() {
    const heroSection = document.querySelector('section'); // Первая секция
    const glow = document.getElementById('hero-glow');

    if (!heroSection || !glow) return;

    heroSection.addEventListener('mousemove', (e) => {
        const rect = heroSection.getBoundingClientRect();
        
        // Вычисляем координаты курсора относительно секции
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        // Плавный перевод в координаты
        glow.style.transform = `translate(${x - 250}px, ${y - 250}px)`;
    });
}

// Инициализация
document.addEventListener('DOMContentLoaded', () => {
    updateCountdown();
    setupForm();
});

// Функция открытия модального окна сезона
function openSeasonModal(seasonNumber, winnerName, participantsArray) {
    const modal = document.getElementById('season-modal');
    const modalContent = modal.querySelector('.modal-card');
    
    // Заполняем данные
    document.getElementById('season-modal-number').textContent = `${seasonNumber} Сезон`;
    document.getElementById('season-modal-winner').textContent = winnerName;
    
    // Рендерим список остальных участников
    const participantsList = document.getElementById('season-modal-participants');
    participantsList.innerHTML = ''; // Очистка предыдущего списка
    
    participantsArray.forEach(participant => {
        const li = document.createElement('li');
        li.textContent = participant;
        participantsList.appendChild(li);
    });

    // Показываем модальное окно
    modal.classList.remove('hidden');
    setTimeout(() => {
        modal.classList.remove('opacity-0');
        modalContent.classList.remove('scale-95');
    }, 10);
}

// Функция закрытия модального окна сезона
function closeSeasonModal() {
    const modal = document.getElementById('season-modal');
    const modalContent = modal.querySelector('.modal-card');
    
    modal.classList.add('opacity-0');
    modalContent.classList.add('scale-95');
    
    setTimeout(() => {
        modal.classList.add('hidden');
    }, 300);
}

// Закрытие модального окна при клике на оверлей вне карточки
document.getElementById('season-modal').addEventListener('click', function(e) {
    if (e.target === this) {
        closeSeasonModal();
    }
});

let fireworksInterval = null;

// Цветовые палитры для салютов по сезонам
const seasonPalettes = {
    1: ['#ff3333', '#3366ff'],             // 1. Красный / Синий
    2: ['#FFD700', '#ffffff'],             // 2. Желтый / Белый
    3: ['#111111', '#4B9CD3'],             // 3. Черный / Синий
    4: ['#4B9CD3', '#FFD700'],             // 4. Синий / Желтый
    5: ['#FFD700', '#ffffff', '#4B9CD3']   // (На всякий случай для 5)
};

// Функция запуска одной волны салюта
function triggerFireworks(seasonNum) {
    const winnerBox = document.querySelector('.winner-box');
    if (!winnerBox) return;

    // Создаем контейнер, если его еще нет
    let container = winnerBox.querySelector('.fireworks-container');
    if (!container) {
        container = document.createElement('div');
        container.className = 'fireworks-container';
        winnerBox.appendChild(container);
    }

    container.innerHTML = ''; // Очищаем старые искры
    const colors = seasonPalettes[seasonNum] || ['#FFD700', '#ffffff'];
    const particleCount = 64; // Количество искр в салюте

    for (let i = 0; i < particleCount; i++) {
        const particle = document.createElement('div');
        particle.className = 'firework-particle';
        
        // Случайный цвет из палитры сезона
        particle.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];

        // Вычисляем случайное направление разлета (в градусах и радиусе)
        const angle = (i / particleCount) * 360 + (Math.random() * 20 - 10);
        const velocity = 50 + Math.random() * 50; // Дальность разлета
        const rad = angle * (Math.PI / 180);
        
        const tx = Math.cos(rad) * velocity;
        const ty = Math.sin(rad) * velocity;

        particle.style.setProperty('--tx', `${tx}px`);
        particle.style.setProperty('--ty', `${ty}px`);

        container.appendChild(particle);

        // Запускаем анимацию
        setTimeout(() => {
            particle.classList.add('firework-animate');
        }, 20);
    }

    // Удаляем контейнер после завершения анимации
    setTimeout(() => {
        if (container) container.innerHTML = '';
    }, 900);
}

// Переписываем функцию открытия модального окна сезона (добавляем салют)
const originalOpenSeasonModal = window.openSeasonModal;
window.openSeasonModal = function(seasonNumber, winnerName, participantsArray) {
    // Вызываем оригинальную логику заполнения
    if (typeof originalOpenSeasonModal === 'function') {
        // Если функция была объявлена глобально, используем её
    }
    
    // Прямое заполнение данных окна
    const modal = document.getElementById('season-modal');
    const modalContent = modal.querySelector('.modal-card');
    
    document.getElementById('season-modal-number').textContent = `${seasonNumber} Сезон`;
    document.getElementById('season-modal-winner').textContent = winnerName;
    
    const participantsList = document.getElementById('season-modal-participants');
    participantsList.innerHTML = '';
    participantsArray.forEach(participant => {
        const li = document.createElement('li');
        li.textContent = participant;
        participantsList.appendChild(li);
    });

    modal.classList.remove('hidden');
    setTimeout(() => {
        modal.classList.remove('opacity-0');
        modalContent.classList.remove('scale-95');
    }, 10);

    // --- ЗАПУСК САЛЮТА ---
    // 1. Сразу при открытии
    triggerFireworks(seasonNumber);

    // 2. Повтор каждые 5 секунд
    clearInterval(fireworksInterval);
    fireworksInterval = setInterval(() => {
        triggerFireworks(seasonNumber);
    }, 5000);
};

// Переписываем функцию закрытия, чтобы остановить салют
const originalCloseSeasonModal = window.closeSeasonModal;
window.closeSeasonModal = function() {
    clearInterval(fireworksInterval); // Останавливаем таймер салюта
    
    const modal = document.getElementById('season-modal');
    const modalContent = modal.querySelector('.modal-card');
    
    modal.classList.add('opacity-0');
    modalContent.classList.add('scale-95');
    
    setTimeout(() => {
        modal.classList.add('hidden');
    }, 300);
};