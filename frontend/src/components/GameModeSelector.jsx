import React from 'react';
import { motion } from 'framer-motion';
import { Card } from './ui/card';
import { Button } from './ui/button';
import { Bot, Users, ArrowLeft, Cpu } from 'lucide-react';
import { AI_LEVELS } from '../utils/aiOpponent';

const GameModeSelector = ({ onSelectMode, onBack }) => {
  const aiLevels = Object.values(AI_LEVELS);

  return (
    <div className="w-full max-w-2xl mx-auto space-y-6 p-4">
      <div className="flex items-center gap-4 mb-6">
        <Button variant="ghost" size="icon" onClick={onBack}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div>
          <h2 className="text-2xl font-bold text-foreground">Select Game Mode</h2>
          <p className="text-sm text-muted-foreground">Choose how you want to play</p>
        </div>
      </div>

      <div className="grid gap-4">
        {/* Local 2 Player */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <Card 
            className="p-6 cursor-pointer hover:bg-muted/50 transition-all hover:scale-[1.01] border-2 border-transparent hover:border-primary/30"
            onClick={() => onSelectMode({ type: 'local' })}
          >
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center">
                <Users className="h-8 w-8 text-white" />
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-lg text-foreground">Local 2 Player</h3>
                <p className="text-sm text-muted-foreground">Play with a friend on the same device</p>
              </div>
            </div>
          </Card>
        </motion.div>

        {/* AI Section Header */}
        <div className="flex items-center gap-2 mt-4 mb-2">
          <Bot className="h-5 w-5 text-muted-foreground" />
          <span className="text-sm font-medium text-muted-foreground">Play vs AI</span>
          <div className="flex-1 h-px bg-border" />
        </div>

        {/* AI Difficulty Options */}
        {aiLevels.map((level, index) => (
          <motion.div
            key={level.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 + index * 0.1 }}
          >
            <Card 
              className="p-5 cursor-pointer hover:bg-muted/50 transition-all hover:scale-[1.01] border-2 border-transparent hover:border-primary/30"
              onClick={() => onSelectMode({ type: 'ai', difficulty: level.id })}
            >
              <div className="flex items-center gap-4">
                <div 
                  className="w-14 h-14 rounded-xl flex items-center justify-center text-2xl"
                  style={{ backgroundColor: `${level.color}20` }}
                >
                  {level.icon}
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold text-foreground">{level.name}</h3>
                    <Cpu className="h-4 w-4 text-muted-foreground" />
                  </div>
                  <p className="text-sm text-muted-foreground">{level.description}</p>
                </div>
                <div className="flex flex-col items-end gap-1">
                  <div className="flex gap-1">
                    {[...Array(4)].map((_, i) => (
                      <div
                        key={i}
                        className={`w-2 h-2 rounded-full ${
                          i < (index + 1) 
                            ? 'bg-primary' 
                            : 'bg-muted'
                        }`}
                      />
                    ))}
                  </div>
                  <span className="text-xs text-muted-foreground">
                    {Math.round(level.accuracy * 100)}% accuracy
                  </span>
                </div>
              </div>
            </Card>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

export default GameModeSelector;
