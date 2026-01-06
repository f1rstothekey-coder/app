import React from 'react';
import { motion } from 'framer-motion';
import { Card } from './ui/card';
import { Button } from './ui/button';
import { Play, RotateCcw, Pause } from 'lucide-react';
import { toast } from 'sonner';

const GameControls = ({ gameState, onStart, onReset, currentPlayer, setScores }) => {
  return (
    <Card className="p-6 space-y-6 rounded-2xl shadow-lg">
      <div className="pb-4 border-b border-border">
        <h2 className="text-lg font-semibold text-foreground">Game Controls</h2>
      </div>

      <div className="space-y-3">
        {gameState === 'menu' ? (
          <Button
            onClick={onStart}
            className="w-full btn-game btn-primary h-12"
          >
            <Play className="mr-2 h-5 w-5" />
            Start Game
          </Button>
        ) : (
          <>
            <Button
              onClick={onReset}
              variant="outline"
              className="w-full rounded-xl h-12"
            >
              <RotateCcw className="mr-2 h-4 w-4" />
              Reset Game
            </Button>
            
            {/* Test scoring buttons - for debugging */}
            <div className="grid grid-cols-2 gap-2 pt-2">
              <Button
                onClick={() => {
                  setScores(prev => ({
                    ...prev,
                    player1: prev.player1 + 1
                  }));
                  toast.success(`Test: Player 1 scored!`);
                }}
                variant="secondary"
                size="sm"
                className="text-xs"
              >
                +1 P1 (Test)
              </Button>
              <Button
                onClick={() => {
                  setScores(prev => ({
                    ...prev,
                    player2: prev.player2 + 1
                  }));
                  toast.success(`Test: Player 2 scored!`);
                }}
                variant="secondary"
                size="sm"
                className="text-xs"
              >
                +1 P2 (Test)
              </Button>
            </div>
          </>
        )}
      </div>

      {/* Current Player Indicator */}
      {gameState === 'playing' && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-4 rounded-xl bg-gradient-to-br from-primary/10 to-secondary/10 border border-border"
        >
          <p className="text-sm text-muted-foreground mb-2">Current Turn</p>
          <div className="flex items-center gap-3">
            <motion.div
              animate={{ scale: [1, 1.1, 1] }}
              transition={{ repeat: Infinity, duration: 2 }}
              className={`w-8 h-8 rounded-full ${
                currentPlayer === 1 ? 'bg-primary' : 'bg-secondary'
              } shadow-md`}
            />
            <span className="text-base font-medium text-foreground">
              Player {currentPlayer}
            </span>
          </div>
        </motion.div>
      )}

      {/* Instructions */}
      <div className="space-y-3 pt-4 border-t border-border">
        <h3 className="text-sm font-medium text-foreground">How to Play</h3>
        <div className="space-y-2 text-xs text-muted-foreground">
          <div className="flex items-start gap-2">
            <div className="w-5 h-5 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0 mt-0.5">
              <span className="text-[10px] font-medium text-primary">1</span>
            </div>
            <p>Click and drag your marble to aim</p>
          </div>
          <div className="flex items-start gap-2">
            <div className="w-5 h-5 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0 mt-0.5">
              <span className="text-[10px] font-medium text-primary">2</span>
            </div>
            <p>Release to launch at your opponent</p>
          </div>
          <div className="flex items-start gap-2">
            <div className="w-5 h-5 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0 mt-0.5">
              <span className="text-[10px] font-medium text-primary">3</span>
            </div>
            <p>Score points by hitting opponent's marble</p>
          </div>
          <div className="flex items-start gap-2">
            <div className="w-5 h-5 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0 mt-0.5">
              <span className="text-[10px] font-medium text-primary">4</span>
            </div>
            <p>Navigate around obstacles strategically</p>
          </div>
        </div>
      </div>

      {/* Tips */}
      <div className="p-4 rounded-xl bg-accent/30">
        <p className="text-xs text-accent-foreground">
          <span className="font-medium">Tip:</span> Use obstacles to bounce and create trick shots!
        </p>
      </div>
    </Card>
  );
};

export default GameControls;