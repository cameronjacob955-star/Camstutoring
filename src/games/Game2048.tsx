import { useEffect, useState, useCallback } from 'react';
import { Button } from '../components/ui/button';

export const Game2048 = () => {
  const [board, setBoard] = useState<number[][]>([]);
  const [score, setScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);

  useEffect(() => {
    const initBoard = () => {
      const newBoard = Array(4).fill(null).map(() => Array(4).fill(0));
      addNewTile(newBoard);
      addNewTile(newBoard);
      return newBoard;
    };
    setBoard(initBoard());
  }, []);

  const addNewTile = (currentBoard: number[][]) => {
    const emptyCells: [number, number][] = [];
    for (let i = 0; i < 4; i++) {
      for (let j = 0; j < 4; j++) {
        if (currentBoard[i][j] === 0) {
          emptyCells.push([i, j]);
        }
      }
    }
    if (emptyCells.length > 0) {
      const [row, col] = emptyCells[Math.floor(Math.random() * emptyCells.length)];
      currentBoard[row][col] = Math.random() < 0.9 ? 2 : 4;
    }
  };

  const move = useCallback((direction: 'up' | 'down' | 'left' | 'right') => {
    if (gameOver) return;

    const newBoard = board.map(row => [...row]);
    let moved = false;
    let newScore = score;

    const slide = (row: number[]) => {
      const arr = row.filter(val => val !== 0);
      for (let i = 0; i < arr.length - 1; i++) {
        if (arr[i] === arr[i + 1]) {
          arr[i] *= 2;
          newScore += arr[i];
          arr.splice(i + 1, 1);
          moved = true;
        }
      }
      while (arr.length < 4) arr.push(0);
      return arr;
    };

    if (direction === 'left') {
      for (let i = 0; i < 4; i++) {
        const newRow = slide(newBoard[i]);
        if (JSON.stringify(newRow) !== JSON.stringify(newBoard[i])) moved = true;
        newBoard[i] = newRow;
      }
    } else if (direction === 'right') {
      for (let i = 0; i < 4; i++) {
        const reversed = [...newBoard[i]].reverse();
        const newRow = slide(reversed).reverse();
        if (JSON.stringify(newRow) !== JSON.stringify(newBoard[i])) moved = true;
        newBoard[i] = newRow;
      }
    } else if (direction === 'up') {
      for (let j = 0; j < 4; j++) {
        const column = newBoard.map(row => row[j]);
        const newColumn = slide(column);
        if (JSON.stringify(newColumn) !== JSON.stringify(column)) moved = true;
        for (let i = 0; i < 4; i++) {
          newBoard[i][j] = newColumn[i];
        }
      }
    } else if (direction === 'down') {
      for (let j = 0; j < 4; j++) {
        const column = newBoard.map(row => row[j]).reverse();
        const newColumn = slide(column).reverse();
        const originalColumn = newBoard.map(row => row[j]);
        if (JSON.stringify(newColumn) !== JSON.stringify(originalColumn)) moved = true;
        for (let i = 0; i < 4; i++) {
          newBoard[i][j] = newColumn[i];
        }
      }
    }

    if (moved) {
      addNewTile(newBoard);
      setBoard(newBoard);
      setScore(newScore);

      // Check if game over
      if (!canMove(newBoard)) {
        setGameOver(true);
      }
    }
  }, [board, gameOver, score]);

  const canMove = (currentBoard: number[][]) => {
    for (let i = 0; i < 4; i++) {
      for (let j = 0; j < 4; j++) {
        if (currentBoard[i][j] === 0) return true;
        if (j < 3 && currentBoard[i][j] === currentBoard[i][j + 1]) return true;
        if (i < 3 && currentBoard[i][j] === currentBoard[i + 1][j]) return true;
      }
    }
    return false;
  };

  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
        e.preventDefault();
        if (e.key === 'ArrowUp') move('up');
        else if (e.key === 'ArrowDown') move('down');
        else if (e.key === 'ArrowLeft') move('left');
        else if (e.key === 'ArrowRight') move('right');
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [board, gameOver, score, move]);

  const resetGame = () => {
    const newBoard = Array(4).fill(null).map(() => Array(4).fill(0));
    addNewTile(newBoard);
    addNewTile(newBoard);
    setBoard(newBoard);
    setScore(0);
    setGameOver(false);
  };

  const getTileColor = (value: number) => {
    const colors: Record<number, string> = {
      0: 'hsl(240 10% 15%)',
      2: 'hsl(280 90% 85%)',
      4: 'hsl(280 90% 75%)',
      8: 'hsl(195 100% 70%)',
      16: 'hsl(195 100% 60%)',
      32: 'hsl(45 100% 70%)',
      64: 'hsl(45 100% 60%)',
      128: 'hsl(30 100% 70%)',
      256: 'hsl(30 100% 60%)',
      512: 'hsl(120 70% 60%)',
      1024: 'hsl(120 70% 50%)',
      2048: 'hsl(0 70% 60%)',
    };
    return colors[value] || 'hsl(270 70% 60%)';
  };

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="flex justify-between items-center w-full max-w-md">
        <div className="text-2xl font-bold text-foreground">Score: {score}</div>
        <Button onClick={resetGame} variant="outline">Reset</Button>
      </div>
      <div className="grid grid-cols-4 gap-2 p-4 bg-muted rounded-xl">
        {board.map((row, i) =>
          row.map((cell, j) => (
            <div
              key={`${i}-${j}`}
              className="w-20 h-20 rounded-lg flex items-center justify-center text-2xl font-bold transition-all duration-200"
              style={{
                backgroundColor: getTileColor(cell),
                color: cell > 4 ? 'white' : 'hsl(240 10% 10%)'
              }}
            >
              {cell !== 0 && cell}
            </div>
          ))
        )}
      </div>
      {gameOver && (
        <div className="text-2xl font-bold text-destructive">Game Over! Press Reset to play again</div>
      )}
      <div className="text-sm text-muted-foreground">Use arrow keys to move tiles</div>
    </div>
  );
};
