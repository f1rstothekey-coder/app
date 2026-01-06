import React from 'react';
import { motion } from 'framer-motion';
import { X, Target, Trophy, Zap, Shield } from 'lucide-react';
import { Button } from './ui/button';

const GameRules = ({ onClose }) => {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
      className="fixed inset-0 bg-background/80 backdrop-blur-md flex items-center justify-center z-50 p-4"
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        onClick={(e) => e.stopPropagation()}
        className="card-game max-w-2xl w-full max-h-[80vh] overflow-y-auto"
      >
        {/* Header */}
        <div className="flex items-center justify-between mb-6 pb-4 border-b border-border">
          <h2 className="text-2xl font-bold text-foreground">How to Play</h2>
          <Button
            variant="ghost"
            size="icon"
            onClick={onClose}
            className="rounded-xl"
          >
            <X className="h-5 w-5" />
          </Button>
        </div>

        {/* Rules Content */}
        <div className="space-y-6">
          {/* Objective */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <Trophy className="h-5 w-5 text-primary" />
              <h3 className="text-lg font-semibold text-foreground">Objective</h3>
            </div>
            <p className="text-sm text-muted-foreground">
              Score points by launching your marble to hit your opponent's marble in the arena.
              The player with the most points wins!
            </p>
          </div>

          {/* Controls */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <Target className="h-5 w-5 text-primary" />
              <h3 className="text-lg font-semibold text-foreground">Controls</h3>
            </div>
            <div className="space-y-3">
              <div className="p-3 rounded-lg bg-muted/50">
                <p className="text-sm font-medium text-foreground mb-1">1. Aim Your Shot</p>
                <p className="text-xs text-muted-foreground">
                  Click and hold on your marble (the colored circle). A dotted line will appear showing your aim direction.
                </p>
              </div>
              <div className="p-3 rounded-lg bg-muted/50">
                <p className="text-sm font-medium text-foreground mb-1">2. Set Power</p>
                <p className="text-xs text-muted-foreground">
                  Drag further from your marble to increase launch power. The longer the line, the stronger the shot.
                </p>
              </div>
              <div className="p-3 rounded-lg bg-muted/50">
                <p className="text-sm font-medium text-foreground mb-1">3. Launch</p>
                <p className="text-xs text-muted-foreground">
                  Release the mouse to launch your marble in the aimed direction with the set power.
                </p>
              </div>
            </div>
          </div>

          {/* Arena Features */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <Shield className="h-5 w-5 text-primary" />
              <h3 className="text-lg font-semibold text-foreground">Arena Features</h3>
            </div>
            <div className="space-y-2">
              <div className="flex items-start gap-3 p-3 rounded-lg bg-muted/50">
                <div className="w-8 h-8 rounded-lg bg-arena-border flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-foreground">Arena Walls</p>
                  <p className="text-xs text-muted-foreground">Bouncy boundaries that keep marbles in play</p>
                </div>
              </div>
              <div className="flex items-start gap-3 p-3 rounded-lg bg-muted/50">
                <div className="w-8 h-8 rounded-lg bg-obstacle flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-foreground">Obstacles</p>
                  <p className="text-xs text-muted-foreground">Strategic barriers to bounce off and create trick shots</p>
                </div>
              </div>
            </div>
          </div>

          {/* Scoring */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <Zap className="h-5 w-5 text-primary" />
              <h3 className="text-lg font-semibold text-foreground">Scoring</h3>
            </div>
            <div className="p-4 rounded-lg bg-gradient-to-br from-primary/10 to-secondary/10">
              <p className="text-sm text-foreground mb-2 font-medium">Hit = 1 Point</p>
              <p className="text-xs text-muted-foreground">
                Successfully hit your opponent's marble to score 1 point. After each turn, players alternate regardless of hit success.
              </p>
            </div>
          </div>

          {/* Tips */}
          <div className="space-y-3">
            <h3 className="text-lg font-semibold text-foreground">Pro Tips</h3>
            <div className="space-y-2 text-xs text-muted-foreground">
              <div className="flex items-start gap-2 p-2">
                <span className="text-primary">•</span>
                <p>Use obstacles to your advantage - bank shots can surprise opponents!</p>
              </div>
              <div className="flex items-start gap-2 p-2">
                <span className="text-primary">•</span>
                <p>Don't always use maximum power - controlled shots are more accurate</p>
              </div>
              <div className="flex items-start gap-2 p-2">
                <span className="text-primary">•</span>
                <p>Watch marble momentum - physics affects every bounce and collision</p>
              </div>
              <div className="flex items-start gap-2 p-2">
                <span className="text-primary">•</span>
                <p>Plan your position after each shot for better next-turn angles</p>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-6 pt-4 border-t border-border">
          <Button
            onClick={onClose}
            className="w-full btn-game btn-primary"
          >
            Got it, Let's Play!
          </Button>
        </div>
      </motion.div>
    </motion.div>
  );
};

export default GameRules;