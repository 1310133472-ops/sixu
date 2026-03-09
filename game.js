/**
 * COSMIC SNAKE - Core Engine
 */

const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreElement = document.getElementById('score');
const highScoreElement = document.getElementById('high-score');
const startBtn = document.getElementById('start-btn');
const restartBtn = document.getElementById('restart-btn');
const startOverlay = document.getElementById('start-overlay');
const gameOverOverlay = document.getElementById('game-over-overlay');
const headUrlInput = document.getElementById('head-url');
const foodUrlInput = document.getElementById('food-url');
const headFileInput = document.getElementById('head-file');
const foodFileInput = document.getElementById('food-file');

// Game constants
const GRID_SIZE = 20;
const TILE_COUNT = canvas.width / GRID_SIZE;
const BASE_SPEED = 100; // ms

// Game state
let snake = [{ x: 10, y: 10 }];
let food = { x: 15, y: 15 };
let dx = 0;
let dy = 0;
let nextDx = 1;
let nextDy = 0;
let score = 0;
let highScore = localStorage.getItem('snakeHighScore') || 0;
let gameLoop;
let isPlaying = false;

// Custom Assets
let headImage = new Image();
let foodImage = new Image();
let headLoaded = false;
let foodLoaded = false;

// Debug UI Elements
const headStatus = document.getElementById('head-status');
const foodStatus = document.getElementById('food-status');
const headPreview = document.getElementById('head-preview');
const foodPreview = document.getElementById('food-preview');

// Initial setup
function init() {
    snake = [
        { x: 10, y: 10 },
        { x: 9, y: 10 },
        { x: 8, y: 10 }
    ];
    dx = 0;
    dy = 0;
    nextDx = 1;
    nextDy = 0;
    score = 0;
    scoreElement.textContent = '000';
    spawnFood();
}

function spawnFood() {
    food = {
        x: Math.floor(Math.random() * TILE_COUNT),
        y: Math.floor(Math.random() * TILE_COUNT)
    };
    // Don't spawn food on snake body
    for (let part of snake) {
        if (part.x === food.x && part.y === food.y) {
            spawnFood();
            break;
        }
    }
}

function update() {
    dx = nextDx;
    dy = nextDy;

    const head = { x: snake[0].x + dx, y: snake[0].y + dy };

    // Wall collision
    if (head.x < 0 || head.x >= TILE_COUNT || head.y < 0 || head.y >= TILE_COUNT) {
        gameOver();
        return;
    }

    // Body collision
    for (let part of snake) {
        if (head.x === part.x && head.y === part.y) {
            gameOver();
            return;
        }
    }

    snake.unshift(head);

    // Eat food
    if (head.x === food.x && head.y === food.y) {
        score += 10;
        scoreElement.textContent = score.toString().padStart(3, '0');
        if (score > highScore) {
            highScore = score;
            highScoreElement.textContent = highScore.toString().padStart(3, '0');
            localStorage.setItem('snakeHighScore', highScore);
        }
        spawnFood();
    } else {
        snake.pop();
    }
}

function draw() {
    // Clear canvas
    ctx.fillStyle = '#0a0a0a';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw grid subtle
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.03)';
    ctx.lineWidth = 1;
    for (let i = 0; i <= TILE_COUNT; i++) {
        ctx.beginPath();
        ctx.moveTo(i * GRID_SIZE, 0);
        ctx.lineTo(i * GRID_SIZE, canvas.height);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, i * GRID_SIZE);
        ctx.lineTo(canvas.width, i * GRID_SIZE);
        ctx.stroke();
    }

    // Draw Food
    if (foodLoaded) {
        ctx.drawImage(foodImage, food.x * GRID_SIZE, food.y * GRID_SIZE, GRID_SIZE, GRID_SIZE);
    } else {
        ctx.fillStyle = '#ff3e3e';
        ctx.shadowBlur = 15;
        ctx.shadowColor = '#ff3e3e';
        ctx.beginPath();
        ctx.arc(
            food.x * GRID_SIZE + GRID_SIZE / 2,
            food.y * GRID_SIZE + GRID_SIZE / 2,
            GRID_SIZE / 2.5,
            0,
            Math.PI * 2
        );
        ctx.fill();
        ctx.shadowBlur = 0;
    }

    // Draw Snake
    snake.forEach((part, index) => {
        const isHead = index === 0;
        
        if (isHead) {
            if (headLoaded) {
                // Rotate head based on direction
                ctx.save();
                ctx.translate(part.x * GRID_SIZE + GRID_SIZE / 2, part.y * GRID_SIZE + GRID_SIZE / 2);
                let angle = 0;
                if (dx === 1) angle = 0;
                else if (dx === -1) angle = Math.PI;
                else if (dy === -1) angle = -Math.PI / 2;
                else if (dy === 1) angle = Math.PI / 2;
                ctx.rotate(angle);
                ctx.drawImage(headImage, -GRID_SIZE / 2, -GRID_SIZE / 2, GRID_SIZE, GRID_SIZE);
                ctx.restore();
            } else {
                ctx.fillStyle = '#00f2ff';
                ctx.shadowBlur = 20;
                ctx.shadowColor = '#00f2ff';
                ctx.fillRect(part.x * GRID_SIZE, part.y * GRID_SIZE, GRID_SIZE, GRID_SIZE);
                ctx.shadowBlur = 0;
            }
        } else {
            // Body parts
            const alpha = 1 - (index / snake.length) * 0.7;
            ctx.fillStyle = `rgba(0, 106, 255, ${alpha})`;
            const padding = 2;
            ctx.fillRect(
                part.x * GRID_SIZE + padding,
                part.y * GRID_SIZE + padding,
                GRID_SIZE - padding * 2,
                GRID_SIZE - padding * 2
            );
        }
    });
}

function gameLoopStep() {
    if (!isPlaying) return;
    update();
    draw();
    setTimeout(gameLoopStep, BASE_SPEED);
}

function startGame() {
    init();
    isPlaying = true;
    startOverlay.classList.add('hidden');
    gameOverOverlay.classList.add('hidden');
    gameLoopStep();
}

function gameOver() {
    isPlaying = false;
    gameOverOverlay.classList.remove('hidden');
}

// Input Handling
window.addEventListener('keydown', (e) => {
    switch (e.key) {
        case 'ArrowUp':
        case 'w':
        case 'W':
            if (dy !== 1) { nextDx = 0; nextDy = -1; }
            break;
        case 'ArrowDown':
        case 's':
        case 'S':
            if (dy !== -1) { nextDx = 0; nextDy = 1; }
            break;
        case 'ArrowLeft':
        case 'a':
        case 'A':
            if (dx !== 1) { nextDx = -1; nextDy = 0; }
            break;
        case 'ArrowRight':
        case 'd':
        case 'D':
            if (dx !== -1) { nextDx = 1; nextDy = 0; }
            break;
    }
});

startBtn.addEventListener('click', startGame);
restartBtn.addEventListener('click', startGame);

// Asset customization helpers
function updateAssetStatus(type, loaded, source = '') {
    const status = (type === 'head') ? headStatus : foodStatus;
    const preview = (type === 'head') ? headPreview : foodPreview;
    
    if (loaded) {
        status.textContent = 'Custom';
        status.classList.add('active');
        preview.style.backgroundImage = `url(${source})`;
        preview.classList.add('visible');
    } else {
        status.textContent = 'Default';
        status.classList.remove('active');
        preview.classList.remove('visible');
    }
}

function processImage(source, type) {
    const img = new Image();
    img.onload = () => {
        if (type === 'head') {
            headImage = img;
            headLoaded = true;
        } else {
            foodImage = img;
            foodLoaded = true;
        }
        updateAssetStatus(type, true, source);
        console.log(`${type} image loaded successfully`);
        draw();
    };
    img.onerror = () => {
        if (type === 'head') headLoaded = false;
        else foodLoaded = false;
        updateAssetStatus(type, false);
        alert(`${type === 'head' ? '蛇头' : '食物'}图片加载失败，请换一张试试！`);
    };
    img.src = source;
}

// URL Listeners
headUrlInput.addEventListener('change', (e) => {
    const url = e.target.value.trim();
    if (url) processImage(url, 'head');
    else { headLoaded = false; updateAssetStatus('head', false); draw(); }
});

foodUrlInput.addEventListener('change', (e) => {
    const url = e.target.value.trim();
    if (url) processImage(url, 'food');
    else { foodLoaded = false; updateAssetStatus('food', false); draw(); }
});

// File Listeners
function handleFileSelect(event, type) {
    const file = event.target.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = (e) => processImage(e.target.result, type);
        reader.readAsDataURL(file);
    }
}

headFileInput.addEventListener('change', (e) => handleFileSelect(e, 'head'));
foodFileInput.addEventListener('change', (e) => handleFileSelect(e, 'food'));

// Initial draw
init();
draw();
