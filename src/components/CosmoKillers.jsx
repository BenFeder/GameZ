import React, { useEffect, useRef, useState } from 'react';

const CANVAS_WIDTH = 760;
const CANVAS_HEIGHT = 480;
const PLAYER_WIDTH = 44;
const PLAYER_HEIGHT = 24;
const BULLET_WIDTH = 4;
const BULLET_HEIGHT = 14;
const ALIEN_ROWS = 4;
const ALIEN_COLS = 9;
const ALIEN_WIDTH = 36;
const ALIEN_HEIGHT = 24;

const DIFFICULTY_SETTINGS = {
  EASY: { alienSpeed: 0.7, dropStep: 14, fireChance: 0.008, enemyBulletSpeed: 3.2 },
  MEDIUM: { alienSpeed: 1.15, dropStep: 18, fireChance: 0.016, enemyBulletSpeed: 4.4 },
  HARD: { alienSpeed: 1.75, dropStep: 22, fireChance: 0.028, enemyBulletSpeed: 5.8 },
};

export default function CosmoKillers() {
  const canvasRef = useRef(null);
  const [score, setScore] = useState(0);
  const [sessionHighScore, setSessionHighScore] = useState(0);
  const [wave, setWave] = useState(1);
  const [lives, setLives] = useState(3);
  const [difficulty, setDifficulty] = useState('MEDIUM');
  const [gameOver, setGameOver] = useState(false);
  const [gameStarted, setGameStarted] = useState(false);

  const gameState = useRef({
    playerX: CANVAS_WIDTH / 2 - PLAYER_WIDTH / 2,
    leftPressed: false,
    rightPressed: false,
    shootPressed: false,
    lastShotTime: 0,
    playerBullets: [],
    enemyBullets: [],
    aliens: [],
    alienDir: 1,
    alienSpeed: 1.15,
    score: 0,
    wave: 1,
    lives: 3,
    isGameOver: false,
    difficulty: 'MEDIUM',
  });

  const spawnWave = (waveNum, diffKey) => {
    const config = DIFFICULTY_SETTINGS[diffKey];
    const aliens = [];
    const startX = 95;
    const startY = 50;
    const gapX = 62;
    const gapY = 42;

    const rowColors = ['#ff2a85', '#ffe600', '#00f0ff', '#00ff66'];
    const rowPoints = [40, 30, 20, 10];

    for (let r = 0; r < ALIEN_ROWS; r++) {
      for (let c = 0; c < ALIEN_COLS; c++) {
        aliens.push({
          x: startX + c * gapX,
          y: startY + r * gapY,
          alive: true,
          color: rowColors[r % rowColors.length],
          points: rowPoints[r % rowPoints.length],
          row: r,
        });
      }
    }

    const state = gameState.current;
    state.aliens = aliens;
    state.alienDir = 1;
    state.alienSpeed = config.alienSpeed + (waveNum - 1) * 0.22;
    state.playerBullets = [];
    state.enemyBullets = [];
  };

  const startGame = (selectedDiff = difficulty) => {
    const state = gameState.current;
    state.difficulty = selectedDiff;
    setDifficulty(selectedDiff);
    state.playerX = CANVAS_WIDTH / 2 - PLAYER_WIDTH / 2;
    state.score = 0;
    state.wave = 1;
    state.lives = 3;
    state.isGameOver = false;

    setScore(0);
    setWave(1);
    setLives(3);
    setGameOver(false);
    setGameStarted(true);

    spawnWave(1, selectedDiff);
  };

  const firePlayerBullet = () => {
    const state = gameState.current;
    if (!gameStarted || state.isGameOver) return;
    const now = Date.now();
    if (now - state.lastShotTime < 260) return;
    state.lastShotTime = now;
    state.playerBullets.push({
      x: state.playerX + PLAYER_WIDTH / 2 - BULLET_WIDTH / 2,
      y: CANVAS_HEIGHT - PLAYER_HEIGHT - 24,
    });
  };

  const updatePlayerFromClientX = (clientX) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const scaleX = CANVAS_WIDTH / rect.width;
    const relativeX = (clientX - rect.top * 0 - rect.left) * scaleX;
    const targetX = relativeX - PLAYER_WIDTH / 2;
    gameState.current.playerX = Math.max(
      12,
      Math.min(CANVAS_WIDTH - PLAYER_WIDTH - 12, targetX)
    );
  };

  const handlePointerMove = (e) => {
    if (!gameStarted || gameState.current.isGameOver) return;
    updatePlayerFromClientX(e.clientX);
  };

  const handleTouchMove = (e) => {
    if (!gameStarted || gameState.current.isGameOver) return;
    if (e.touches && e.touches.length > 0) {
      updatePlayerFromClientX(e.touches[0].clientX);
      firePlayerBullet();
    }
  };

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (['ArrowLeft', 'ArrowRight', 'Space', ' '].includes(e.key)) {
        e.preventDefault();
      }
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        gameState.current.leftPressed = true;
      }
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        gameState.current.rightPressed = true;
      }
      if (e.key === ' ' || e.key === 'ArrowUp') {
        gameState.current.shootPressed = true;
      }
    };

    const handleKeyUp = (e) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        gameState.current.leftPressed = false;
      }
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        gameState.current.rightPressed = false;
      }
      if (e.key === ' ' || e.key === 'ArrowUp') {
        gameState.current.shootPressed = false;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, []);

  useEffect(() => {
    if (!gameStarted) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    let animationFrameId;

    const triggerPlayerHit = () => {
      const state = gameState.current;
      state.lives -= 1;
      setLives(state.lives);
      state.enemyBullets = [];
      state.playerX = CANVAS_WIDTH / 2 - PLAYER_WIDTH / 2;

      if (state.lives <= 0) {
        state.isGameOver = true;
        setGameOver(true);
      }
    };

    const update = () => {
      const state = gameState.current;
      if (state.isGameOver) return;

      const config = DIFFICULTY_SETTINGS[state.difficulty];

      // Move Player Ship
      const shipSpeed = 6.5;
      if (state.leftPressed && state.playerX > 12) {
        state.playerX -= shipSpeed;
      }
      if (state.rightPressed && state.playerX < CANVAS_WIDTH - PLAYER_WIDTH - 12) {
        state.playerX += shipSpeed;
      }
      if (state.shootPressed) {
        firePlayerBullet();
      }

      // Move Player Bullets
      state.playerBullets = state.playerBullets
        .map((b) => ({ ...b, y: b.y - 8 }))
        .filter((b) => b.y + BULLET_HEIGHT > 0);

      // Move Aliens
      let hitEdge = false;
      const aliveAliens = state.aliens.filter((a) => a.alive);

      if (aliveAliens.length === 0) {
        state.wave += 1;
        setWave(state.wave);
        spawnWave(state.wave, state.difficulty);
        return;
      }

      for (const alien of aliveAliens) {
        alien.x += state.alienSpeed * state.alienDir;
        if (alien.x <= 16 || alien.x + ALIEN_WIDTH >= CANVAS_WIDTH - 16) {
          hitEdge = true;
        }
      }

      if (hitEdge) {
        state.alienDir *= -1;
        for (const alien of aliveAliens) {
          alien.y += config.dropStep;
          if (alien.y + ALIEN_HEIGHT >= CANVAS_HEIGHT - PLAYER_HEIGHT - 24) {
            state.isGameOver = true;
            setGameOver(true);
            return;
          }
        }
      }

      // Enemy Firing
      if (Math.random() < config.fireChance && aliveAliens.length > 0) {
        const shooter = aliveAliens[Math.floor(Math.random() * aliveAliens.length)];
        state.enemyBullets.push({
          x: shooter.x + ALIEN_WIDTH / 2 - BULLET_WIDTH / 2,
          y: shooter.y + ALIEN_HEIGHT,
        });
      }

      // Move Enemy Bullets
      state.enemyBullets = state.enemyBullets
        .map((b) => ({ ...b, y: b.y + config.enemyBulletSpeed }))
        .filter((b) => b.y < CANVAS_HEIGHT);

      // Player Bullets vs Aliens Collision
      for (let i = state.playerBullets.length - 1; i >= 0; i--) {
        const b = state.playerBullets[i];
        let bulletUsed = false;

        for (const alien of aliveAliens) {
          if (
            b.x < alien.x + ALIEN_WIDTH &&
            b.x + BULLET_WIDTH > alien.x &&
            b.y < alien.y + ALIEN_HEIGHT &&
            b.y + BULLET_HEIGHT > alien.y
          ) {
            alien.alive = false;
            bulletUsed = true;
            state.score += alien.points;
            setScore(state.score);
            setSessionHighScore((prev) => Math.max(prev, state.score));
            break;
          }
        }

        if (bulletUsed) {
          state.playerBullets.splice(i, 1);
        }
      }

      // Enemy Bullets vs Player Ship Collision
      const playerY = CANVAS_HEIGHT - PLAYER_HEIGHT - 16;
      for (let i = state.enemyBullets.length - 1; i >= 0; i--) {
        const b = state.enemyBullets[i];
        if (
          b.x < state.playerX + PLAYER_WIDTH &&
          b.x + BULLET_WIDTH > state.playerX &&
          b.y < playerY + PLAYER_HEIGHT &&
          b.y + BULLET_HEIGHT > playerY
        ) {
          state.enemyBullets.splice(i, 1);
          triggerPlayerHit();
          break;
        }
      }
    };

    const drawPixelAlien = (alien) => {
      ctx.fillStyle = alien.color;
      // Main body
      ctx.fillRect(alien.x + 6, alien.y + 4, ALIEN_WIDTH - 12, ALIEN_HEIGHT - 8);
      // Side pods
      ctx.fillRect(alien.x, alien.y + 8, 6, 10);
      ctx.fillRect(alien.x + ALIEN_WIDTH - 6, alien.y + 8, 6, 10);
      // Antennae
      ctx.fillRect(alien.x + 8, alien.y, 4, 4);
      ctx.fillRect(alien.x + ALIEN_WIDTH - 12, alien.y, 4, 4);
      // Eyes
      ctx.fillStyle = '#05020a';
      ctx.fillRect(alien.x + 10, alien.y + 9, 4, 4);
      ctx.fillRect(alien.x + ALIEN_WIDTH - 14, alien.y + 9, 4, 4);
    };

    const draw = () => {
      const state = gameState.current;
      ctx.fillStyle = '#05020a';
      ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

      // Subtle Starfield
      ctx.fillStyle = '#2e1a47';
      for (let i = 0; i < 24; i++) {
        const sx = (i * 97) % CANVAS_WIDTH;
        const sy = (i * 53) % CANVAS_HEIGHT;
        ctx.fillRect(sx, sy, 2, 2);
      }

      // Draw Aliens
      for (const alien of state.aliens) {
        if (alien.alive) drawPixelAlien(alien);
      }

      // Draw Player Ship (Neon Cyan Cannon)
      const playerY = CANVAS_HEIGHT - PLAYER_HEIGHT - 16;
      ctx.fillStyle = '#00f0ff';
      ctx.fillRect(state.playerX, playerY + 8, PLAYER_WIDTH, PLAYER_HEIGHT - 8);
      ctx.fillRect(state.playerX + 10, playerY + 3, PLAYER_WIDTH - 20, 6);
      ctx.fillRect(state.playerX + PLAYER_WIDTH / 2 - 3, playerY - 2, 6, 6);

      // Draw Player Lasers
      ctx.fillStyle = '#00ff66';
      for (const b of state.playerBullets) {
        ctx.fillRect(b.x, b.y, BULLET_WIDTH, BULLET_HEIGHT);
      }

      // Draw Enemy Lasers
      ctx.fillStyle = '#ff2a85';
      for (const b of state.enemyBullets) {
        ctx.fillRect(b.x, b.y, BULLET_WIDTH, BULLET_HEIGHT);
      }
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
      {/* Session High Score Banner */}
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
        <span style={{ color: '#00f0ff' }}>WAVE: {wave}</span>
        <span style={{ color: '#00ff66' }}>LIVES: {'▲ '.repeat(Math.max(0, lives))}</span>
      </div>

      {/* Live Score */}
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
          onPointerMove={handlePointerMove}
          onClick={firePlayerBullet}
          onTouchMove={handleTouchMove}
          style={{ touchAction: 'none', cursor: gameStarted && !gameOver ? 'crosshair' : 'default' }}
        />

        {(!gameStarted || gameOver) && (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              backgroundColor: 'rgba(9, 5, 20, 0.88)',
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
                  GAME OVER
                </h3>
                <p style={{ color: '#ffe600', fontSize: '1rem' }}>FINAL SCORE: {score}</p>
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

      <p style={{ marginTop: '18px', fontSize: '0.85rem', color: '#9ca3af', textAlign: 'center' }}>
        CONTROLS: [LEFT/RIGHT] ARROWS + [SPACE] TO FIRE, OR MOUSE / TOUCH &bull; CLEAR ALL WAVES
      </p>
    </div>
  );
}
