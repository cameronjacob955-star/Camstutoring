import { useEffect, useRef, useState } from 'react';
import { Button } from '../components/ui/button';

export const Pong = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [playerScore, setPlayerScore] = useState(0);
  const [aiScore, setAiScore] = useState(0);
  const gameLoopRef = useRef<number>();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = 600;
    canvas.height = 400;

    const paddle = { width: 10, height: 80, speed: 6 };
    const player = { x: 20, y: canvas.height / 2 - paddle.height / 2, score: 0 };
    const ai = { x: canvas.width - 30, y: canvas.height / 2 - paddle.height / 2, score: 0 };
    const ball = { x: canvas.width / 2, y: canvas.height / 2, radius: 8, dx: 4, dy: 4 };

    let upPressed = false;
    let downPressed = false;

    const drawRect = (x: number, y: number, w: number, h: number, color: string) => {
      ctx.fillStyle = color;
      ctx.fillRect(x, y, w, h);
    };

    const drawCircle = (x: number, y: number, r: number, color: string) => {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.closePath();
    };

    const resetBall = () => {
      ball.x = canvas.width / 2;
      ball.y = canvas.height / 2;
      ball.dx = -ball.dx;
      ball.dy = Math.random() * 8 - 4;
    };

    const draw = () => {
      // Clear canvas
      ctx.fillStyle = 'hsl(240 10% 6%)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Draw center line
      ctx.strokeStyle = 'hsl(240 10% 15%)';
      ctx.setLineDash([10, 10]);
      ctx.beginPath();
      ctx.moveTo(canvas.width / 2, 0);
      ctx.lineTo(canvas.width / 2, canvas.height);
      ctx.stroke();
      ctx.setLineDash([]);

      // Draw paddles
      drawRect(player.x, player.y, paddle.width, paddle.height, 'hsl(280 90% 65%)');
      drawRect(ai.x, ai.y, paddle.width, paddle.height, 'hsl(195 100% 50%)');

      // Draw ball
      drawCircle(ball.x, ball.y, ball.radius, 'hsl(45 100% 60%)');

      // Move ball
      ball.x += ball.dx;
      ball.y += ball.dy;

      // Ball collision with top and bottom
      if (ball.y + ball.radius > canvas.height || ball.y - ball.radius < 0) {
        ball.dy = -ball.dy;
      }

      // Ball collision with paddles
      if (
        ball.x - ball.radius < player.x + paddle.width &&
        ball.y > player.y &&
        ball.y < player.y + paddle.height
      ) {
        ball.dx = Math.abs(ball.dx);
      }

      if (
        ball.x + ball.radius > ai.x &&
        ball.y > ai.y &&
        ball.y < ai.y + paddle.height
      ) {
        ball.dx = -Math.abs(ball.dx);
      }

      // Score
      if (ball.x - ball.radius < 0) {
        ai.score++;
        setAiScore(ai.score);
        resetBall();
      }

      if (ball.x + ball.radius > canvas.width) {
        player.score++;
        setPlayerScore(player.score);
        resetBall();
      }

      // Move player paddle
      if (upPressed && player.y > 0) {
        player.y -= paddle.speed;
      }
      if (downPressed && player.y < canvas.height - paddle.height) {
        player.y += paddle.speed;
      }

      // Simple AI
      const aiCenter = ai.y + paddle.height / 2;
      if (aiCenter < ball.y - 35) {
        ai.y += paddle.speed * 0.7;
      } else if (aiCenter > ball.y + 35) {
        ai.y -= paddle.speed * 0.7;
      }

      gameLoopRef.current = requestAnimationFrame(draw);
    };

    const keyDownHandler = (e: KeyboardEvent) => {
      if (e.key === 'Up' || e.key === 'ArrowUp') {
        upPressed = true;
      } else if (e.key === 'Down' || e.key === 'ArrowDown') {
        downPressed = true;
      }
    };

    const keyUpHandler = (e: KeyboardEvent) => {
      if (e.key === 'Up' || e.key === 'ArrowUp') {
        upPressed = false;
      } else if (e.key === 'Down' || e.key === 'ArrowDown') {
        downPressed = false;
      }
    };

    document.addEventListener('keydown', keyDownHandler);
    document.addEventListener('keyup', keyUpHandler);

    draw();

    return () => {
      document.removeEventListener('keydown', keyDownHandler);
      document.removeEventListener('keyup', keyUpHandler);
      if (gameLoopRef.current) cancelAnimationFrame(gameLoopRef.current);
    };
  }, []);

  const resetGame = () => {
    setPlayerScore(0);
    setAiScore(0);
  };

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="flex justify-between items-center w-full max-w-2xl">
        <div className="text-2xl font-bold text-primary">You: {playerScore}</div>
        <Button onClick={resetGame} variant="outline">Reset</Button>
        <div className="text-2xl font-bold text-secondary">AI: {aiScore}</div>
      </div>
      <canvas
        ref={canvasRef}
        className="border-2 border-border rounded-lg shadow-2xl"
      />
      <div className="text-sm text-muted-foreground">Use arrow keys to move your paddle</div>
    </div>
  );
};
