// Canvas setup
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
canvas.width = 800;
canvas.height = 600;

// Game state
const game = {
    running: false,
    paused: false,
    score: 0,
    lives: 3,
    level: 1,
    animationId: null
};

// Player
const player = {
    x: canvas.width / 2 - 20,
    y: canvas.height - 60,
    width: 40,
    height: 30,
    speed: 5,
    bullets: [],
    bulletSpeed: 7,
    bulletCooldown: 0,
    bulletCooldownTime: 20
};

// Aliens
const alienConfig = {
    rows: 5,
    cols: 11,
    width: 30,
    height: 25,
    padding: 10,
    offsetTop: 80,
    offsetLeft: 70,
    speed: 1,
    direction: 1,
    dropDistance: 20,
    shootChance: 0.001
};

let aliens = [];
let alienBullets = [];

// Shields
const shieldConfig = {
    width: 80,
    height: 60,
    count: 4,
    y: canvas.height - 150
};

let shields = [];

// Controls
const keys = {
    left: false,
    right: false,
    space: false
};

// Initialize game
function init() {
    game.running = true;
    game.paused = false;
    game.score = 0;
    game.lives = 3;
    game.level = 1;

    player.x = canvas.width / 2 - 20;
    player.y = canvas.height - 60;
    player.bullets = [];
    player.bulletCooldown = 0;

    createAliens();
    createShields();
    updateUI();
    hideAllMessages();

    if (game.animationId) {
        cancelAnimationFrame(game.animationId);
    }
    gameLoop();
}

// Create aliens
function createAliens() {
    aliens = [];
    const startY = alienConfig.offsetTop;

    for (let row = 0; row < alienConfig.rows; row++) {
        for (let col = 0; col < alienConfig.cols; col++) {
            aliens.push({
                x: alienConfig.offsetLeft + col * (alienConfig.width + alienConfig.padding),
                y: startY + row * (alienConfig.height + alienConfig.padding),
                width: alienConfig.width,
                height: alienConfig.height,
                alive: true,
                type: row < 1 ? 3 : row < 3 ? 2 : 1 // Different alien types for different point values
            });
        }
    }
    alienBullets = [];
}

// Create shields
function createShields() {
    shields = [];
    const spacing = canvas.width / (shieldConfig.count + 1);

    for (let i = 0; i < shieldConfig.count; i++) {
        const shield = {
            x: spacing * (i + 1) - shieldConfig.width / 2,
            y: shieldConfig.y,
            width: shieldConfig.width,
            height: shieldConfig.height,
            blocks: []
        };

        // Create shield blocks (8x8 grid)
        const blockWidth = shieldConfig.width / 8;
        const blockHeight = shieldConfig.height / 8;

        for (let row = 0; row < 8; row++) {
            for (let col = 0; col < 8; col++) {
                // Create classic shield shape
                if ((row < 6) || (row >= 6 && (col < 2 || col > 5))) {
                    shield.blocks.push({
                        x: shield.x + col * blockWidth,
                        y: shield.y + row * blockHeight,
                        width: blockWidth,
                        height: blockHeight,
                        alive: true
                    });
                }
            }
        }

        shields.push(shield);
    }
}

// Update game
function update() {
    if (!game.running || game.paused) return;

    // Update player
    if (keys.left && player.x > 0) {
        player.x -= player.speed;
    }
    if (keys.right && player.x < canvas.width - player.width) {
        player.x += player.speed;
    }

    // Player shooting
    if (keys.space && player.bulletCooldown === 0) {
        player.bullets.push({
            x: player.x + player.width / 2 - 2,
            y: player.y,
            width: 4,
            height: 15,
            speed: player.bulletSpeed
        });
        player.bulletCooldown = player.bulletCooldownTime;
    }

    if (player.bulletCooldown > 0) {
        player.bulletCooldown--;
    }

    // Update player bullets
    player.bullets = player.bullets.filter(bullet => {
        bullet.y -= bullet.speed;
        return bullet.y > 0;
    });

    // Update alien bullets
    alienBullets = alienBullets.filter(bullet => {
        bullet.y += bullet.speed;
        return bullet.y < canvas.height;
    });

    // Update aliens
    updateAliens();

    // Alien shooting
    aliensShoot();

    // Check collisions
    checkCollisions();

    // Check win/lose conditions
    checkGameState();
}

// Update aliens movement
function updateAliens() {
    let shouldDrop = false;
    const speed = alienConfig.speed + (game.level - 1) * 0.3;

    // Check if any alien hits the edge
    for (let alien of aliens) {
        if (!alien.alive) continue;

        if ((alienConfig.direction > 0 && alien.x + alien.width >= canvas.width - 10) ||
            (alienConfig.direction < 0 && alien.x <= 10)) {
            shouldDrop = true;
            break;
        }
    }

    // Move aliens
    for (let alien of aliens) {
        if (!alien.alive) continue;

        if (shouldDrop) {
            alien.y += alienConfig.dropDistance;
        } else {
            alien.x += alienConfig.direction * speed;
        }
    }

    // Change direction if dropped
    if (shouldDrop) {
        alienConfig.direction *= -1;
    }
}

// Aliens shoot
function aliensShoot() {
    const aliveAliens = aliens.filter(a => a.alive);

    for (let alien of aliveAliens) {
        // Check if this is the bottom-most alien in its column
        const aliensBelow = aliveAliens.filter(a =>
            Math.abs(a.x - alien.x) < 5 && a.y > alien.y
        );

        if (aliensBelow.length === 0 && Math.random() < alienConfig.shootChance * (1 + game.level * 0.2)) {
            alienBullets.push({
                x: alien.x + alien.width / 2 - 2,
                y: alien.y + alien.height,
                width: 4,
                height: 15,
                speed: 4 + game.level * 0.5
            });
        }
    }
}

// Check collisions
function checkCollisions() {
    // Player bullets vs aliens
    for (let i = player.bullets.length - 1; i >= 0; i--) {
        const bullet = player.bullets[i];

        for (let j = aliens.length - 1; j >= 0; j--) {
            const alien = aliens[j];

            if (alien.alive && isColliding(bullet, alien)) {
                alien.alive = false;
                player.bullets.splice(i, 1);
                game.score += alien.type * 10;
                updateUI();
                break;
            }
        }
    }

    // Player bullets vs shields
    for (let i = player.bullets.length - 1; i >= 0; i--) {
        const bullet = player.bullets[i];

        for (let shield of shields) {
            for (let j = shield.blocks.length - 1; j >= 0; j--) {
                const block = shield.blocks[j];

                if (block.alive && isColliding(bullet, block)) {
                    block.alive = false;
                    player.bullets.splice(i, 1);
                    break;
                }
            }
        }
    }

    // Alien bullets vs player
    for (let i = alienBullets.length - 1; i >= 0; i--) {
        const bullet = alienBullets[i];

        if (isColliding(bullet, player)) {
            alienBullets.splice(i, 1);
            game.lives--;
            updateUI();

            if (game.lives <= 0) {
                gameOver();
            }
        }
    }

    // Alien bullets vs shields
    for (let i = alienBullets.length - 1; i >= 0; i--) {
        const bullet = alienBullets[i];

        for (let shield of shields) {
            for (let j = shield.blocks.length - 1; j >= 0; j--) {
                const block = shield.blocks[j];

                if (block.alive && isColliding(bullet, block)) {
                    block.alive = false;
                    alienBullets.splice(i, 1);
                    break;
                }
            }
        }
    }

    // Aliens vs player (game over if aliens reach player)
    for (let alien of aliens) {
        if (alien.alive && alien.y + alien.height >= player.y) {
            game.lives = 0;
            gameOver();
            return;
        }
    }
}

// Collision detection helper
function isColliding(rect1, rect2) {
    return rect1.x < rect2.x + rect2.width &&
           rect1.x + rect1.width > rect2.x &&
           rect1.y < rect2.y + rect2.height &&
           rect1.y + rect1.height > rect2.y;
}

// Check game state
function checkGameState() {
    const aliveAliens = aliens.filter(a => a.alive);

    if (aliveAliens.length === 0) {
        levelComplete();
    }
}

// Level complete
function levelComplete() {
    game.running = false;
    document.getElementById('winScore').textContent = game.score;
    document.getElementById('gameWon').classList.remove('hidden');
}

// Game over
function gameOver() {
    game.running = false;
    document.getElementById('finalScore').textContent = game.score;
    document.getElementById('gameOver').classList.remove('hidden');
}

// Draw everything
function draw() {
    // Clear canvas
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw stars background
    drawStars();

    // Draw shields
    for (let shield of shields) {
        for (let block of shield.blocks) {
            if (block.alive) {
                ctx.fillStyle = '#00ff00';
                ctx.fillRect(block.x, block.y, block.width, block.height);
            }
        }
    }

    // Draw player
    drawPlayer();

    // Draw aliens
    drawAliens();

    // Draw bullets
    ctx.fillStyle = '#ffff00';
    for (let bullet of player.bullets) {
        ctx.fillRect(bullet.x, bullet.y, bullet.width, bullet.height);
    }

    ctx.fillStyle = '#ff0000';
    for (let bullet of alienBullets) {
        ctx.fillRect(bullet.x, bullet.y, bullet.width, bullet.height);
    }
}

// Draw player
function drawPlayer() {
    ctx.fillStyle = '#00ff00';

    // Draw spaceship shape
    ctx.beginPath();
    // Main body
    ctx.fillRect(player.x + 5, player.y + 20, 30, 10);
    // Cockpit
    ctx.fillRect(player.x + 15, player.y + 10, 10, 10);
    // Gun
    ctx.fillRect(player.x + 18, player.y, 4, 10);
    // Wings
    ctx.fillRect(player.x, player.y + 25, 5, 5);
    ctx.fillRect(player.x + 35, player.y + 25, 5, 5);
}

// Draw aliens
function drawAliens() {
    for (let alien of aliens) {
        if (!alien.alive) continue;

        // Different colors for different types
        if (alien.type === 3) {
            ctx.fillStyle = '#ff0000';
        } else if (alien.type === 2) {
            ctx.fillStyle = '#ff00ff';
        } else {
            ctx.fillStyle = '#00ffff';
        }

        // Draw alien shape (simple pixel art style)
        const x = alien.x;
        const y = alien.y;
        const w = alien.width / 6;
        const h = alien.height / 5;

        // Antennae
        ctx.fillRect(x + w, y, w, h);
        ctx.fillRect(x + w * 4, y, w, h);

        // Head
        ctx.fillRect(x + w, y + h, w * 4, h);

        // Eyes
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(x + w * 1.5, y + h * 1.5, w * 0.8, h * 0.8);
        ctx.fillRect(x + w * 3.5, y + h * 1.5, w * 0.8, h * 0.8);

        // Body
        if (alien.type === 3) {
            ctx.fillStyle = '#ff0000';
        } else if (alien.type === 2) {
            ctx.fillStyle = '#ff00ff';
        } else {
            ctx.fillStyle = '#00ffff';
        }
        ctx.fillRect(x, y + h * 2, w * 6, h * 2);

        // Arms
        ctx.fillRect(x, y + h * 3, w, h * 2);
        ctx.fillRect(x + w * 5, y + h * 3, w, h * 2);
    }
}

// Draw stars background
let stars = [];
function initStars() {
    for (let i = 0; i < 100; i++) {
        stars.push({
            x: Math.random() * canvas.width,
            y: Math.random() * canvas.height,
            size: Math.random() * 2
        });
    }
}

function drawStars() {
    ctx.fillStyle = '#ffffff';
    for (let star of stars) {
        ctx.fillRect(star.x, star.y, star.size, star.size);
    }
}

// Update UI
function updateUI() {
    document.getElementById('score').textContent = game.score;
    document.getElementById('lives').textContent = game.lives;
    document.getElementById('level').textContent = game.level;
}

// Hide all messages
function hideAllMessages() {
    document.getElementById('gameOver').classList.add('hidden');
    document.getElementById('gameWon').classList.add('hidden');
    document.getElementById('pauseMessage').classList.add('hidden');
}

// Game loop
function gameLoop() {
    update();
    draw();
    game.animationId = requestAnimationFrame(gameLoop);
}

// Event listeners
document.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') keys.left = true;
    if (e.key === 'ArrowRight') keys.right = true;
    if (e.key === ' ') {
        e.preventDefault();
        keys.space = true;
    }
    if (e.key === 'p' || e.key === 'P') {
        if (game.running) {
            game.paused = !game.paused;
            if (game.paused) {
                document.getElementById('pauseMessage').classList.remove('hidden');
            } else {
                document.getElementById('pauseMessage').classList.add('hidden');
            }
        }
    }
});

document.addEventListener('keyup', (e) => {
    if (e.key === 'ArrowLeft') keys.left = false;
    if (e.key === 'ArrowRight') keys.right = false;
    if (e.key === ' ') keys.space = false;
});

document.getElementById('restartBtn').addEventListener('click', () => {
    init();
});

document.getElementById('nextLevelBtn').addEventListener('click', () => {
    game.level++;
    alienConfig.shootChance = 0.001 * game.level;
    init();
});

// Start game
initStars();
init();
