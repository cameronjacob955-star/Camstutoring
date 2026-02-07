import { useParams, useNavigate } from 'react-router-dom';
import { games } from '../types/game';
import { Button } from '../components/ui/button';
import { ArrowLeft, ExternalLink } from 'lucide-react';
import { Snake } from '../games/Snake';
import { Tetris } from '../games/Tetris';
import { Breakout } from '../games/Breakout';
import { Pong } from '../games/Pong';
import { FlappyBird } from '../games/FlappyBird';
import { Game2048 } from '../games/Game2048';

const gameComponents: Record<string, React.ComponentType> = {
  Snake,
  Tetris,
  Breakout,
  Pong,
  FlappyBird,
  Game2048
};

export default function GamePage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const game = games.find(g => g.id === id);

  if (!game) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-4xl font-bold text-foreground mb-4">Game not found</h1>
          <Button onClick={() => navigate('/')}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Games
          </Button>
        </div>
      </div>
    );
  }

  const GameComponent = game.component ? gameComponents[game.component] : null;

  return (
    <div className="min-h-screen bg-background p-4">
      <div className="max-w-7xl mx-auto">
        <div className="mb-6 flex items-center justify-between">
          <Button variant="outline" onClick={() => navigate('/')}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Games
          </Button>
          {game.url && (
            <Button variant="outline" asChild>
              <a href={game.url} target="_blank" rel="noopener noreferrer">
                <ExternalLink className="mr-2 h-4 w-4" />
                Open in New Tab
              </a>
            </Button>
          )}
        </div>
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-foreground mb-2">{game.title}</h1>
          <p className="text-muted-foreground">{game.description}</p>
        </div>
        <div className="bg-card border-2 border-border rounded-xl overflow-hidden shadow-2xl">
          {game.url ? (
            <iframe
              src={game.url}
              className="w-full h-[600px] md:h-[700px] lg:h-[800px]"
              title={game.title}
              allowFullScreen
              allow="fullscreen; gamepad; microphone; camera"
            />
          ) : GameComponent ? (
            <div className="p-4">
              <GameComponent />
            </div>
          ) : (
            <div className="p-4">Game not available</div>
          )}
        </div>
      </div>
    </div>
  );
}
