import { useEffect, useRef, useState } from 'react';
import { Button } from '../components/ui/button';

export const Tetris = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [score, setScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const gameLoopRef = useRef<number>();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const blockSize = 30;
    const cols = 10;
    const rows = 20;
    canvas.width = blockSize * cols;
    canvas.height = blockSize * rows;

    const board: number[][] = Array(rows).fill(null).map(() => Array(cols).fill(0));

    const shapes = [
      [[1, 1, 1, 1]], // I
      [[1, 1], [1, 1]], // O
      [[1, 1, 1], [0, 1, 0]], // T
      [[1, 1, 1], [1, 0, 0]], // L
      [[1, 1, 1], [0, 0, 1]], // J
      [[1, 1, 0], [0, 1, 1]], // S
      [[0, 1, 1], [1, 1, 0]], // Z
    ];

    const colors = [
      'hsl(280 90% 65%)',
      'hsl(195 100% 50%)',
      'hsl(45 100% 60%)',
      'hsl(120 70% 50%)',
      'hsl(0 70% 60%)',
      'hsl(30 100% 60%)',
      'hsl(270 70% 60%)',
    ];

    let currentPiece = {
      shape: shapes[0],
      color: colors[0],
      x: 3,
      y: 0
    };

    let currentScore = 0;
    let dropCounter = 0;
    const dropInterval = 1000;
    let lastTime = 0;

    const newPiece = () => {
      const index = Math.floor(Math.random() * shapes.length);
      currentPiece = {
        shape: shapes[index],
        color: colors[index],
        x: Math.floor(cols / 2) - Math.floor(shapes[index][0].length / 2),
        y: 0
      };

      if (collides()) {
        setGameOver(true);
        return false;
      }
      return true;
    };

    const collides = () => {
      for (let y = 0; y < currentPiece.shape.length; y++) {
        for (let x = 0; x < currentPiece.shape[y].length; x++) {
          if (currentPiece.shape[y][x]) {
            const newX = currentPiece.x + x;
            const newY = currentPiece.y + y;
            if (newX < 0 || newX >= cols || newY >= rows || (newY >= 0 && board[newY][newX])) {
              return true;
            }
          }
        }
      }
      return false;
    };

    const merge = () => {
      currentPiece.shape.forEach((row, y) => {
        row.forEach((value, x) => {
          if (value) {
            const boardY = currentPiece.y + y;
            const boardX = currentPiece.x + x;
            if (boardY >= 0) {
              board[boardY][boardX] = 1;
            }
          }
        });
      });
    };

    const clearLines = () => {
      let linesCleared = 0;
      for (let y = rows - 1; y >= 0; y--) {
        if (board[y].every(cell => cell !== 0)) {
          board.splice(y, 1);
          board.unshift(Array(cols).fill(0));
          linesCleared++;
          y++;
        }
      }
      if (linesCleared > 0) {
        currentScore += linesCleared * 100;
        setScore(currentScore);
      }
    };

    const drop = () => {
      currentPiece.y++;
      if (collides()) {
        currentPiece.y--;
        merge();
        clearLines();
        if (!newPiece()) return false;
      }
      dropCounter = 0;
      return true;
    };

    const draw = () => {
      ctx.fillStyle = 'hsl(240 10% 6%)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Draw board
      board.forEach((row, y) => {
        row.forEach((value, x) => {
          if (value) {
            ctx.fillStyle = 'hsl(195 100% 50%)';
            ctx.fillRect(x * blockSize, y * blockSize, blockSize - 1, blockSize - 1);
          }
        });
      });

      // Draw current piece
      currentPiece.shape.forEach((row, y) => {
        row.forEach((value, x) => {
          if (value) {
            ctx.fillStyle = currentPiece.color;
            ctx.fillRect(
              (currentPiece.x + x) * blockSize,
              (currentPiece.y + y) * blockSize,
              blockSize - 1,
              blockSize - 1
            );
          }
        });
      });
    };

    const update = (time = 0) => {
      if (gameOver) return;

      const deltaTime = time - lastTime;
      lastTime = time;
      dropCounter += deltaTime;

      if (dropCounter > dropInterval) {
        if (!drop()) return;
      }

      draw();
      gameLoopRef.current = requestAnimationFrame(update);
    };

    const handleKeyPress = (e: KeyboardEvent) => {
      if (gameOver) return;

      if (e.key === 'ArrowLeft') {
        currentPiece.x--;
        if (collides()) currentPiece.x++;
      } else if (e.key === 'ArrowRight') {
        currentPiece.x++;
        if (collides()) currentPiece.x--;
      } else if (e.key === 'ArrowDown') {
        drop();
      } else if (e.key === 'ArrowUp') {
        const rotated = currentPiece.shape[0].map((_, i) =>
          currentPiece.shape.map(row => row[i]).reverse()
        );
        const previousShape = currentPiece.shape;
        currentPiece.shape = rotated;
        if (collides()) currentPiece.shape = previousShape;
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    newPiece();
    update();

    return () => {
      window.removeEventListener('keydown', handleKeyPress);
      if (gameLoopRef.current) cancelAnimationFrame(gameLoopRef.current);
    };
  }, [gameOver]);

  const resetGame = () => {
    setGameOver(false);
    setScore(0);
  };

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="flex justify-between items-center w-full max-w-md">
        <div className="text-2xl font-bold text-foreground">Score: {score}</div>
        <Button onClick={resetGame} variant="outline">Reset</Button>
      </div>
      <canvas
        ref={canvasRef}
        className="border-2 border-border rounded-lg shadow-2xl"
      />
      {gameOver && (
        <div className="text-2xl font-bold text-destructive">Game Over! Press Reset to play again</div>
      )}
      <div className="text-sm text-muted-foreground">Arrow keys: Left/Right = Move, Up = Rotate, Down = Fast drop</div>
    </div>
  );
};
