const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');
const scoreElement = document.getElementById('score');
const highScoreElement = document.getElementById('high-score');
const startBtn = document.getElementById('start-btn');
const overlay = document.getElementById('overlay');
const overlayTitle = document.getElementById('overlay-title');

// Game constants
const GRID_SIZE = 20;
const TILE_COUNT = canvas.width / GRID_SIZE;
const GAME_SPEED = 100; // ms per frame

// Game State
let score = 0;
let highScore = localStorage.getItem('snakeHighScore') || 0;
let snake = [];
let food = { x: 0, y: 0 };
let dx = 0;
let dy = 0;
let gameLoopId;
let lastRenderTime = 0;
let isGameOver = false;
let isGameRunning = false;

// Initial Setup
highScoreElement.textContent = highScore;

function initGame() {
    snake = [
        { x: 10, y: 10 },
        { x: 10, y: 11 },
        { x: 10, y: 12 }
    ];
    score = 0;
    dx = 0;
    dy = -1; // Start moving up
    scoreElement.textContent = score;
    isGameOver = false;
    isGameRunning = true;
    placeFood();
    overlay.classList.add('hidden');
    lastRenderTime = 0;
    requestAnimationFrame(gameLoop);
}

function placeFood() {
    let validPosition = false;
    while (!validPosition) {
        food.x = Math.floor(Math.random() * TILE_COUNT);
        food.y = Math.floor(Math.random() * TILE_COUNT);
        
        // Ensure food doesn't spawn on snake
        validPosition = !snake.some(segment => segment.x === food.x && segment.y === food.y);
    }
}

function gameLoop(currentTime) {
    if (isGameOver) {
        showGameOver();
        return;
    }

    window.requestAnimationFrame(gameLoop);

    const secondsSinceLastRender = (currentTime - lastRenderTime) / 1000;
    if (secondsSinceLastRender < 1 / (1000 / GAME_SPEED)) return; // Control speed

    lastRenderTime = currentTime;

    update();
    draw();
}

function update() {
    if (!isGameRunning) return;

    const head = { x: snake[0].x + dx, y: snake[0].y + dy };

    // Check Wall Collision
    if (head.x < 0 || head.x >= TILE_COUNT || head.y < 0 || head.y >= TILE_COUNT) {
        isGameOver = true;
        return;
    }

    // Check Self Collision
    if (snake.some(segment => segment.x === head.x && segment.y === head.y)) {
        isGameOver = true;
        return;
    }

    snake.unshift(head); // Add new head

    // Check Food Collision
    if (head.x === food.x && head.y === food.y) {
        score += 10;
        scoreElement.textContent = score;
        if (score > highScore) {
            highScore = score;
            highScoreElement.textContent = highScore;
            localStorage.setItem('snakeHighScore', highScore);
        }
        placeFood();
        // Don't pop tail, so snake grows
    } else {
        snake.pop(); // Remove tail
    }
}

function draw() {
    // Clear canvas
    ctx.fillStyle = 'rgba(0, 0, 0, 0.8)'; // Slight transparency for trail effect? No, sticking to clean clear
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw Snake
    snake.forEach((segment, index) => {
        // Head
        if (index === 0) {
            ctx.fillStyle = '#ccff00';
            ctx.shadowBlur = 15;
            ctx.shadowColor = '#ccff00';
        } 
        // Body
        else {
            ctx.fillStyle = '#00ff88';
            ctx.shadowBlur = 5;
            ctx.shadowColor = '#00ff88';
        }
        
        ctx.fillRect(
            segment.x * GRID_SIZE + 1, 
            segment.y * GRID_SIZE + 1, 
            GRID_SIZE - 2, 
            GRID_SIZE - 2
        );
    });

    // Draw Food
    ctx.fillStyle = '#ff0055';
    ctx.shadowBlur = 15;
    ctx.shadowColor = '#ff0055';
    
    // Draw food as a circle
    ctx.beginPath();
    ctx.arc(
        food.x * GRID_SIZE + GRID_SIZE / 2, 
        food.y * GRID_SIZE + GRID_SIZE / 2, 
        GRID_SIZE / 2 - 2, 
        0, 
        Math.PI * 2
    );
    ctx.fill();
    
    // Reset shadow
    ctx.shadowBlur = 0;
}

function showGameOver() {
    overlay.classList.remove('hidden');
    overlayTitle.textContent = 'GAME OVER';
    startBtn.textContent = 'TRY AGAIN';
    isGameRunning = false;
}

// Input Handling
document.addEventListener('keydown', (e) => {
    // Prevent default scrolling for arrow keys
    if(["ArrowUp","ArrowDown","ArrowLeft","ArrowRight"].indexOf(e.code) > -1) {
        e.preventDefault();
    }

    if (!isGameRunning) return;

    switch (e.key) {
        case 'ArrowUp':
        case 'w':
        case 'W':
            if (dy !== 1) { dx = 0; dy = -1; }
            break;
        case 'ArrowDown':
        case 's':
        case 'S':
            if (dy !== -1) { dx = 0; dy = 1; }
            break;
        case 'ArrowLeft':
        case 'a':
        case 'A':
            if (dx !== 1) { dx = -1; dy = 0; }
            break;
        case 'ArrowRight':
        case 'd':
        case 'D':
            if (dx !== -1) { dx = 1; dy = 0; }
            break;
    }
});

startBtn.addEventListener('click', initGame);

// Initial draw to show empty grid
draw();
