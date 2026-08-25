/* ===========================================================
   GAMES DATA — single source of truth for every game on site.
   engine: which module in /js/engines/ implements it
   fn: the exported factory function name inside that engine
   =========================================================== */

const GAMES = [
  // ---------------- 3D GAMES ----------------
  { id: "arena-breaker-3d", name: "Arena Breaker 3D", cat: "3D Games", icon: "🎯", desc: "Survive waves of bots in a futuristic 3D arena.", engine: "3d-standalone", fn: "arena-breaker", instructions: "Move with WASD/arrow keys or the mobile controls. Use the shoot button on mobile.", standalone: "games/arena-breaker.html" },
  { id: "neon-runner-3d", name: "Neon Runner 3D", cat: "3D Games", icon: "🏃", desc: "Run through a neon city and dodge the obstacles.", engine: "3d-standalone", fn: "neon-runner", instructions: "Use the on-screen controls on mobile or keyboard controls on desktop.", standalone: "games/neon-runner.html" },
  { id: "turbo-drift-3d", name: "Turbo Drift 3D", cat: "3D Games", icon: "🏎️", desc: "Race and drift through a long futuristic 3D city track.", engine: "3d-standalone", fn: "turbo-drift", instructions: "Steer with the on-screen controls or keyboard. Keep your car on the road and race forward.", standalone: "games/turbo-drift.html" },
  { id: "ruins-dash-3d", name: "Ruins Dash 3D", cat: "3D Games", icon: "🏛️", desc: "Run through ancient ruins, dodge traps and collect relics.", engine: "3d-standalone", fn: "ruins-dash", instructions: "Use left/right to change lanes, jump over walls and slide under traps.", standalone: "games/ruins-dash.html" },
  { id: "sky-dodge-3d", name: "Sky Dodge 3D", cat: "3D Games", icon: "☁️", desc: "Fly through floating gates and avoid incoming obstacles.", engine: "3d-standalone", fn: "sky-dodge", instructions: "Drag or use arrow keys to steer. Collect rings and avoid blocks.", standalone: "games/sky-dodge.html" },
  { id: "cyber-kart-3d", name: "Cyber Kart 3D", cat: "3D Games", icon: "🏎️", desc: "Race a neon circuit against fast rival karts.", engine: "3d-standalone", fn: "cyber-kart", instructions: "Steer with A/D or the touch buttons and finish 3 laps.", standalone: "games/cyber-kart.html" },

  // ---------------- ARCADE ----------------
  { id: "flappy", name: "Flappy Wing", cat: "Arcade", icon: "🐦", desc: "Tap to flap and dodge the pipes.", engine: "canvas-games", fn: "flappy", instructions: "Tap / click / press Space to flap. Avoid the pipes and the ground." },
  { id: "snake", name: "Snake", cat: "Arcade", icon: "🐍", desc: "Eat, grow, don't bite yourself.", engine: "canvas-games", fn: "snake", instructions: "Arrow keys or swipe to steer. Eat the food, avoid your own tail." },
  { id: "breakout", name: "Breakout", cat: "Arcade", icon: "🧱", desc: "Smash every brick with the ball.", engine: "canvas-games", fn: "breakout", instructions: "Move the paddle with your mouse, arrow keys, or by dragging. Don't let the ball fall." },
  { id: "pong", name: "Pong", cat: "Arcade", icon: "🏓", desc: "Classic 2-player paddle duel.", engine: "canvas-games", fn: "pong", instructions: "P1: W/S. P2: Arrow Up/Down. First to 7 wins. On mobile, play vs CPU." },
  { id: "space-shooter", name: "Space Shooter", cat: "Arcade", icon: "🚀", desc: "Blast the invading asteroids.", engine: "canvas-games", fn: "spaceShooter", instructions: "Arrow keys / drag to move, Space or tap to fire." },
  { id: "catch-falling", name: "Catch the Falling Objects", cat: "Arcade", icon: "🧺", desc: "Catch the good, dodge the bad.", engine: "canvas-games", fn: "catchFalling", instructions: "Move the basket left/right with arrow keys or by dragging." },
  { id: "avoid-obstacles", name: "Avoid the Obstacles", cat: "Arcade", icon: "🛑", desc: "Weave through incoming hazards.", engine: "canvas-games", fn: "avoidObstacles", instructions: "Arrow keys or swipe to change lanes. Survive as long as you can." },
  { id: "endless-runner", name: "Endless Runner", cat: "Arcade", icon: "🏃", desc: "Run, jump, and don't get caught.", engine: "canvas-games", fn: "endlessRunner", instructions: "Space / tap / swipe up to jump over obstacles." },
  { id: "brick-breaker", name: "Brick Breaker", cat: "Arcade", icon: "🎯", desc: "Multi-level brick smashing action.", engine: "canvas-games", fn: "brickBreaker", instructions: "Move the paddle to keep the ball alive and clear every level." },
  { id: "balloon-pop", name: "Balloon Pop", cat: "Arcade", icon: "🎈", desc: "Pop balloons before they float away.", engine: "canvas-games", fn: "balloonPop", instructions: "Click or tap balloons to pop them before they escape the top." },

  // ---------------- PUZZLE ----------------
  { id: "tic-tac-toe", name: "Tic-Tac-Toe", cat: "Puzzle", icon: "❌", desc: "Classic 2-player grid battle.", engine: "puzzle-games", fn: "ticTacToe", instructions: "Take turns tapping a square. Three in a row wins." },
  { id: "2048", name: "2048", cat: "Puzzle", icon: "🔢", desc: "Slide and merge to reach 2048.", engine: "puzzle-games", fn: "game2048", instructions: "Swipe or use arrow keys to slide all tiles. Matching numbers merge." },
  { id: "memory-match", name: "Memory Match", cat: "Puzzle", icon: "🃏", desc: "Flip cards and find every pair.", engine: "puzzle-games", fn: "memoryMatch", instructions: "Flip two cards at a time. Match all pairs in the fewest moves." },
  { id: "sudoku", name: "Sudoku", cat: "Puzzle", icon: "🔲", desc: "Fill the grid, one rule at a time.", engine: "puzzle-games", fn: "sudoku", instructions: "Fill every row, column and 3x3 box with 1-9, no repeats." },
  { id: "minesweeper", name: "Minesweeper", cat: "Puzzle", icon: "💣", desc: "Clear the field, avoid the mines.", engine: "puzzle-games", fn: "minesweeper", instructions: "Tap to reveal a cell. Long-press / right-click to flag a mine." },
  { id: "connect-four", name: "Connect Four", cat: "Puzzle", icon: "🔴", desc: "Drop discs, connect four in a row.", engine: "puzzle-games", fn: "connectFour", instructions: "Tap a column to drop your disc. Connect 4 in a row to win." },
  { id: "rock-paper-scissors", name: "Rock Paper Scissors", cat: "Puzzle", icon: "✂️", desc: "Best of series vs the computer.", engine: "puzzle-games", fn: "rps", instructions: "Pick rock, paper, or scissors each round. Best of 5 wins the match." },
  { id: "number-puzzle", name: "Number Puzzle", cat: "Puzzle", icon: "🧩", desc: "Slide tiles into numeric order.", engine: "puzzle-games", fn: "numberPuzzle", instructions: "Slide tiles into the empty space to order them 1 to 15." },
  { id: "word-scramble", name: "Word Scramble", cat: "Puzzle", icon: "🔤", desc: "Unscramble the letters in time.", engine: "puzzle-games", fn: "wordScramble", instructions: "Type the correctly ordered word before time runs out." },
  { id: "match-3", name: "Match-3", cat: "Puzzle", icon: "🍬", desc: "Swap gems to line up three.", engine: "puzzle-games", fn: "match3", instructions: "Click two adjacent gems to swap them and line up 3 or more." },

  // ---------------- RACING ----------------
  { id: "car-dodge", name: "Car Dodge", cat: "Racing", icon: "🚗", desc: "Weave through oncoming traffic.", engine: "canvas-games", fn: "carDodge", instructions: "Arrow keys or drag to change lanes and dodge traffic." },
  { id: "highway-racer", name: "Highway Racer", cat: "Racing", icon: "🏎️", desc: "Speed down an endless highway.", engine: "canvas-games", fn: "highwayRacer", instructions: "Left/Right to steer, Up to accelerate. Avoid crashing." },
  { id: "traffic-escape", name: "Traffic Escape", cat: "Racing", icon: "🚕", desc: "Escape the jam before it closes in.", engine: "canvas-games", fn: "trafficEscape", instructions: "Steer between lanes to escape the closing traffic wall." },
  { id: "mini-racing", name: "Mini Racing", cat: "Racing", icon: "🏁", desc: "Top-down lap racing against time.", engine: "canvas-games", fn: "miniRacing", instructions: "Arrow keys to steer and accelerate around the track." },
  { id: "drift-challenge", name: "Drift Challenge", cat: "Racing", icon: "💨", desc: "Hold your line through the curves.", engine: "canvas-games", fn: "driftChallenge", instructions: "Left/Right to steer through the winding drift track." },

  // ---------------- SPORTS ----------------
  { id: "penalty-kick", name: "Penalty Kick", cat: "Sports", icon: "⚽", desc: "Beat the keeper, score the goal.", engine: "canvas-games", fn: "penaltyKick", instructions: "Click / tap where you want to aim the shot." },
  { id: "basketball-shot", name: "Basketball Shot", cat: "Sports", icon: "🏀", desc: "Sink shots before the clock runs out.", engine: "canvas-games", fn: "basketballShot", instructions: "Click and drag back, then release to shoot the ball." },
  { id: "football-goal", name: "Football Goal", cat: "Sports", icon: "🏈", desc: "Time your kick through the posts.", engine: "canvas-games", fn: "footballGoal", instructions: "Click when the power meter is in the sweet spot to kick." },
  { id: "baseball-hit", name: "Baseball Hit", cat: "Sports", icon: "⚾", desc: "Time your swing, rack up runs.", engine: "canvas-games", fn: "baseballHit", instructions: "Click / tap / press Space at the right moment to swing." },
  { id: "tennis-challenge", name: "Tennis Challenge", cat: "Sports", icon: "🎾", desc: "Rally against the wall as long as you can.", engine: "canvas-games", fn: "tennisChallenge", instructions: "Move your paddle up/down to keep the rally alive." },

  // ---------------- CASUAL ----------------
  { id: "clicker", name: "Clicker Game", cat: "Casual", icon: "👆", desc: "Click your way to a huge score.", engine: "casual-games", fn: "clicker", instructions: "Click the button as many times as you can. Buy upgrades to click smarter." },
  { id: "reaction-test", name: "Reaction Test", cat: "Casual", icon: "⚡", desc: "How fast are your reflexes?", engine: "casual-games", fn: "reactionTest", instructions: "Wait for green, then click as fast as you can." },
  { id: "color-guess", name: "Color Guess", cat: "Casual", icon: "🎨", desc: "Match the name to the shade.", engine: "casual-games", fn: "colorGuess", instructions: "Pick the swatch that matches the color name shown." },
  { id: "whack-a-mole", name: "Whack-a-Mole", cat: "Casual", icon: "🔨", desc: "Whack moles before they hide.", engine: "casual-games", fn: "whackAMole", instructions: "Click / tap moles as they pop up. Faster hits, higher score." },
  { id: "quick-tap", name: "Quick Tap", cat: "Casual", icon: "👇", desc: "Tap the target the instant it appears.", engine: "casual-games", fn: "quickTap", instructions: "Tap only the highlighted target as fast as possible." },
  { id: "fruit-catcher", name: "Fruit Catcher", cat: "Casual", icon: "🍎", desc: "Catch fruit, dodge the bombs.", engine: "canvas-games", fn: "fruitCatcher", instructions: "Move the basket to catch fruit and avoid bombs." },
  { id: "coin-collector", name: "Coin Collector", cat: "Casual", icon: "🪙", desc: "Grab every coin before time's up.", engine: "canvas-games", fn: "coinCollector", instructions: "Move with arrow keys / drag to collect coins before the timer ends." },
  { id: "jump-game", name: "Jump Game", cat: "Casual", icon: "🦘", desc: "Time your jumps across platforms.", engine: "canvas-games", fn: "jumpGame", instructions: "Space / tap to jump between platforms without falling." },
  { id: "stack-tower", name: "Stack Tower", cat: "Casual", icon: "🗼", desc: "Stack blocks as high as you can.", engine: "canvas-games", fn: "stackTower", instructions: "Tap / click to drop each moving block and stack it straight." },
  { id: "target-practice", name: "Target Practice", cat: "Casual", icon: "🎯", desc: "Hit the moving target for points.", engine: "canvas-games", fn: "targetPractice", instructions: "Click / tap the moving target. Bullseyes score more." },

  // ---------------- BRAIN & MATH ----------------
  { id: "math-quiz", name: "Math Quiz", cat: "Math", icon: "➕", desc: "Answer as many sums as you can.", engine: "brain-games", fn: "mathQuiz", instructions: "Solve each problem before the timer runs out." },
  { id: "fast-calculation", name: "Fast Calculation", cat: "Math", icon: "🧮", desc: "Rapid-fire arithmetic under pressure.", engine: "brain-games", fn: "fastCalculation", instructions: "Pick the correct answer from the choices as fast as you can." },
  { id: "memory-numbers", name: "Memory Numbers", cat: "Math", icon: "🔢", desc: "Remember the growing number sequence.", engine: "brain-games", fn: "memoryNumbers", instructions: "Memorize the number, then type it back correctly." },
  { id: "guess-number", name: "Guess the Number", cat: "Math", icon: "❓", desc: "Narrow it down with hot/cold hints.", engine: "brain-games", fn: "guessNumber", instructions: "Guess the secret number; higher/lower hints guide you in." },
  { id: "pattern-memory", name: "Pattern Memory", cat: "Math", icon: "🟪", desc: "Repeat the flashing tile pattern.", engine: "brain-games", fn: "patternMemory", instructions: "Watch the tiles light up, then repeat the pattern in order." },
  { id: "true-or-false", name: "True or False", cat: "Math", icon: "✅", desc: "Quick-fire fact or fiction rounds.", engine: "brain-games", fn: "trueOrFalse", instructions: "Decide if each statement is true or false before time runs out." },
  { id: "odd-one-out", name: "Odd One Out", cat: "Math", icon: "🔎", desc: "Spot the item that doesn't belong.", engine: "brain-games", fn: "oddOneOut", instructions: "Click the one item in the group that doesn't belong." },
  { id: "sequence-puzzle", name: "Sequence Puzzle", cat: "Math", icon: "🔗", desc: "Find the next number in the pattern.", engine: "brain-games", fn: "sequencePuzzle", instructions: "Work out the pattern and pick the next number in the sequence." },
  { id: "general-knowledge", name: "General Knowledge Quiz", cat: "Math", icon: "🧠", desc: "Trivia across science, geography & more.", engine: "brain-games", fn: "generalKnowledge", instructions: "Answer each trivia question from the multiple choices." },
  { id: "typing-speed", name: "Typing Speed Test", cat: "Math", icon: "⌨️", desc: "How many words per minute?", engine: "brain-games", fn: "typingSpeed", instructions: "Type the shown sentence as fast and accurately as you can." },

  // ---------------- EXTRA (55+) ----------------
  { id: "simon-says", name: "Simon Says", cat: "Memory", icon: "🟢", desc: "Follow the glowing sequence.", engine: "extra-games", fn: "simonSays", instructions: "Repeat the growing sequence of flashing colors in order." },
  { id: "maze-runner", name: "Maze Runner", cat: "Puzzle", icon: "🌀", desc: "Find your way out of the maze.", engine: "extra-games", fn: "mazeRunner", instructions: "Arrow keys / swipe to navigate from start to the exit." },
  { id: "bubble-shooter", name: "Bubble Shooter", cat: "Arcade", icon: "🫧", desc: "Match colors to pop bubble clusters.", engine: "extra-games", fn: "bubbleShooter", instructions: "Aim and click to shoot; match 3+ same-colored bubbles to pop them." },
  { id: "slide-puzzle", name: "Slide Picture Puzzle", cat: "Puzzle", icon: "🖼️", desc: "Reassemble the shuffled image.", engine: "extra-games", fn: "slidePuzzle", instructions: "Click a tile next to the empty slot to slide it into place." },
  { id: "hangman", name: "Hangman", cat: "Puzzle", icon: "📝", desc: "Guess the word before it's too late.", engine: "extra-games", fn: "hangman", instructions: "Click letters to guess the hidden word. 6 misses and it's over." },
  { id: "two-player-tap", name: "2-Player Speed Tap", cat: "Multiplayer", icon: "🤜🤛", desc: "Local head-to-head tapping duel.", engine: "extra-games", fn: "twoPlayerTap", instructions: "P1 uses A, P2 uses L. Whoever taps most in 10 seconds wins." },

  // ---------------- NOVELTY (neal.fun-style toys) ----------------
  { id: "dont-press", name: "Do Not Press", cat: "Novelty", icon: "🔴", desc: "One button. You know you want to.", engine: "novelty-games", fn: "dontPress", instructions: "Resist pressing the button for as long as you can. There's no real penalty for pressing it. That's not the point." },
  { id: "trolley-absurd", name: "Absurd Choices", cat: "Novelty", icon: "🚋", desc: "Ten impossible, ridiculous dilemmas.", engine: "novelty-games", fn: "trolleyAbsurd", instructions: "Pick a side on each absurd scenario. At the end you'll get a verdict based on your choices." },
  { id: "scale-of-universe", name: "Scale of the Universe", cat: "Novelty", icon: "🔭", desc: "Slide from a hydrogen atom to the edge of everything.", engine: "novelty-games", fn: "scaleOfUniverse", instructions: "Drag the slider to zoom from the smallest known scale to the observable universe." },
  { id: "wizard-odds", name: "Universal Odds Calculator", cat: "Novelty", icon: "🧙", desc: "Scientifically dubious odds you're secretly magical.", engine: "novelty-games", fn: "wizardOdds", instructions: "Check the boxes that apply to you and watch your odds of secretly being a wizard update live." },
];

// Category display order & icons for the categories section
const CATEGORIES = [
  { id: "3D Games", icon: "🧊" },
  { id: "Arcade", icon: "🕹️" },
  { id: "Puzzle", icon: "🧩" },
  { id: "Racing", icon: "🏁" },
  { id: "Sports", icon: "⚽" },
  { id: "Casual", icon: "🎲" },
  { id: "Math", icon: "🧠" },
  { id: "Memory", icon: "🟪" },
  { id: "Multiplayer", icon: "👥" },
  { id: "Novelty", icon: "✨" },
];
