import React, { useState } from 'react';
import CyberBall from './components/CyberBall';
import CosmoKillers from './components/CosmoKillers';
import PacGentleman from './components/PacGentleman';

const GAMES_CATALOG = [
  {
    id: 'cyberball',
    title: 'CYBER BALL',
    genre: '1972 CLASSIC',
    description: 'Deflect the plasma ball past the CPU paddle in a 5-point showdown.',
    playable: true,
  },
  {
    id: 'cosmokillers',
    title: 'COSMO KILLERS',
    genre: 'SPACE SHOOTER',
    description: 'Blast descending alien waves before they breach your planetary shield.',
    playable: true,
  },
  {
    id: 'pacgentleman',
    title: 'PAC GENTLEMAN',
    genre: 'ARCADE MAZE',
    description: 'Don your top hat, clear multi-stage mazes, and outsmart dapper phantoms.',
    playable: true,
  },
];

export default function App() {
  const [activeGame, setActiveGame] = useState(null);

  const currentGameObj = GAMES_CATALOG.find((g) => g.id === activeGame);

  return (
    <div className="app-container">
      <header className="arcade-header">
        <div className="logo" onClick={() => setActiveGame(null)}>
          GameZ
        </div>
        <div className="coin-badge">FREE PLAY</div>
      </header>

      {!activeGame ? (
        <main>
          <h1 className="lobby-title">SELECT YOUR CABINET</h1>
          <div className="game-grid">
            {GAMES_CATALOG.map((game) => (
              <div
                key={game.id}
                className={`game-card ${!game.playable ? 'locked' : ''}`}
              >
                <div>
                  <div className="card-tag">{game.genre}</div>
                  <h2 className="card-title">{game.title}</h2>
                  <p className="card-desc">{game.description}</p>
                </div>

                {game.playable ? (
                  <button
                    className="retro-btn"
                    onClick={() => setActiveGame(game.id)}
                  >
                    PLAY NOW
                  </button>
                ) : (
                  <button className="retro-btn" disabled>
                    COMING SOON
                  </button>
                )}
              </div>
            ))}
          </div>
        </main>
      ) : (
        <main className="cabinet-wrapper">
          <div className="cabinet-top-bar">
            <span style={{ color: '#ffe600', fontSize: '1.1rem' }}>
              NOW PLAYING: {currentGameObj ? currentGameObj.title : ''}
            </span>
            <button
              className="retro-btn secondary"
              onClick={() => setActiveGame(null)}
            >
              &lt; BACK TO LOBBY
            </button>
          </div>

          {activeGame === 'cyberball' && <CyberBall />}
          {activeGame === 'cosmokillers' && <CosmoKillers />}
          {activeGame === 'pacgentleman' && <PacGentleman />}
        </main>
      )}
    </div>
  );
}
