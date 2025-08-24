const board = document.getElementById('game-board');
const statusText = document.getElementById('status');
const scoreText = document.getElementById('score');
const timerText = document.getElementById('timer');
const highscoreText = document.getElementById('highscore');
const nextLevelBtn = document.getElementById('next-level');
const startBtn = document.getElementById('start-btn');
const usernameInput = document.getElementById('username');

const baseEmojis = ['🧟', '🦖', '🍓', '🍔', '🐋', '🦀', '🦞', '🦜', '🦊', '🐸', '🐍', '🦅'];

let level = 1;
let score = 0;
let time = 0;
let timer;
let flippedCards = [];
let matchedCount = 0;
let cards = [];
let username = '';

function shuffle(array) {
  for (let i = array.length - 1; i > 0; i--) {
    let j = Math.floor(Math.random() * (i + 1));
    [array[i], array[j]] = [array[j], array[i]];
  }
}

function createCard(emoji) {
  const card = document.createElement('div');
  card.classList.add('card');
  card.setAttribute('data-emoji', emoji);
  card.innerText = '';
  card.addEventListener('click', () => flipCard(card));
  return card;
}

function flipCard(card) {
  if (card.classList.contains('flipped') || card.classList.contains('matched') || flippedCards.length === 2) return;

  card.classList.add('flipped');
  card.innerText = card.getAttribute('data-emoji');
  flippedCards.push(card);

  if (flippedCards.length === 2) {
    const [first, second] = flippedCards;
    if (first.getAttribute('data-emoji') === second.getAttribute('data-emoji')) {
      first.classList.add('matched');
      second.classList.add('matched');
      matchedCount += 2;
      score += 10;
      scoreText.innerText = score;
      flippedCards = [];

      if (matchedCount === cards.length) {
        clearInterval(timer);
        statusText.innerText = `🎉 Level ${level} Complete!`;
        nextLevelBtn.style.display = 'inline-block';
        saveHighScore();
      }
    } else {
      setTimeout(() => {
        first.classList.remove('flipped');
        second.classList.remove('flipped');
        first.innerText = '';
        second.innerText = '';
        flippedCards = [];
      }, 1000);
    }
  }
}

function startTimer() {
  time = 0;
  timerText.innerText = time;
  clearInterval(timer);
  timer = setInterval(() => {
    time++;
    timerText.innerText = time;
  }, 1000);
}

function startGame() {
  username = usernameInput.value.trim();
  if (!username) {
    alert("Please enter your name!");
    return;
  }

  const emojiCount = Math.min(12, 4 + level * 2); // limit to available emojis
  const emojis = baseEmojis.slice(0, emojiCount);
  cards = [...emojis, ...emojis];

  shuffle(cards);
  board.innerHTML = '';
  flippedCards = [];
  matchedCount = 0;
  score = 0;
  scoreText.innerText = score;
  nextLevelBtn.style.display = 'none';
  statusText.innerText = '';
  
  cards.forEach(emoji => {
    const card = createCard(emoji);
    board.appendChild(card);
  });

  startTimer();
  displayHighScore();
}

// Save high score with the username
function saveHighScore() {
  let highscoreData = JSON.parse(localStorage.getItem('memoryGameHighscores')) || {};

  // Update only if score is higher
  if (!highscoreData[username] || score > highscoreData[username].score) {
    highscoreData[username] = { name: username, score: score };
    localStorage.setItem('memoryGameHighscores', JSON.stringify(highscoreData));
  }
  displayHighScore();
}

// Display the current user's high score
function displayHighScore() {
  const highscoreData = JSON.parse(localStorage.getItem('memoryGameHighscores')) || {};
  if (highscoreData[username]) {
    highscoreText.innerText = `${highscoreData[username].name}: ${highscoreData[username].score}`;
  } else {
    highscoreText.innerText = "0";
  }
}

nextLevelBtn.addEventListener('click', () => {
  level++;
  startGame();
});

startBtn.addEventListener('click', () => {
  level = 1; // reset level
  startGame();
});
