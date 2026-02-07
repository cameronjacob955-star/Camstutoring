export interface Game {
  id: string;
  title: string;
  description: string;
  category: string;
  icon: string;
  component: string;
}

export const games: Game[] = [
  {
    id: 'snake',
    title: 'Snake',
    description: 'Classic snake game - eat the food and grow!',
    category: 'Arcade',
    icon: 'worm',
    component: 'Snake'
  },
  {
    id: 'tetris',
    title: 'Tetris',
    description: 'Stack the blocks and clear lines',
    category: 'Puzzle',
    icon: 'gamepad2',
    component: 'Tetris'
  },
  {
    id: 'breakout',
    title: 'Breakout',
    description: 'Break all the bricks with the ball',
    category: 'Arcade',
    icon: 'circle',
    component: 'Breakout'
  },
  {
    id: 'pong',
    title: 'Pong',
    description: 'Classic paddle game',
    category: 'Sports',
    icon: 'dribbble',
    component: 'Pong'
  },
  {
    id: 'flappy',
    title: 'Flappy Bird',
    description: 'Fly through the pipes',
    category: 'Arcade',
    icon: 'bird',
    component: 'FlappyBird'
  },
  {
    id: '2048',
    title: '2048',
    description: 'Combine tiles to reach 2048',
    category: 'Puzzle',
    icon: 'grid3x3',
    component: 'Game2048'
  }
];
