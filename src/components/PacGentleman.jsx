import React, { useEffect, useRef, useState } from 'react';

const TILE_SIZE = 28;
const COLS = 19;
const ROWS = 17;
const CANVAS_WIDTH = COLS * TILE_SIZE;
const CANVAS_HEIGHT = ROWS * TILE_SIZE;

// 1 = Wall, 0 = Pellet, 2 = Power Orb, 3 = Empty/Ghost House
const MAZES = [
  // Stage 1: The Drawing Room
  [
    [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
    [1,2,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,2,1],
    [1,0,1,1,0,1,1,1,0,1,0,1,1,1,0,1,1,0,1],
    [1,0,1,1,0,1,1,1,0,1,0,1,1,1,0,1,1,0,1],
    [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
    [1,0,1,1,0,1,0,1,1,1,1,1,0,1,0,1,1,0,1],
    [1,0,0,0,0,1,0,0,0,1,0,0,0,1,0,0,0,0,1],
    [1,1,1,1,0,1,1,1,3,1,3,1,1,1,0,1,1,1,1],
    [3,3,3,1,0,1,3,3,3,3,3,3,3,1,0,1,3,3,3],
    [1,1,1,1,0,1,3,1,1,3,1,1,3,1,0,1,1,1,1],
    [1,0,0,0,0,0,0,1,3,3,3,1,0,0,0,0,0,0,1],
    [1,0,1,1,0,1,0,1,1,1,1,1,0,1,0,1,1,0,1],
    [1,0,0,1,0,1,0,0,0,3,0,0,0,1,0,1,0,0,1],
    [1,1,0,1,0,1,0,1,1,1,1,1,0,1,0,1,0,1,1],
    [1,0,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,1],
    [1,2,1,1,1,1,1,1,0,1,0,1,1,1,1,1,1,2,1],
    [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
  ],
  // Stage 2: The Conservatory
  [
    [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
    [1,2,0,0,0,1,0,0,0,0,0,0,0,1,0,0,0,2,1],
    [1,0,1,1,0,1,0,1,1,1,1,1,0,1,0,1,1,0,1],
    [1,0,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,1],
    [1,1,1,0,1,1,1,1,0,1,0,1,1,1,1,0,1,1,1],
    [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
    [1,0,1,1,0,1,0,1,1,3,1,1,0,1,0,1,1,0,1],
    [1,0,1,1,0,1,0,1,3,3,3,1,0,1,0,1,1,0,1],
    [3,0,0,0,0,1,0,1,3,3,3,1,0,1,0,0,0,0,3],
    [1,0,1,1,0,1,0,1,1,1,1,1,0,1,0,1,1,0,1],
    [1,0,0,0,0,0,0,0,0,3,0,0,0,0,0,0,0,0,1],
    [1,0,1,1,1,0,1,1,0,1,0,1,1,0,1,1,1,0,1],
    [1,0,0,0,1,0,0,0,0,1,0,0,0,0,1,0,0,0,1],
    [1,1,1,0,1,0,1,1,1,1,1,1,1,0,1,0,1,1,1],
    [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
    [1,2,1,1,1,1,1,1,0,1,0,1,1,1,1,1,1,2,1],
    [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
  ],
  // Stage 3: The Grand Clocktower
  [
    [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
    [1,2,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,2,1],
    [1,0,1,1,1,0,1,1,0,1,0,1,1,0,1,1,1,0,1],
    [1,0,1,0,0,0,0,0,0,1,0,0,0,0,0,0,1,0,1],
    [1,0,1,0,1,1,1,1,0,1,0,1,1,1,1,0,1,0,1],
    [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
    [1,1,0,1,1,0,1,1,1,3,1,1,1,0,1,1,0,1,1],
    [3,0,0,0,1,0,1,3,3,3,3,3,1,0,1,0,0,0,3],
    [1,1,0,1,1,0,1,3,3,3,3,3,1,0,1,1,0,1,1],
    [1,0,0,0,0,0,1,1,1,1,1,1,1,0,0,0,0,0,1],
    [1,0,1,1,1,0,0,0,0,3,0,0,0,0,1,1,1,0,1],
    [1,0,0,0,1,0,1,1,0,1,0,1,1,0,1,0,0,0,1],
    [1,1,1,0,1,0,1,0,0,1,0,0,1,0,1,0,1,1,1],
    [1,0,0,0,0,0,1,0,1,1,1,0,1,0,0,0,0,0,1],
    [1,0,1,1,1,0,0,0,0,0,0,0,0,0,1,1,1,0,1],
    [1,2,0,0,0,0,1,1,1,1,1,1,1,0,0,0,0,2,1],
    [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
  ],
];

const DIFFICULTY_SETTINGS = {
  EASY: { ghostMoveInterval: 16, powerDuration: 520, playerMoveInterval: 9 },
  MEDIUM: { ghostMoveInterval: 12, powerDuration: 380, playerMoveInterval: 8 },
  HARD: { ghostMoveInterval: 9, powerDuration: 240, playerMoveInterval: 8 },
};

const GHOST_ROSTER = [
  { name: 'Lord Blinky', color: '#ff2a85', startCol: 9, startRow: 7 },
  { name: 'Sir Inky', color: '#00f0ff', startCol: 8, startRow: 8 },
  { name: 'Duke Clyde', color: '#ff9900', startCol: 9, startRow: 8 },
  { name: 'Lady Pinky', color: '#d946ef', startCol: 10, startRow: 8 },
];

export default function PacGentleman() {
  const canvasRef = useRef(null);
  const touchStartRef = useRef(null);

  const [score, setScore] = useState(0);
  const [sessionHighScore, setSessionHighScore] = useState(0);
  const [stage, setStage] = useState(1);
  const [lives, setLives] = useState(3);
  const [difficulty, setDifficulty] = useState('MEDIUM');
  const [gameOver, setGameOver] = useState(false);
  const [gameStarted, setGameStarted] = useState(false);

  const gameState = useRef({
    grid: [],
    pelletsRemaining: 0,
    player: { col: 9, row: 12, dir: { x: 0, y: 0 }, nextDir: { x: 0, y: 0 }, mouthOpen: 0 },
    ghosts: [],
    frightenedTimer: 0,
    tick: 0,
    score: 0,
    stage: 1,
    lives: 3,
    isGameOver: false,
    difficulty: 'MEDIUM',
  });

  const isWalkable = (grid, col, row) => {
    if (row < 0 || row >= ROWS) return false;
    const wrappedCol = (col + COLS) % COLS;
    return grid[row][wrappedCol] !== 1;
  };

  const resetPositions = () => {
    const state = gameState.current;
    state.player = {
      col: 9,
      row: 12,
      dir: { x: 0, y: 0 },
      nextDir: { x: 0, y: 0 },
      mouthOpen: 0,
    };
    state.ghosts = GHOST_ROSTER.map((g, idx) => ({
      ...g,
      col: g.startCol,
      row: g.startRow,
      dir: idx % 2 === 0 ? { x: 1, y: 0 } : { x: -1, y: 0 },
    }));
    state.frightenedTimer = 0;
  };

  const loadStage = (stageNum) => {
    const template = MAZES[(stageNum - 1) % MAZES.length];
    const clonedGrid = template.map((row) => [...row]);
    let pellets = 0;
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        if (clonedGrid[r][c] === 0 || clonedGrid[r][c] === 2) {
          pellets += 1;
        }
      }
    }
    const state = gameState.current;
    state.grid = clonedGrid;
    state.pelletsRemaining = pellets;
    resetPositions();
  };

  const startGame = (selectedDiff = difficulty) => {
    const state = gameState.current;
    state.difficulty = selectedDiff;
    setDifficulty(selectedDiff);
    state.score = 0;
    state.stage = 1;
    state.lives = 3;
    state.isGameOver = false;
    state.tick = 0;

    setScore(0);
    setStage(1);
    setLives(3);
    setGameOver(false);
    setGameStarted(true);

    loadStage(1);
  };

  const queueDirection = (dx, dy) => {
    gameState.current.player.nextDir = { x: dx, y: dy };
  };

  const handleTouchStart = (e) => {
    if (e.touches && e.touches.length > 0) {
      touchStartRef.current = {
        x: e.touches[0].clientX,
        y: e.touches[0].clientY,
      };
    }
  };

  const handleTouchEnd = (e) => {
    if (!touchStartRef.current || !e.changedTouches || e.changedTouches.length === 0) return;
    const dx = e.changedTouches[0].clientX - touchStartRef.current.x;
    const dy = e.changedTouches[0].clientY - touchStartRef.current.y;
    if (Math.abs(dx) < 18 && Math.abs(dy) < 18) return;

    if (Math.abs(dx) > Math.abs(dy)) {
      queueDirection(dx > 0 ? 1 : -1, 0);
    } else {
      queueDirection(0, dy > 0 ? 1 : -1);
    }
    touchStartRef.current = null;
  };

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
        e.preventDefault();
      }
      if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') queueDirection(0, -1);
      if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') queueDirection(0, 1);
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') queueDirection(-1, 0);
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') queueDirection(1, 0);
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  useEffect(() => {
    if (!gameStarted) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    let animationFrameId;

    const addScore = (pts) => {
      const state = gameState.current;
      state.score += pts;
      setScore(state.score);
      setSessionHighScore((prev) => Math.max(prev, state.score));
    };

    const handlePlayerCaught = () => {
      const state = gameState.current;
      state.lives -= 1;
      setLives(state.lives);
      if (state.lives <= 0) {
        state.isGameOver = true;
        setGameOver(true);
      } else {
        resetPositions();
      }
    };

    const checkCollisions = () => {
      const state = gameState.current;
      for (const ghost of state.ghosts) {
        if (ghost.col === state.player.col && ghost.row === state.player.row) {
          if (state.frightenedTimer > 0) {
            addScore(200);
            ghost.col = ghost.startCol;
            ghost.row = ghost.startRow;
          } else {
            handlePlayerCaught();
            return;
          }
        }
      }
    };

    const update = () => {
      const state = gameState.current;
      if (state.isGameOver) return;

      state.tick += 1;
      const config = DIFFICULTY_SETTINGS[state.difficulty];

      if (state.frightenedTimer > 0) {
        state.frightenedTimer -= 1;
      }

      if (state.tick % config.playerMoveInterval === 0) {
        const p = state.player;
        p.mouthOpen = (p.mouthOpen + 1) % 2;

        if (
          (p.nextDir.x !== 0 || p.nextDir.y !== 0) &&
          isWalkable(state.grid, p.col + p.nextDir.x, p.row + p.nextDir.y)
        ) {
          p.dir = { ...p.nextDir };
        }

        if (isWalkable(state.grid, p.col + p.dir.x, p.row + p.dir.y)) {
          p.col = (p.col + p.dir.x + COLS) % COLS;
          p.row += p.dir.y;
        }

        const cell = state.grid[p.row][p.col];
        if (cell === 0) {
          state.grid[p.row][p.col] = 3;
          state.pelletsRemaining -= 1;
          addScore(10);
        } else if (cell === 2) {
          state.grid[p.row][p.col] = 3;
          state.pelletsRemaining -= 1;
          state.frightenedTimer = config.powerDuration;
          addScore(50);
        }

        if (state.pelletsRemaining <= 0) {
          addScore(500);
          state.stage += 1;
          setStage(state.stage);
          loadStage(state.stage);
          return;
        }

        checkCollisions();
      }

      const stageSpeedBoost = Math.min(4, Math.floor((state.stage - 1) * 0.8));
      const effectiveGhostInterval = Math.max(6, config.ghostMoveInterval - stageSpeedBoost);

      if (state.tick % effectiveGhostInterval === 0) {
        const dirs = [
          { x: 1, y: 0 },
          { x: -1, y: 0 },
          { x: 0, y: 1 },
          { x: 0, y: -1 },
        ];

        for (const ghost of state.ghosts) {
          const validDirs = dirs.filter((d) => {
            const isReverse = d.x === -ghost.dir.x && d.y === -ghost.dir.y;
            return !isReverse && isWalkable(state.grid, ghost.col + d.x, ghost.row + d.y);
          });

          let chosenDir = ghost.dir;
          if (validDirs.length > 0) {
            if (Math.random() < 0.65) {
              validDirs.sort((a, b) => {
                const distA = Math.hypot(
                  ghost.col + a.x - state.player.col,
                  ghost.row + a.y - state.player.row
                );
                const distB = Math.hypot(
                  ghost.col + b.x - state.player.col,
                  ghost.row + b.y - state.player.row
                );
                return state.frightenedTimer > 0 ? distB - distA : distA - distB;
              });
              chosenDir = validDirs[0];
            } else {
              chosenDir = validDirs[Math.floor(Math.random() * validDirs.length)];
            }
          } else if (isWalkable(state.grid, ghost.col - ghost.dir.x, ghost.row - ghost.dir.y)) {
            chosenDir = { x: -ghost.dir.x, y: -ghost.dir.y };
          }

          ghost.dir = chosenDir;
          ghost.col = (ghost.col + ghost.dir.x + COLS) % COLS;
          ghost.row += ghost.dir.y;
        }

        checkCollisions();
      }
    };

    const drawGentleman = (p) => {
      const cx = p.col * TILE_SIZE + TILE_SIZE / 2;
      const cy = p.row * TILE_SIZE + TILE_SIZE / 2;
      const radius = TILE_SIZE * 0.4;

      let angle = 0;
      if (p.dir.x === -1) angle = Math.PI;
      else if (p.dir.y === -1) angle = -Math.PI / 2;
      else if (p.dir.y === 1) angle = Math.PI / 2;

      const mouthAngle = p.mouthOpen === 1 ? 0.25 * Math.PI : 0.04 * Math.PI;

      ctx.fillStyle = '#ffe600';
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, radius, angle + mouthAngle, angle + 2 * Math.PI - mouthAngle);
      ctx.closePath();
      ctx.fill();

      // Dapper Top Hat
      ctx.fillStyle = '#111827';
      ctx.strokeStyle = '#00f0ff';
      ctx.lineWidth = 1.5;
      ctx.fillRect(cx - 10, cy - radius - 3, 20, 3);
      ctx.strokeRect(cx - 10, cy - radius - 3, 20, 3);
      ctx.fillRect(cx - 6, cy - radius - 11, 12, 8);
      ctx.strokeRect(cx - 6, cy - radius - 11, 12, 8);
      ctx.fillStyle = '#ff2a85';
      ctx.fillRect(cx - 6, cy - radius - 5, 12, 2);

      // Monocle & Eye
      ctx.fillStyle = '#05020a';
      ctx.beginPath();
      ctx.arc(cx + 2, cy - 4, 2, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = '#00f0ff';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(cx + 2, cy - 4, 3.8, 0, Math.PI * 2);
      ctx.stroke();

      // Handlebar Mustache
      ctx.strokeStyle = '#3b1d0e';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cx - 4, cy + 3);
      ctx.quadraticCurveTo(cx, cy + 1, cx + 4, cy + 3);
      ctx.stroke();
    };

    const drawPhantom = (ghost, frightened) => {
      const x = ghost.col * TILE_SIZE;
      const y = ghost.row * TILE_SIZE;
      const cx = x + TILE_SIZE / 2;

      ctx.fillStyle = frightened ? '#1d4ed8' : ghost.color;
      ctx.beginPath();
      ctx.arc(cx, y + 13, 10, Math.PI, 0);
      ctx.lineTo(x + TILE_SIZE - 4, y + TILE_SIZE - 4);
      ctx.lineTo(x + 4, y + TILE_SIZE - 4);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#ffffff';
      ctx.fillRect(cx - 6, y + 9, 4, 5);
      ctx.fillRect(cx + 2, y + 9, 4, 5);

      ctx.fillStyle = frightened ? '#ffe600' : '#05020a';
      ctx.fillRect(cx - 5, y + 11, 2, 2);
      ctx.fillRect(cx + 3, y + 11, 2, 2);

      // Bow Tie
      ctx.fillStyle = frightened ? '#ffe600' : '#ffffff';
      ctx.beginPath();
      ctx.moveTo(cx, y + 19);
      ctx.lineTo(cx - 5, y + 16);
      ctx.lineTo(cx - 5, y + 22);
      ctx.closePath();
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(cx, y + 19);
      ctx.lineTo(cx + 5, y + 16);
      ctx.lineTo(cx + 5, y + 22);
      ctx.closePath();
      ctx.fill();
    };

    const draw = () => {
      const state = gameState.current;
      ctx.fillStyle = '#05020a';
      ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

      for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
          const val = state.grid[r][c];
          const x = c * TILE_SIZE;
          const y = r * TILE_SIZE;

          if (val === 1) {
            ctx.fillStyle = '#140c29';
            ctx.fillRect(x + 1, y + 1, TILE_SIZE - 2, TILE_SIZE - 2);
            ctx.strokeStyle = '#00f0ff';
            ctx.lineWidth = 1.5;
            ctx.strokeRect(x + 2, y + 2, TILE_SIZE - 4, TILE_SIZE - 4);
          } else if (val === 0) {
            ctx.fillStyle = '#ffe600';
            ctx.fillRect(x + TILE_SIZE / 2 - 2, y + TILE_SIZE / 2 - 2, 4, 4);
          } else if (val === 2) {
            ctx.fillStyle = '#00ff66';
            ctx.beginPath();
            ctx.arc(x + TILE_SIZE / 2, y + TILE_SIZE / 2, 6, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }

      const isFrightened = state.frightenedTimer > 0;
      for (const ghost of state.ghosts) {
        drawPhantom(ghost, isFrightened);
      }

      drawGentleman(state.player);
    };

    const loop = () => {
      update();
      draw();
      animationFrameId = requestAnimationFrame(loop);
    };

    animationFrameId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(animationFrameId);
  }, [gameStarted]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: '100%' }}>
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'center',
          gap: '24px',
          marginBottom: '12px',
          padding: '8px 16px',
          border: '2px solid #2e1a47',
          backgroundColor: '#090514',
          fontSize: '0.85rem',
        }}
      >
        <span style={{ color: '#ffe600' }}>SESSION HIGH: {sessionHighScore}</span>
        <span style={{ color: '#00f0ff' }}>STAGE: {stage}</span>
        <span style={{ color: '#00ff66' }}>LIVES: {'🎩 '.repeat(Math.max(0, lives))}</span>
      </div>

      <div style={{ display: 'flex', gap: '36px', marginBottom: '16px', fontSize: '1.2rem' }}>
        <span style={{ color: '#00f0ff' }}>SCORE: {score}</span>
        <span style={{ color: '#cbd5e1', fontSize: '0.9rem', alignSelf: 'center' }}>
          [{difficulty}]
        </span>
      </div>

      <div style={{ position: 'relative', maxWidth: '100%' }}>
        <canvas
          ref={canvasRef}
          width={CANVAS_WIDTH}
          height={CANVAS_HEIGHT}
          className="pong-canvas"
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          style={{ touchAction: 'none' }}
        />

        {(!gameStarted || gameOver) && (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              backgroundColor: 'rgba(9, 5, 20, 0.9)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '20px',
              textAlign: 'center',
              padding: '16px',
            }}
          >
            {gameOver && (
              <div>
                <h3 style={{ color: '#ff2a85', fontSize: '1.6rem', marginBottom: '8px' }}>
                  GOOD DAY, SIR! (GAME OVER)
                </h3>
                <p style={{ color: '#ffe600', fontSize: '1rem' }}>
                  STAGE {stage} &bull; FINAL SCORE: {score}
                </p>
              </div>
            )}

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', alignItems: 'center' }}>
              <span style={{ color: '#00f0ff', fontSize: '0.9rem' }}>SELECT DIFFICULTY</span>
              <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', justifyContent: 'center' }}>
                {Object.keys(DIFFICULTY_SETTINGS).map((level) => (
                  <button
                    key={level}
                    className="retro-btn"
                    onClick={() => startGame(level)}
                    style={{
                      backgroundColor: difficulty === level ? '#ffe600' : '#00ff66',
                      padding: '10px 16px',
                      fontSize: '0.9rem',
                    }}
                  >
                    {level}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(3, 52px)',
          gap: '6px',
          marginTop: '14px',
        }}
      >
        <div />
        <button className="retro-btn secondary" onClick={() => queueDirection(0, -1)}>
          ▲
        </button>
        <div />
        <button className="retro-btn secondary" onClick={() => queueDirection(-1, 0)}>
          ◀
        </button>
        <button className="retro-btn secondary" onClick={() => queueDirection(0, 1)}>
          ▼
        </button>
        <button className="retro-btn secondary" onClick={() => queueDirection(1, 0)}>
          ▶
        </button>
      </div>

      <p style={{ marginTop: '14px', fontSize: '0.85rem', color: '#9ca3af', textAlign: 'center' }}>
        CONTROLS: ARROW KEYS / WASD, SWIPE, OR D-PAD &bull; CLEAR PELLETS TO ADVANCE STAGES
      </p>
    </div>
  );
}
