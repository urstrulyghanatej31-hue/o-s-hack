const canvas = document.querySelector("#board");
const context = canvas.getContext("2d");
const scoreText = document.querySelector("#score");
const bestText = document.querySelector("#best");
const restartButton = document.querySelector("#restart");
const message = document.querySelector("#message");

const cells = 24;
const cellSize = canvas.width / cells;
const startSnake = [
  { x: 11, y: 12 },
  { x: 10, y: 12 },
  { x: 9, y: 12 },
];

let snake;
let food;
let direction;
let nextDirection;
let score;
let bestScore = Number(localStorage.getItem("snake-best") || 0);
let running;
let gameOver;
let lastStep;
let tickRate;
let animationFrame;

const directions = {
  ArrowUp: { x: 0, y: -1 },
  KeyW: { x: 0, y: -1 },
  ArrowDown: { x: 0, y: 1 },
  KeyS: { x: 0, y: 1 },
  ArrowLeft: { x: -1, y: 0 },
  KeyA: { x: -1, y: 0 },
  ArrowRight: { x: 1, y: 0 },
  KeyD: { x: 1, y: 0 },
};

function resetGame() {
  snake = startSnake.map((segment) => ({ ...segment }));
  direction = { x: 1, y: 0 };
  nextDirection = { x: 1, y: 0 };
  score = 0;
  running = false;
  gameOver = false;
  lastStep = 0;
  tickRate = 130;
  food = placeFood();
  scoreText.textContent = score;
  bestText.textContent = bestScore;
  message.classList.remove("hidden");
  message.innerHTML = "<h1>Snake</h1><p>Press an arrow key or WASD to start.</p>";
  draw();
}

function placeFood() {
  let position;

  do {
    position = {
      x: Math.floor(Math.random() * cells),
      y: Math.floor(Math.random() * cells),
    };
  } while (snake.some((segment) => segment.x === position.x && segment.y === position.y));

  return position;
}

function setDirection(newDirection) {
  const reversing = newDirection.x + direction.x === 0 && newDirection.y + direction.y === 0;

  if (reversing) {
    return;
  }

  nextDirection = newDirection;

  if (!running && !gameOver) {
    running = true;
    message.classList.add("hidden");
    lastStep = performance.now();
  }
}

function update() {
  direction = nextDirection;

  const head = snake[0];
  const nextHead = {
    x: head.x + direction.x,
    y: head.y + direction.y,
  };

  const hitWall =
    nextHead.x < 0 || nextHead.x >= cells || nextHead.y < 0 || nextHead.y >= cells;
  const hitSelf = snake.some((segment) => segment.x === nextHead.x && segment.y === nextHead.y);

  if (hitWall || hitSelf) {
    endGame();
    return;
  }

  snake.unshift(nextHead);

  if (nextHead.x === food.x && nextHead.y === food.y) {
    score += 10;
    tickRate = Math.max(72, tickRate - 3);
    food = placeFood();
    scoreText.textContent = score;

    if (score > bestScore) {
      bestScore = score;
      bestText.textContent = bestScore;
      localStorage.setItem("snake-best", String(bestScore));
    }
  } else {
    snake.pop();
  }
}

function endGame() {
  running = false;
  gameOver = true;
  message.classList.remove("hidden");
  message.innerHTML = "<h1>Game Over</h1><p>Press Restart or Space to play again.</p>";
}

function draw() {
  context.fillStyle = "#141920";
  context.fillRect(0, 0, canvas.width, canvas.height);

  context.strokeStyle = "rgba(255, 255, 255, 0.045)";
  context.lineWidth = 1;

  for (let index = 1; index < cells; index += 1) {
    const position = index * cellSize;
    context.beginPath();
    context.moveTo(position, 0);
    context.lineTo(position, canvas.height);
    context.moveTo(0, position);
    context.lineTo(canvas.width, position);
    context.stroke();
  }

  drawCell(food.x, food.y, "#ff6b6b", 0.72);

  snake.forEach((segment, index) => {
    drawCell(segment.x, segment.y, index === 0 ? "#8af0b5" : "#63d297", 0.68);
  });
}

function drawCell(x, y, color, insetRatio) {
  const inset = cellSize * (1 - insetRatio) * 0.5;
  const size = cellSize * insetRatio;
  const radius = Math.min(7, size * 0.28);
  const left = x * cellSize + inset;
  const top = y * cellSize + inset;

  context.fillStyle = color;
  context.beginPath();
  context.roundRect(left, top, size, size, radius);
  context.fill();
}

function loop(timestamp) {
  if (running && timestamp - lastStep >= tickRate) {
    update();
    lastStep = timestamp;
  }

  draw();
  animationFrame = requestAnimationFrame(loop);
}

document.addEventListener("keydown", (event) => {
  if (event.code === "Space" && gameOver) {
    resetGame();
    return;
  }

  const newDirection = directions[event.code];

  if (newDirection) {
    event.preventDefault();
    setDirection(newDirection);
  }
});

document.querySelectorAll("[data-dir]").forEach((button) => {
  button.addEventListener("click", () => {
    const directionName = button.dataset.dir;
    const key = {
      up: "ArrowUp",
      down: "ArrowDown",
      left: "ArrowLeft",
      right: "ArrowRight",
    }[directionName];

    setDirection(directions[key]);
  });
});

restartButton.addEventListener("click", resetGame);

resetGame();
cancelAnimationFrame(animationFrame);
animationFrame = requestAnimationFrame(loop);
