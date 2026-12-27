import React, { useEffect, useRef, useState } from 'react';

const CANVAS_WIDTH = 760;
const CANVAS_HEIGHT = 460;
const PADDLE_WIDTH = 14;
const PADDLE_HEIGHT = 86;
const BALL_SIZE = 14;
const WINNING_SCORE = 5;

const DIFFICULTY_SETTINGS = {
  EASY: { aiSpeed: 2.8, ballSpeed: 4.5, aiMargin: 28, label: 'EASY' },
  MEDIUM: { aiSpeed: 4.4, ballSpeed: 5.5, aiMargin: 14, label: 'MEDIUM' },
  HARD: { aiSpeed: 6.4, ballSpeed: 6.8, aiMargin: 5, label: 'HARD' },
};

export default function CyberBall() {
  const canvasRef = useRef(null);
  const [scores, setScores] = useState({ player: 0, ai: 0 });
  const [sessionWins, setSessionWins] = useState(0);
  const [bestRally, setBestRally] = useState(0);
  const [currentRally, setCurrentRally] = useState(0);
  const [difficulty, setDifficulty] = useState('MEDIUM');
  const [winner, setWinner] = useState(null);
  const [gameStarted, setGameStarted] = useState(false);

  const gameState = useRef({
    playerY: CANVAS_HEIGHT / 2 - PADDLE_HEIGHT / 2,
    aiY: CANVAS_HEIGHT / 2 - PADDLE_HEIGHT / 2,
    ballX: CANVAS_WIDTH / 2,
    ballY: CANVAS_HEIGHT / 2,
    ballSpeedX: 5.5,
    ballSpeedY: 3,
    upPressed: false,
    downPressed: false,
    playerScore: 0,
    aiScore: 0,
    rally: 0,
    isGameOver: false,
    difficulty: 'MEDIUM',
  });

  const resetBall = (direction = 1, diffKey = gameState.current.difficulty) => {
    const state = gameState.current;
    const config = DIFFICULTY_SETTINGS[diffKey];
    state.ballX = CANVAS_WIDTH / 2;
    state.ballY = CANVAS_HEIGHT / 2;
    state.ballSpeedX = config.ballSpeed * direction;
    state.ballSpeedY = (Math.random() * 6 - 3);
    state.rally = 0;
    setCurrentRally(0);
  };

  const startGame = (selectedDiff = difficulty) => {
    const state = gameState.current;
    state.difficulty = selectedDiff;
    setDifficulty(selectedDiff);
    state.playerY = CANVAS_HEIGHT / 2 - PADDLE_HEIGHT / 2;
    state.aiY = CANVAS_HEIGHT / 2 - PADDLE_HEIGHT / 2;
    state.playerScore = 0;
    state.aiScore = 0;
    state.isGameOver = false;
    setScores({ player: 0, ai: 0 });
    setWinner(null);
    setGameStarted(true);
    resetBall(Math.random() > 0.5 ? 1 : -1, selectedDiff);
  };

  const updatePaddleFromClientY = (clientY) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const scaleY = CANVAS_HEIGHT / rect.height;
    const relativeY = (clientY - rect.top) * scaleY;
    const targetY = relativeY - PADDLE_HEIGHT / 2;
    gameState.current.playerY = Math.max(
      0,
      Math.min(CANVAS_HEIGHT - PADDLE_HEIGHT, targetY)
    );
  };

  const handlePointerMove = (e) => {
    if (!gameStarted || gameState.current.isGameOver) return;
    updatePaddleFromClientY(e.clientY);
  };

  const handleTouchMove = (e) => {
    if (!gameStarted || gameState.current.isGameOver) return;
    if (e.touches && e.touches.length > 0) {
      updatePaddleFromClientY(e.touches[0].clientY);
    }
  };

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'ArrowUp' || e.key === 'ArrowDown') e.preventDefault();
      if (e.key === 'ArrowUp') gameState.current.upPressed = true;
      if (e.key === 'ArrowDown') gameState.current.downPressed = true;
    };

    const handleKeyUp = (e) => {
      if (e.key === 'ArrowUp') gameState.current.upPressed = false;
      if (e.key === 'ArrowDown') gameState.current.downPressed = false;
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

    const update = () => {
      const state = gameState.current;
      if (state.isGameOver) return;

      const config = DIFFICULTY_SETTINGS[state.difficulty];

      // Keyboard movement
      const paddleSpeed = 7.5;
      if (state.upPressed && state.playerY > 0) state.playerY -= paddleSpeed;
      if (state.downPressed && state.playerY < CANVAS_HEIGHT - PADDLE_HEIGHT) {
        state.playerY += paddleSpeed;
      }

      // AI Paddle movement
      const aiCenter = state.aiY + PADDLE_HEIGHT / 2;
      if (aiCenter < state.ballY - config.aiMargin && state.aiY < CANVAS_HEIGHT - PADDLE_HEIGHT) {
        state.aiY += config.aiSpeed;
      } else if (aiCenter > state.ballY + config.aiMargin && state.aiY > 0) {
        state.aiY -= config.aiSpeed;
      }

      // Move Ball
      state.ballX += state.ballSpeedX;
      state.ballY += state.ballSpeedY;

      // Top/Bottom wall bounce
      if (state.ballY <= 0 || state.ballY + BALL_SIZE >= CANVAS_HEIGHT) {
        state.ballSpeedY = -state.ballSpeedY;
      }

      // Player Paddle Hit
      if (
        state.ballX <= 20 + PADDLE_WIDTH &&
        state.ballX >= 20 &&
        state.ballY + BALL_SIZE >= state.playerY &&
        state.ballY <= state.playerY + PADDLE_HEIGHT &&
        state.ballSpeedX < 0
      ) {
        state.ballSpeedX = Math.abs(state.ballSpeedX) * 1.05;
        const hitPoint = state.ballY + BALL_SIZE / 2 - (state.playerY + PADDLE_HEIGHT / 2);
        state.ballSpeedY = hitPoint * 0.16;

        state.rally += 1;
        setCurrentRally(state.rally);
        setBestRally((prev) => Math.max(prev, state.rally));
      }

      // AI Paddle Hit
      if (
        state.ballX + BALL_SIZE >= CANVAS_WIDTH - 20 - PADDLE_WIDTH &&
        state.ballX + BALL_SIZE <= CANVAS_WIDTH - 20 &&
        state.ballY + BALL_SIZE >= state.aiY &&
        state.ballY <= state.aiY + PADDLE_HEIGHT &&
        state.ballSpeedX > 0
      ) {
        state.ballSpeedX = -Math.abs(state.ballSpeedX) * 1.05;
        const hitPoint = state.ballY + BALL_SIZE / 2 - (state.aiY + PADDLE_HEIGHT / 2);
        state.ballSpeedY = hitPoint * 0.16;
      }

      // Scoring
      if (state.ballX < 0) {
        state.aiScore += 1;
        setScores({ player: state.playerScore, ai: state.aiScore });
        if (state.aiScore >= WINNING_SCORE) {
          state.isGameOver = true;
          setWinner('CPU');
        } else {
          resetBall(1);
        }
      } else if (state.ballX > CANVAS_WIDTH) {
        state.playerScore += 1;
        setScores({ player: state.playerScore, ai: state.aiScore });
        if (state.playerScore >= WINNING_SCORE) {
          state.isGameOver = true;
          setWinner('PLAYER 1');
          setSessionWins((prev) => prev + 1);
        } else {
          resetBall(-1);
        }
      }
    };

    const draw = () => {
      const state = gameState.current;
      ctx.fillStyle = '#05020a';
      ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

      // Center Net
      ctx.setLineDash([12, 12]);
      ctx.beginPath();
      ctx.moveTo(CANVAS_WIDTH / 2, 0);
      ctx.lineTo(CANVAS_WIDTH / 2, CANVAS_HEIGHT);
      ctx.strokeStyle = '#2e1a47';
      ctx.lineWidth = 4;
      ctx.stroke();
      ctx.setLineDash([]);

      // Left Paddle (Neon Cyan)
      ctx.fillStyle = '#00f0ff';
      ctx.fillRect(20, state.playerY, PADDLE_WIDTH, PADDLE_HEIGHT);

      // Right Paddle (Neon Pink)
      ctx.fillStyle = '#ff2a85';
      ctx.fillRect(CANVAS_WIDTH - 20 - PADDLE_WIDTH, state.aiY, PADDLE_WIDTH, PADDLE_HEIGHT);

      // Square Pixel Ball (Neon Yellow)
      ctx.fillStyle = '#ffe600';
      ctx.fillRect(state.ballX, state.ballY, BALL_SIZE, BALL_SIZE);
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
      {/* Session High Score Banner (Resets on page refresh or leaving Cyber Ball) */}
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
        <span style={{ color: '#00ff66' }}>SESSION WINS: {sessionWins}</span>
        <span style={{ color: '#ffe600' }}>BEST RALLY: {bestRally}</span>
        <span style={{ color: '#9ca3af' }}>CURRENT RALLY: {currentRally}</span>
      </div>

      {/* Live Match Score */}
      <div style={{ display: 'flex', gap: '48px', marginBottom: '16px', fontSize: '1.25rem' }}>
        <span style={{ color: '#00f0ff' }}>1P: {scores.player}</span>
        <span style={{ color: '#cbd5e1', fontSize: '0.9rem', alignSelf: 'center' }}>
          [{difficulty}]
        </span>
        <span style={{ color: '#ff2a85' }}>CPU: {scores.ai}</span>
      </div>

      <div style={{ position: 'relative', maxWidth: '100%' }}>
        <canvas
          ref={canvasRef}
          width={CANVAS_WIDTH}
          height={CANVAS_HEIGHT}
          className="pong-canvas"
          onPointerMove={handlePointerMove}
          onTouchMove={handleTouchMove}
          style={{ touchAction: 'none', cursor: gameStarted && !winner ? 'ns-resize' : 'default' }}
        />

        {(!gameStarted || winner) && (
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
            {winner && (
              <h3 style={{ color: '#ffe600', fontSize: '1.6rem' }}>
                {winner} WINS!
              </h3>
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
        CONTROLS: [UP/DOWN] ARROWS, MOUSE, OR TOUCH &bull; FIRST TO {WINNING_SCORE} POINTS
      </p>
    </div>
  );
}
