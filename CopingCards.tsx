import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Lightbulb, Heart, Sparkles } from 'lucide-react';
import type { CopingCard } from '@/types/types';

interface CopingCardsProps {
  cards: CopingCard[];
  onClose: () => void;
}

export default function CopingCards({ cards, onClose }: CopingCardsProps) {
  const [flipped, setFlipped] = useState<number[]>([]);

  const toggleFlip = (index: number) => {
    setFlipped(prev =>
      prev.includes(index) ? prev.filter(i => i !== index) : [...prev, index]
    );
  };

  const icons = [Lightbulb, Heart, Sparkles];

  return (
    <div className="container max-w-6xl px-4 py-16">
      <div className="text-center space-y-4 mb-12">
        <h1 className="text-3xl md:text-4xl font-bold text-balance">
          Gentle Suggestions for Your Journey
        </h1>
        <p className="text-lg text-muted-foreground text-balance">
          Based on what you shared today, here are some personalized ways to care for yourself
        </p>
      </div>

      <div className="grid gap-8 md:grid-cols-3 mb-12">
        {cards.map((card, index) => {
          const Icon = icons[index % icons.length];
          const isFlipped = flipped.includes(index);

          return (
            <div
              key={index}
              className="perspective-1000 cursor-pointer"
              onClick={() => toggleFlip(index)}
            >
              <div
                className={`relative h-64 transition-transform duration-500 transform-style-3d ${
                  isFlipped ? 'rotate-y-180' : ''
                }`}
              >
                <Card className="absolute inset-0 backface-hidden h-full flex flex-col items-center justify-center text-center p-6 animate-gentle-glow">
                  <Icon className="h-12 w-12 mb-4 text-secondary" />
                  <CardTitle className="text-xl text-balance">{card.title}</CardTitle>
                  <p className="text-sm text-muted-foreground mt-2">Click to reveal</p>
                </Card>

                <Card className="absolute inset-0 backface-hidden rotate-y-180 h-full bg-secondary/10">
                  <CardContent className="p-6 h-full flex items-center">
                    <p className="text-sm text-pretty">{card.suggestion}</p>
                  </CardContent>
                </Card>
              </div>
            </div>
          );
        })}
      </div>

      <div className="text-center">
        <Button onClick={onClose} size="lg" className="animate-gentle-glow">
          Continue
        </Button>
      </div>

      <style>{`
        .perspective-1000 {
          perspective: 1000px;
        }
        .transform-style-3d {
          transform-style: preserve-3d;
        }
        .backface-hidden {
          backface-visibility: hidden;
        }
        .rotate-y-180 {
          transform: rotateY(180deg);
        }
      `}</style>
    </div>
  );
}
