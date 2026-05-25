const canvas = document.getElementById('drawingCanvas');
const ctx = canvas.getContext('2d', { willReadFrequently: true });
const undoBtn = document.getElementById('undoBtn');
const redoBtn = document.getElementById('redoBtn');
const clearBtn = document.getElementById('clearBtn');

let isDrawing = false;

// Стеки для истории
let undoStack = [];
let redoStack = [];

// Настройка канваса
function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    
    // Белый фон по умолчанию
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Настройки кисти
    ctx.strokeStyle = '#000000'; // Черный цвет
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    if (undoStack.length === 0) {
        saveState(); // Сохраняем пустой холст как первое состояние
    } else {
        redraw(); // Восстанавливаем рисунок при изменении ориентации
    }
}

window.addEventListener('resize', resizeCanvas);

// Управление историей
function saveState() {
    undoStack.push(canvas.toDataURL());
    redoStack = []; // Очищаем стек возврата при новом действии
    updateButtons();
}

function updateButtons() {
    undoBtn.disabled = undoStack.length <= 1;
    redoBtn.disabled = redoStack.length === 0;
}

undoBtn.addEventListener('click', () => {
    if (undoStack.length > 1) {
        redoStack.push(undoStack.pop());
        redraw();
        updateButtons();
    }
});

redoBtn.addEventListener('click', () => {
    if (redoStack.length > 0) {
        undoStack.push(redoStack.pop());
        redraw();
        updateButtons();
    }
});

clearBtn.addEventListener('click', () => {
    if (confirm('Вы уверены, что хотите очистить холст?')) {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        ctx.strokeStyle = '#000000';
        ctx.lineWidth = 4;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        
        saveState();
    }
});

function redraw() {
    if (undoStack.length === 0) return;
    
    const img = new Image();
    img.src = undoStack[undoStack.length - 1];
    img.onload = () => {
        // Очищаем и рисуем
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0);
        // Восстанавливаем настройки кисти после перерисовки, 
        // так как изменение размеров или другие действия могли их сбросить
        ctx.strokeStyle = '#000000';
        ctx.lineWidth = 4;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
    };
}

// Логика рисования
function startDrawing(e) {
    isDrawing = true;
    const pos = getPos(e);
    
    ctx.beginPath();
    ctx.moveTo(pos.x, pos.y);
    
    // Рисуем точку при касании без движения
    ctx.lineTo(pos.x, pos.y);
    ctx.stroke();
    
    if (e.cancelable) {
        e.preventDefault();
    }
}

function draw(e) {
    if (!isDrawing) return;
    const pos = getPos(e);
    
    ctx.lineTo(pos.x, pos.y);
    ctx.stroke();
    
    if (e.cancelable) {
        e.preventDefault();
    }
}

function stopDrawing(e) {
    if (isDrawing) {
        ctx.closePath();
        isDrawing = false;
        saveState();
    }
}

function getPos(e) {
    let clientX, clientY;
    if (e.touches && e.touches.length > 0) {
        clientX = e.touches[0].clientX;
        clientY = e.touches[0].clientY;
    } else if (e.changedTouches && e.changedTouches.length > 0) {
        clientX = e.changedTouches[0].clientX;
        clientY = e.changedTouches[0].clientY;
    } else {
        clientX = e.clientX;
        clientY = e.clientY;
    }
    return { x: clientX, y: clientY };
}

// События для сенсорных экранов (Android/iOS)
canvas.addEventListener('touchstart', startDrawing, { passive: false });
canvas.addEventListener('touchmove', draw, { passive: false });
canvas.addEventListener('touchend', stopDrawing);
canvas.addEventListener('touchcancel', stopDrawing);

// События для мыши (ПК для тестирования)
canvas.addEventListener('mousedown', startDrawing);
canvas.addEventListener('mousemove', draw);
canvas.addEventListener('mouseup', stopDrawing);
canvas.addEventListener('mouseout', stopDrawing);

// Инициализация
resizeCanvas();
