import { useEffect, useRef, useState } from 'react';
import { Button } from '../components/ui/button';

export const FlappyBird = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [score, setScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [started, setStarted] = useState(false);
  const gameLoopRef = useRef<number>();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = 400;
    canvas.height = 600;

    const bird = { x: 50, y: 250, radius: 15, velocity: 0, gravity: 0.5, jump: -8 };
    const pipes: { x: number; topHeight: number; gap: number; passed: boolean }[] = [];
    const pipeWidth = 50;
    const pipeGap = 150;
    const pipeSpeed = 2;
    let currentScore = 0;
    let frameCount = 0;

    const drawBird = () => {
      ctx.fillStyle = 'hsl(45 100% 60%)';
      ctx.beginPath();
      ctx.arc(bird.x, bird.y, bird.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.closePath();
    };

    const drawPipes = () => {
      pipes.forEach(pipe => {
        ctx.fillStyle = 'hsl(120 70% 40%)';
        // Top pipe
        ctx.fillRect(pipe.x, 0, pipeWidth, pipe.topHeight);
        // Bottom pipe
        ctx.fillRect(pipe.x, pipe.topHeight + pipe.gap, pipeWidth, canvas.height);
      });
    };

    const updatePipes = () => {
      if (frameCount % 90 === 0) {
        const topHeight = Math.random() * (canvas.height - pipeGap - 100) + 50;
        pipes.push({ x: canvas.width, topHeight, gap: pipeGap, passed: false });
      }

      pipes.forEach((pipe, index) => {
        pipe.x -= pipeSpeed;

        // Check collision
        if (
          bird.x + bird.radius > pipe.x &&
          bird.x - bird.radius < pipe.x + pipeWidth &&
          (bird.y - bird.radius < pipe.topHeight || bird.y + bird.radius > pipe.topHeight + pipe.gap)
        ) {
          setGameOver(true);
        }

        // Score
        if (!pipe.passed && bird.x > pipe.x + pipeWidth) {
          pipe.passed = true;
          currentScore++;
          setScore(currentScore);
        }

        // Remove off-screen pipes
        if (pipe.x + pipeWidth < 0) {
          pipes.splice(index, 1);
        }
      });
    };

    const draw = () => {
      if (gameOver || !started) return;

      ctx.fillStyle = 'hsl(195 70% 70%)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      drawPipes();
      drawBird();
      updatePipes();

      // Update bird
      bird.velocity += bird.gravity;
      bird.y += bird.velocity;

      // Check boundaries
      if (bird.y + bird.radius > canvas.height || bird.y - bird.radius < 0) {
        setGameOver(true);
        return;
      }

      frameCount++;
      gameLoopRef.current = requestAnimationFrame(draw);
    };

    const handleClick = () => {
      if (!started) {
        setStarted(true);
        return;
      }
      if (!gameOver) {
        bird.velocity = bird.jump;
      }
    };

    const handleKeyPress = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        e.preventDefault();
        handleClick();
      }
    };

    canvas.addEventListener('click', handleClick);
    document.addEventListener('keydown', handleKeyPress);

    if (started && !gameOver) {
      draw();
    }

    return () => {
      canvas.removeEventListener('click', handleClick);
      document.removeEventListener('keydown', handleKeyPress);
      if (gameLoopRef.current) cancelAnimationFrame(gameLoopRef.current);
    };
  }, [gameOver, started]);

  const resetGame = () => {
    setGameOver(false);
    setStarted(false);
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
        className="border-2 border-border rounded-lg shadow-2xl cursor-pointer"
      />
      {!started && !gameOver && (
        <div className="text-xl font-bold text-foreground">Click or press Space to start</div>
      )}
      {gameOver && (
        <div className="text-2xl font-bold text-destructive">Game Over! Press Reset to play again</div>
      )}
      <div className="text-sm text-muted-foreground">Click or press Space to jump</div>
    </div>
  );
};
