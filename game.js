// Game constants
const GRID_SIZE = 20;
const CELL_SIZE = 20;
const PACMAN_SPEED = 150; // ms
const GHOST_SPEED = 200; // ms

// Game state
let score = 0;
let lives = 3;
let gameBoard = [];
let pacmanPosition = { x: 1, y: 1 };
let ghosts = [
    { x: 18, y: 18, color: 'red' }
];
let gameInterval;
let ghostInterval;
let gameStarted = false;

// Initialize maze layout (1 for walls, 0 for paths)
const mazeLayout = [
    [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
    [1,0,0,0,0,0,1,0,0,0,0,0,0,1,0,0,0,0,0,1],
    [1,0,1,1,1,0,1,0,1,1,1,1,0,1,0,1,1,1,0,1],
    [1,0,0,0,1,0,0,0,0,0,0,0,0,0,0,1,0,0,0,1],
    [1,1,1,0,1,1,1,0,1,1,1,1,0,1,1,1,0,1,1,1],
    [1,0,0,0,0,0,0,0,1,0,0,1,0,0,0,0,0,0,0,1],
    [1,0,1,1,1,1,1,0,1,0,0,1,0,1,1,1,1,1,0,1],
    [1,0,0,0,0,0,1,0,1,0,0,1,0,1,0,0,0,0,0,1],
    [1,1,1,1,1,0,1,0,1,0,0,1,0,1,0,1,1,1,1,1],
    [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
    [1,0,1,1,1,1,1,0,1,1,1,1,0,1,1,1,1,1,0,1],
    [1,0,0,0,0,0,1,0,0,0,0,0,0,1,0,0,0,0,0,1],
    [1,1,1,1,1,0,1,1,1,0,0,1,1,1,0,1,1,1,1,1],
    [1,0,0,0,0,0,0,0,1,0,0,1,0,0,0,0,0,0,0,1],
    [1,0,1,1,1,1,1,0,1,0,0,1,0,1,1,1,1,1,0,1],
    [1,0,0,0,1,0,0,0,0,0,0,0,0,0,0,1,0,0,0,1],
    [1,1,1,0,1,0,1,1,1,1,1,1,1,1,0,1,0,1,1,1],
    [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
    [1,0,1,1,1,1,1,0,1,1,1,1,0,1,1,1,1,1,0,1],
    [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1]
];

// Initialize the game
function initGame() {
    const gameBoard = document.getElementById('game-board');
    gameBoard.innerHTML = '';
    score = 0;
    lives = 3;
    updateScore();
    updateLives();

    // Reset positions
    pacmanPosition = { x: 1, y: 1 };
    ghosts = [
        { x: 18, y: 18, color: 'red' }
    ];

    // Create game board
    for (let y = 0; y < GRID_SIZE; y++) {
        for (let x = 0; x < GRID_SIZE; x++) {
            const cell = document.createElement('div');
            cell.style.width = CELL_SIZE + 'px';
            cell.style.height = CELL_SIZE + 'px';
            
            if (mazeLayout[y][x] === 1) {
                cell.classList.add('wall');
            } else {
                if (!(x === pacmanPosition.x && y === pacmanPosition.y)) {
                    cell.classList.add('dot');
                }
            }
            
            gameBoard.appendChild(cell);
        }
    }

    // Add Pac-Man and Ghosts
    placePacman();
    placeGhosts();

    if (gameStarted) {
        // Start game loops only if game is started
        startGameLoop();
    }
}

function placePacman() {
    const cells = document.getElementById('game-board').children;
    const index = pacmanPosition.y * GRID_SIZE + pacmanPosition.x;
    cells[index].classList.add('pacman');
}

function placeGhosts() {
    const cells = document.getElementById('game-board').children;
    ghosts.forEach(ghost => {
        const index = ghost.y * GRID_SIZE + ghost.x;
        cells[index].classList.add('ghost', ghost.color);
    });
}

function updateScore() {
    document.getElementById('score').textContent = score;
}

function updateLives() {
    document.getElementById('lives').textContent = lives;
}

function movePacman(dx, dy) {
    const newX = pacmanPosition.x + dx;
    const newY = pacmanPosition.y + dy;

    if (newX >= 0 && newX < GRID_SIZE && newY >= 0 && newY < GRID_SIZE && 
        mazeLayout[newY][newX] !== 1) {
        const cells = document.getElementById('game-board').children;
        
        // Remove Pac-Man from current position
        cells[pacmanPosition.y * GRID_SIZE + pacmanPosition.x].classList.remove('pacman');
        
        // Update position
        pacmanPosition.x = newX;
        pacmanPosition.y = newY;
        
        // Add Pac-Man to new position
        const newCell = cells[newY * GRID_SIZE + newX];
        newCell.classList.add('pacman');
        
        // Check if dot was collected
        if (newCell.classList.contains('dot')) {
            newCell.classList.remove('dot');
            score += 10;
            updateScore();
        }

        // Check collision with ghost
        checkGhostCollision();
    }
}

function moveGhosts() {
    const cells = document.getElementById('game-board').children;
    
    ghosts.forEach(ghost => {
        // Remove ghost from current position
        cells[ghost.y * GRID_SIZE + ghost.x].classList.remove('ghost', ghost.color);
        
        // Simple ghost AI: Move towards Pac-Man
        const dx = Math.sign(pacmanPosition.x - ghost.x);
        const dy = Math.sign(pacmanPosition.y - ghost.y);
        
        let newX = ghost.x;
        let newY = ghost.y;

        // Try horizontal movement first
        if (dx !== 0 && mazeLayout[ghost.y][ghost.x + dx] !== 1) {
            newX += dx;
        }
        // If horizontal movement is blocked, try vertical
        else if (dy !== 0 && mazeLayout[ghost.y + dy][ghost.x] !== 1) {
            newY += dy;
        }

        // Update position
        ghost.x = newX;
        ghost.y = newY;
        
        // Add ghost to new position
        cells[ghost.y * GRID_SIZE + ghost.x].classList.add('ghost', ghost.color);
    });
    
    // Check collision with Pac-Man
    checkGhostCollision();
}

function checkGhostCollision() {
    const collision = ghosts.some(ghost => 
        ghost.x === pacmanPosition.x && ghost.y === pacmanPosition.y
    );

    if (collision) {
        lives--;
        updateLives();
        
        if (lives <= 0) {
            alert('Game Over!');
            gameStarted = false;
            document.getElementById('start-button').disabled = false;
            return;
        }

        // Reset positions
        pacmanPosition = { x: 1, y: 1 };
        ghosts = [
            { x: 18, y: 18, color: 'red' },
            { x: 18, y: 1, color: 'pink' },
            { x: 1, y: 18, color: 'cyan' }
        ];
        
        const cells = document.getElementById('game-board').children;
        cells.forEach(cell => cell.classList.remove('pacman', 'ghost', 'red'));
        placePacman();
        placeGhosts();
    }
}

function startGameLoop() {
    // Clear any existing intervals
    if (gameInterval) clearInterval(gameInterval);
    if (ghostInterval) clearInterval(ghostInterval);
    
    // Only start intervals if the game is started
    if (gameStarted) {
        // Start movement intervals
        ghostInterval = setInterval(moveGhosts, GHOST_SPEED);
        console.log('Game loops started'); // Debug log
    }
}

// Handle keyboard input
document.addEventListener('keydown', (event) => {
    switch(event.key) {
        case 'ArrowUp':
            movePacman(0, -1);
            break;
        case 'ArrowDown':
            movePacman(0, 1);
            break;
        case 'ArrowLeft':
            movePacman(-1, 0);
            break;
        case 'ArrowRight':
            movePacman(1, 0);
            break;
    }
});

// Initialize the game board when the page loads
window.onload = function() {
    // Initial setup
    initGame();
    
    const startButton = document.getElementById('start-button');
    startButton.addEventListener('click', () => {
        if (!gameStarted) {
            gameStarted = true;
            startButton.disabled = true;
            // Clear the board and restart
            initGame();
            // Explicitly start the game loop
            startGameLoop();
        }
    });
};

// Handle keyboard input
document.addEventListener('keydown', (event) => {
    if (!gameStarted) return;
    
    switch(event.key) {
        case 'ArrowUp':
        case 'w':
            movePacman(0, -1);
            break;
        case 'ArrowDown':
        case 's':
            movePacman(0, 1);
            break;
        case 'ArrowLeft':
        case 'a':
            movePacman(-1, 0);
            break;
        case 'ArrowRight':
        case 'd':
            movePacman(1, 0);
            break;
    }
    
    // Debug log for movement
    console.log('Pacman position:', pacmanPosition);
});