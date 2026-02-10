// Flappy Bird Clone
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreDisplay = document.getElementById('score');
const startScreen = document.getElementById('start-screen');

// Game settings
canvas.width = 400;
canvas.height = 600;
const GRAVITY = 0.5;
const JUMP = -8;
const PIPE_SPEED = 3;
const PIPE_GAP = 150;
const PIPE_WIDTH = 60;

// Game state
let bird = {
    x: 80,
    y: 300,
    width: 30,
    height: 30,
    velocity: 0
};

let pipes = [];
let score = 0;
let gameRunning = false;
let animationId;

// Bird color
const birdColor = '#f4d03f';

// Draw bird
function drawBird() {
    ctx.fillStyle = birdColor;
    ctx.fillRect(bird.x, bird.y, bird.width, bird.height);
    
    // Eye
    ctx.fillStyle = 'white';
    ctx.fillRect(bird.x + 20, bird.y + 5, 8, 8);
    ctx.fillStyle = 'black';
    ctx.fillRect(bird.x + 24, bird.y + 7, 3, 3);
    
    // Beak
    ctx.fillStyle = '#e74c3c';
    ctx.fillRect(bird.x + 28, bird.y + 18, 10, 6);
}

// Create new pipe
function createPipe() {
    const minHeight = 50;
    const maxHeight = canvas.height - PIPE_GAP - minHeight;
    const topHeight = Math.random() * (maxHeight - minHeight) + minHeight;
    
    pipes.push({
        x: canvas.width,
        topHeight: topHeight,
        passed: false
    });
}

// Draw pipes
function drawPipes() {
    ctx.fillStyle = '#27ae60';
    
    pipes.forEach(pipe => {
        // Top pipe
        ctx.fillRect(pipe.x, 0, PIPE_WIDTH, pipe.topHeight);
        
        // Bottom pipe
        ctx.fillRect(pipe.x, pipe.topHeight + PIPE_GAP, PIPE_WIDTH, canvas.height - pipe.topHeight - PIPE_GAP);
        
        // Pipe caps
        ctx.fillStyle = '#1e8449';
        ctx.fillRect(pipe.x - 2, pipe.topHeight - 20, PIPE_WIDTH + 4, 20);
        ctx.fillRect(pipe.x - 2, pipe.topHeight + PIPE_GAP, PIPE_WIDTH + 4, 20);
        ctx.fillStyle = '#27ae60';
    });
}

// Update pipes
function updatePipes() {
    pipes.forEach((pipe, index) => {
        pipe.x -= PIPE_SPEED;
        
        // Remove off-screen pipes
        if (pipe.x + PIPE_WIDTH < 0) {
            pipes.splice(index, 1);
        }
        
        // Score point
        if (!pipe.passed && pipe.x + PIPE_WIDTH < bird.x) {
            score++;
            scoreDisplay.textContent = 'Score: ' + score;
            pipe.passed = true;
        }
    });
}

// Check collisions
function checkCollision() {
    // Ground collision
    if (bird.y + bird.height >= canvas.height) {
        return true;
    }
    
    // Ceiling collision
    if (bird.y <= 0) {
        return true;
    }
    
    // Pipe collision
    for (let pipe of pipes) {
        if (
            bird.x < pipe.x + PIPE_WIDTH &&
            bird.x + bird.width > pipe.x &&
            (bird.y < pipe.topHeight || bird.y + bird.height > pipe.topHeight + PIPE_GAP)
        ) {
            return true;
        }
    }
    
    return false;
}

// Jump
function jump() {
    bird.velocity = JUMP;
}

// Reset game
function resetGame() {
    bird.y = 300;
    bird.velocity = 0;
    pipes = [];
    score = 0;
    scoreDisplay.textContent = 'Score: 0';
}

// Game over
function gameOver() {
    gameRunning = false;
    cancelAnimationFrame(animationId);
    startScreen.textContent = 'Game Over! Score: ' + score + '\nClick to Restart';
    startScreen.style.display = 'block';
}

// Game loop
function gameLoop() {
    // Clear canvas
    ctx.fillStyle = '#70c5ce';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Draw ground
    ctx.fillStyle = '#8b4513';
    ctx.fillRect(0, canvas.height - 20, canvas.width, 20);
    
    if (gameRunning) {
        // Update bird
        bird.velocity += GRAVITY;
        bird.y += bird.velocity;
        
        // Update pipes
        if (Math.random() < 0.015) {
            createPipe();
        }
        updatePipes();
        
        // Check collision
        if (checkCollision()) {
            gameOver();
            return;
        }
    }
    
    // Draw everything
    drawPipes();
    drawBird();
    
    if (gameRunning) {
        animationId = requestAnimationFrame(gameLoop);
    }
}

// Event listeners
canvas.addEventListener('click', () => {
    if (!gameRunning) {
        if (startScreen.textContent.includes('Game Over')) {
            resetGame();
        }
        gameRunning = true;
        startScreen.style.display = 'none';
        gameLoop();
    }
    jump();
});

document.addEventListener('keydown', (e) => {
    if (e.code === 'Space') {
        e.preventDefault();
        if (!gameRunning) {
            if (startScreen.textContent.includes('Game Over')) {
                resetGame();
            }
            gameRunning = true;
            startScreen.style.display = 'none';
            gameLoop();
        }
        jump();
    }
});
