import { useState, useEffect } from 'react';

type GameMode = 'pvp' | 'pvc';

export default function App() {
  const [board, setBoard] = useState<(string | null)[]>(Array(9).fill(null));
  const [xIsNext, setXIsNext] = useState<boolean>(true);
  const [gameMode, setGameMode] = useState<GameMode>('pvc'); // Default to vs Computer
  const [isComputerThinking, setIsComputerThinking] = useState<boolean>(false);

  const calculateWinner = (squares: (string | null)[]) => {
    const lines = [
      [0, 1, 2], [3, 4, 5], [6, 7, 8],
      [0, 3, 6], [1, 4, 7], [2, 5, 8],
      [0, 4, 8], [2, 4, 6]
    ];
    for (let i = 0; i < lines.length; i++) {
        const [a, b, c] = lines[i];
      if (squares[a] && squares[a] === squares[b] && squares[a] === squares[c]) {
        return { winner: squares[a], line: lines[i] };
      }
    }
    return null;
  };

  const result = calculateWinner(board);
  const winner = result?.winner;
  const winningLine = result?.line;
  const isDraw = !winner && board.every((square) => square !== null);

  // Simple hardcoded AI for Tic-Tac-Toe
  const getComputerMove = (squares: (string | null)[]): number => {
    const lines = [
      [0, 1, 2], [3, 4, 5], [6, 7, 8],
      [0, 3, 6], [1, 4, 7], [2, 5, 8],
      [0, 4, 8], [2, 4, 6]
    ];

    // 1. Can we Win?
    for (let i = 0; i < lines.length; i++) {
      const [a, b, c] = lines[i];
      if (squares[a] === 'O' && squares[b] === 'O' && !squares[c]) return c;
      if (squares[a] === 'O' && squares[c] === 'O' && !squares[b]) return b;
      if (squares[b] === 'O' && squares[c] === 'O' && !squares[a]) return a;
    }
    // 2. Do we need to Block?
    for (let i = 0; i < lines.length; i++) {
      const [a, b, c] = lines[i];
      if (squares[a] === 'X' && squares[b] === 'X' && !squares[c]) return c;
      if (squares[a] === 'X' && squares[c] === 'X' && !squares[b]) return b;
      if (squares[b] === 'X' && squares[c] === 'X' && !squares[a]) return a;
    }
    // 3. Take the Center if open
    if (!squares[4]) return 4;
    
    // 4. Take random available Corner
    const corners = [0, 2, 6, 8].filter(i => !squares[i]);
    if (corners.length > 0) return corners[Math.floor(Math.random() * corners.length)];
    
    // 5. Take random available Side
    const empty = squares.map((s, i) => s === null ? i : null).filter(i => i !== null) as number[];
    return empty.length > 0 ? empty[Math.floor(Math.random() * empty.length)] : -1;
  };

  // Execute computer move
  useEffect(() => {
    // Only act if mode is Player vs Computer, it is O's turn, and game is active
    if (gameMode === 'pvc' && !xIsNext && !winner && !isDraw) {
      setIsComputerThinking(true);
      const timer = setTimeout(() => {
        const move = getComputerMove(board);
        if (move !== -1) {
          const newBoard = [...board];
          newBoard[move] = 'O';
          setBoard(newBoard);
          setXIsNext(true);
        }
        setIsComputerThinking(false);
      }, 700); // 700ms simulation of "thinking"

      return () => clearTimeout(timer); // cleanup if re-renders
    }
  }, [gameMode, xIsNext, board, winner, isDraw]);

  const handlePlayerClick = (index: number) => {
    // Block if cell is taken, game is over, or computer is playing
    if (board[index] || winner || isDraw || isComputerThinking) return;
    
    // In PvC mode, humans can only play as X
    if (gameMode === 'pvc' && !xIsNext) return;

    const newBoard = [...board];
    newBoard[index] = xIsNext ? 'X' : 'O';
    setBoard(newBoard);
    setXIsNext(!xIsNext);
  };

  const resetGame = () => {
    setBoard(Array(9).fill(null));
    setXIsNext(true);
    setIsComputerThinking(false);
  };

  const switchMode = (mode: GameMode) => {
    setGameMode(mode);
    resetGame();
  }

  // Dynamically calculate the CSS placing for the glowing strike-through line
  const getLineStyles = (line: number[]): React.CSSProperties => {
    if (!line) return {};
    const isHorizontal = line[0] + 1 === line[1];
    const isVertical = line[0] + 3 === line[1];
    const isDiag1 = line[0] === 0 && line[2] === 8;
    const isDiag2 = line[0] === 2 && line[2] === 6;

    const baseStyle: React.CSSProperties = { position: 'absolute', borderRadius: '9999px' };

    if (isHorizontal) {
      const topPercent = line[0] === 0 ? '17%' : line[0] === 3 ? '50%' : '83%';
      return { ...baseStyle, top: topPercent, left: '2%', width: '96%', height: '10px', transform: 'translateY(-50%)' };
    }
    if (isVertical) {
      const leftPercent = line[0] === 0 ? '17%' : line[0] === 1 ? '50%' : '83%';
      return { ...baseStyle, left: leftPercent, top: '2%', width: '10px', height: '96%', transform: 'translateX(-50%)' };
    }
    if (isDiag1) {
      return { ...baseStyle, top: '50%', left: '50%', width: '130%', height: '10px', transform: 'translate(-50%, -50%) rotate(45deg)' };
    }
    if (isDiag2) {
      return { ...baseStyle, top: '50%', left: '50%', width: '130%', height: '10px', transform: 'translate(-50%, -50%) rotate(-45deg)' };
    }
    return baseStyle;
  };

  return (
    <main className="flex-1 flex flex-col items-center justify-center p-6 relative w-full overflow-hidden min-h-screen">
      {/* Decorative Floating Elements */}
      <div className="absolute inset-0 -z-10 pointer-events-none overflow-hidden">
        <div className="absolute top-1/4 -left-20 w-96 h-96 bg-primary-container/10 blur-[120px] rounded-full"></div>
        <div className="absolute bottom-1/4 -right-20 w-96 h-96 bg-secondary-container/10 blur-[120px] rounded-full"></div>
      </div>

      {/* Mode Selector */}
      <div className="flex gap-4 mb-8 z-10">
        <button
          onClick={() => switchMode('pvc')}
          className={`px-6 py-2 rounded-full font-label-bold uppercase tracking-widest transition-all ${
            gameMode === 'pvc'
              ? 'bg-secondary text-on-secondary shadow-[0_0_15px_rgba(255,36,228,0.5)]'
              : 'glass-card text-on-surface hover:bg-white/10'
          }`}
        >
          1 VS CPU
        </button>
        <button
          onClick={() => switchMode('pvp')}
          className={`px-6 py-2 rounded-full font-label-bold uppercase tracking-widest transition-all ${
            gameMode === 'pvp'
              ? 'bg-primary-container text-on-primary shadow-[0_0_15px_rgba(0,243,255,0.5)]'
              : 'glass-card text-on-surface hover:bg-white/10'
          }`}
        >
          1 VS 1
        </button>
      </div>

      {/* Game State Header */}
      <div className="mb-10 h-12 flex items-center justify-center">
        {winner ? (
          <h2 className="font-headline-lg text-headline-lg text-white">
            PLAYER <span className={winner === 'X' ? 'text-primary-container neon-glow-cyan' : 'text-secondary neon-glow-pink'}>{winner}</span> WINS!
          </h2>
        ) : isDraw ? (
          <h2 className="font-headline-lg text-headline-lg text-white">
            DRAW!
          </h2>
        ) : (
          <div className="glass-card px-6 py-2 rounded-full border-primary-container/30 flex items-center gap-3 transition-opacity w-56 justify-center">
            <div className={`w-2 h-2 rounded-full animate-pulse ${
               isComputerThinking 
                ? 'bg-slate-400 shadow-[0_0_8px_rgba(255,255,255,0.5)]'
                : xIsNext 
                  ? 'bg-primary-container shadow-[0_0_8px_#00f3ff]' 
                  : 'bg-secondary shadow-[0_0_8px_#ff24e4]'
              }`}
            ></div>
            <span className={`font-label-bold text-label-bold uppercase tracking-widest ${
               isComputerThinking 
                 ? 'text-slate-300' 
                 : xIsNext 
                   ? 'text-primary-container' 
                   : 'text-secondary'
              }`}
            >
              {isComputerThinking 
                ? 'CPU THINKING...' 
                : `Player ${xIsNext ? 'X' : 'O'}'s Turn`
              }
            </span>
          </div>
        )}
      </div>

      {/* Game Board Container */}
      <div className="relative inline-block mb-4">
        <div className="grid grid-cols-3 gap-grid-gap bg-white/5 p-grid-gap rounded-xl border border-white/10 backdrop-blur-sm relative z-0">
          {board.map((cell, index) => {
            const isClickable = !cell && !winner && !(gameMode === 'pvc' && !xIsNext) && !isComputerThinking;
            return (
              <button
                key={index}
                onClick={() => handlePlayerClick(index)}
                className={`w-24 h-24 sm:w-32 sm:h-32 glass-card rounded-lg flex items-center justify-center transition-all group ${
                  isClickable ? 'hover:bg-white/10 active:scale-95 cursor-pointer' : 'cursor-default'
                }`}
                disabled={!isClickable}
              >
                {cell === 'X' && (
                  <span className="font-display-x-o text-display-x-o text-primary-container neon-glow-cyan">X</span>
                )}
                {cell === 'O' && (
                  <span className="font-display-x-o text-display-x-o text-secondary neon-glow-pink">O</span>
                )}
              </button>
            )
          })}
        </div>

        {/* Glow Strike-through Line */}
        {winningLine && (
          <div
            className={`z-20 pointer-events-none animate-pulse ${
              winner === 'X' ? 'bg-primary-container shadow-[0_0_20px_#00f3ff]' : 'bg-secondary shadow-[0_0_20px_#ff24e4]'
            }`}
            style={getLineStyles(winningLine)}
          />
        )}
      </div>

      {/* Reset Action */}
      <div className="mt-8 flex justify-center">
        <button
          onClick={resetGame}
          className="bg-primary-container text-on-primary px-8 py-3 rounded-lg font-label-bold uppercase tracking-widest shadow-[0_0_20px_rgba(0,243,255,0.5)] hover:scale-105 active:scale-95 transition-all flex items-center gap-2"
        >
          <span className="material-symbols-outlined">restart_alt</span>
          Reset Game
        </button>
      </div>
    </main>
  );
}
