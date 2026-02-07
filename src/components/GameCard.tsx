import { Card } from './ui/card';
import { Game } from '../types/game';
import { useNavigate } from 'react-router-dom';
import { Badge } from './ui/badge';
import * as Icons from 'lucide-react';

interface GameCardProps {
  game: Game;
}

export const GameCard = ({ game }: GameCardProps) => {
  const navigate = useNavigate();
  
  const IconComponent = Icons[game.icon as keyof typeof Icons] as React.ComponentType<{ className?: string }>;

  return (
    <Card
      className="group relative overflow-hidden cursor-pointer transition-all duration-300 hover:scale-105 hover:shadow-2xl border-2 border-border bg-card"
      onClick={() => navigate(`/game/${game.id}`)}
    >
      <div className="aspect-square bg-gradient-to-br from-primary/20 to-secondary/20 flex items-center justify-center">
        {IconComponent && <IconComponent className="h-32 w-32 text-foreground/80" />}
      </div>
      <div className="p-4">
        <div className="flex items-start justify-between gap-2 mb-2">
          <h3 className="text-xl font-bold text-foreground">{game.title}</h3>
          <Badge variant="secondary" className="shrink-0">
            {game.category}
          </Badge>
        </div>
        <p className="text-sm text-muted-foreground">{game.description}</p>
      </div>
      <div className="absolute inset-0 bg-gradient-to-t from-primary/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
    </Card>
  );
};
