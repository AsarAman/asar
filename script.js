const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const levelDisplay = document.getElementById('levelDisplay');
const scoreDisplay = document.getElementById('scoreDisplay');
const speedDisplay = document.getElementById('speedDisplay');
const startButton = document.getElementById('startButton');
const resetButton = document.getElementById('resetButton');

const gridSize = 24;
const tileCount = canvas.width / gridSize;
const levels = [
  { speed: 5, foodTarget: 5, obstacles: [] },
  { speed: 7, foodTarget: 10, obstacles: [{ x: 8, y: 8 }, { x: 11, y: 14 }] },
  { speed: 9, foodTarget: 15, obstacles: [{ x: 5, y: 5 }, { x: 5, y: 14 }, { x: 13, y: 9 }] },
  { speed: 11, foodTarget: 25, obstacles: [{ x: 6, y: 6 }, { x: 13, y: 6 }, { x: 6, y: 13 }, { x: 13, y: 13 }] },
];

let snake = [{ x: 12, y: 12 }];
let velocity = { x: 0, y: 0 };
let food = { x: 5, y: 5 };
let score = 0;
let currentLevel = 1;
let foodEaten = 0;
let gameActive = false;
let frameCount = 0;
let animationId;
let lastMoveTime = 0;

function randomGridPosition() {
  return {
    x: Math.floor(Math.random() * tileCount),
    y: Math.floor(Math.random() * tileCount),
  };
}

function placeFood() {
  let position;
  do {
    position = randomGridPosition();
  } while (snake.some(segment => segment.x === position.x && segment.y === position.y)
    || getCurrentObstacles().some(obstacle => obstacle.x === position.x && obstacle.y === position.y));
  food = position;
}

function getCurrentObstacles() {
  return levels[currentLevel - 1].obstacles || [];
}

function resetGame() {
  snake = [{ x: 12, y: 12 }];
  velocity = { x: 0, y: 0 };
  score = 0;
  currentLevel = 1;
  foodEaten = 0;
  gameActive = false;
  placeFood();
  updateStats();
  draw();
}

function updateStats() {
  levelDisplay.textContent = currentLevel;
  scoreDisplay.textContent = score;
  speedDisplay.textContent = levels[currentLevel - 1].speed;
}

function expandSnake() {
  snake.push({ ...snake[snake.length - 1] });
}

function gameOver() {
  gameActive = false;
  cancelAnimationFrame(animationId);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.75)';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = '#f97316';
  ctx.font = '28px Inter, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Game Over', canvas.width / 2, canvas.height / 2 - 20);
  ctx.font = '18px Inter, sans-serif';
  ctx.fillText('Press Start to try again', canvas.width / 2, canvas.height / 2 + 20);
}

function checkCollision(head) {
  const hitWall = head.x < 0 || head.x >= tileCount || head.y < 0 || head.y >= tileCount;
  const hitSelf = snake.slice(1).some(segment => segment.x === head.x && segment.y === head.y);
  const hitObstacle = getCurrentObstacles().some(obstacle => obstacle.x === head.x && obstacle.y === head.y);
  return hitWall || hitSelf || hitObstacle;
}

function processLevelUp() {
  const levelRule = levels[currentLevel - 1];
  if (foodEaten >= levelRule.foodTarget && currentLevel < levels.length) {
    currentLevel += 1;
    foodEaten = 0;
    updateStats();
    placeFood();
  }
}

function update() {
  if (!gameActive) return;

  const head = { x: snake[0].x + velocity.x, y: snake[0].y + velocity.y };
  if (velocity.x === 0 && velocity.y === 0) {
    draw();
    return;
  }

  if (checkCollision(head)) {
    gameOver();
    return;
  }

  snake.unshift(head);

  if (head.x === food.x && head.y === food.y) {
    score += 10;
    foodEaten += 1;
    expandSnake();
    placeFood();
    processLevelUp();
  } else {
    snake.pop();
  }

  updateStats();
  draw();
}

function drawGrid() {
  ctx.fillStyle = '#020617';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.strokeStyle = 'rgba(255,255,255,0.05)';
  ctx.lineWidth = 1;
  for (let i = 0; i <= tileCount; i += 1) {
    ctx.beginPath();
    ctx.moveTo(i * gridSize, 0);
    ctx.lineTo(i * gridSize, canvas.height);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i * gridSize);
    ctx.lineTo(canvas.width, i * gridSize);
    ctx.stroke();
  }
}

function draw() {
  drawGrid();

  ctx.fillStyle = '#22c55e';
  snake.forEach((segment, index) => {
    ctx.fillStyle = index === 0 ? '#84cc16' : '#22c55e';
    ctx.fillRect(segment.x * gridSize, segment.y * gridSize, gridSize - 2, gridSize - 2);
  });

  ctx.fillStyle = '#fb7185';
  ctx.fillRect(food.x * gridSize, food.y * gridSize, gridSize - 2, gridSize - 2);

  getCurrentObstacles().forEach(obstacle => {
    ctx.fillStyle = '#f97316';
    ctx.fillRect(obstacle.x * gridSize, obstacle.y * gridSize, gridSize - 2, gridSize - 2);
  });
}

function gameLoop(timestamp) {
  const speed = levels[currentLevel - 1].speed;
  const interval = 1000 / speed;

  if (timestamp - lastMoveTime > interval) {
    lastMoveTime = timestamp;
    update();
  }
  animationId = requestAnimationFrame(gameLoop);
}

function startGame() {
  if (!gameActive) {
    gameActive = true;
    if (velocity.x === 0 && velocity.y === 0) {
      velocity = { x: 1, y: 0 };
    }
    animationId = requestAnimationFrame(gameLoop);
  }
}

window.addEventListener('keydown', event => {
  const key = event.key;
  if (key === 'ArrowUp' || key === 'w') {
    if (velocity.y !== 1) velocity = { x: 0, y: -1 };
  }
  if (key === 'ArrowDown' || key === 's') {
    if (velocity.y !== -1) velocity = { x: 0, y: 1 };
  }
  if (key === 'ArrowLeft' || key === 'a') {
    if (velocity.x !== 1) velocity = { x: -1, y: 0 };
  }
  if (key === 'ArrowRight' || key === 'd') {
    if (velocity.x !== -1) velocity = { x: 1, y: 0 };
  }
});

startButton.addEventListener('click', () => {
  startGame();
});

resetButton.addEventListener('click', () => {
  cancelAnimationFrame(animationId);
  resetGame();
});

resetGame();
