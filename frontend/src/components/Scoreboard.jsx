import React from 'react';
import { motion } from 'framer-motion';
import { Card } from './ui/card';
import { Trophy } from 'lucide-react';

const Scoreboard = ({ scores, currentPlayer, gameState, pointCap = 10 }) => {
  const isPlayer1Turn = currentPlayer === 1;
  const isPlayer2Turn = currentPlayer === 2;

  return (
    <Card className="p-6 space-y-6 rounded-2xl shadow-lg">
      <div className="flex items-center gap-2 pb-4 border-b border-border">
        <Trophy className="h-5 w-5 text-primary" />
        <h2 className="text-lg font-semibold text-foreground">Scoreboard</h2>
      </div>

      <div className="space-y-4">
        {/* Player 1 Score */}
        <motion.div
          animate={{
            scale: isPlayer1Turn && gameState === 'playing' ? 1.05 : 1,
          }}
          className={`p-4 rounded-xl transition-all ${
            isPlayer1Turn && gameState === 'playing'
              ? 'bg-primary/10 ring-2 ring-primary/30'
              : 'bg-muted/50'
          }`}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center shadow-md">
                <span className="text-primary-foreground font-bold">P1</span>
              </div>
              <div>
                <p className="text-sm font-medium text-foreground">Player 1</p>
                {isPlayer1Turn && gameState === 'playing' && (
                  <p className="text-xs text-primary font-medium">Your turn</p>
                )}
              </div>
            </div>
            <motion.div
              key={scores.player1}
              initial={{ scale: 1.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="text-3xl font-bold text-foreground"
            >
              {scores.player1}
            </motion.div>
          </div>
        </motion.div>

        {/* VS Divider */}
        <div className="flex items-center justify-center py-2">
          <div className="px-4 py-1 rounded-full bg-accent/50 text-accent-foreground text-xs font-medium">
            VS
          </div>
        </div>

        {/* Player 2 Score */}
        <motion.div
          animate={{
            scale: isPlayer2Turn && gameState === 'playing' ? 1.05 : 1,
          }}
          className={`p-4 rounded-xl transition-all ${
            isPlayer2Turn && gameState === 'playing'
              ? 'bg-secondary/10 ring-2 ring-secondary/30'
              : 'bg-muted/50'
          }`}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center shadow-md">
                <span className="text-secondary-foreground font-bold">P2</span>
              </div>
              <div>
                <p className="text-sm font-medium text-foreground">Player 2</p>
                {isPlayer2Turn && gameState === 'playing' && (
                  <p className="text-xs text-secondary font-medium">Your turn</p>
                )}
              </div>
            </div>
            <motion.div
              key={scores.player2}
              initial={{ scale: 1.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="text-3xl font-bold text-foreground"
            >
              {scores.player2}
            </motion.div>
          </div>
        </motion.div>
      </div>

      {/* Game Status */}
      <div className="pt-4 border-t border-border">
        <div className="text-center space-y-2">
          <p className="text-xs text-muted-foreground">
            {gameState === 'playing' ? 'Game in Progress' : 'Waiting to Start'}
          </p>
          {gameState === 'playing' && (
            <>
              <p className="text-xs text-muted-foreground">
                First to {pointCap} points wins!
              </p>
              <div className="flex items-center justify-center gap-2 text-xs text-muted-foreground">
                <div className="flex items-center gap-1">
                  <div className="w-2 h-2 rounded-full bg-primary"></div>
                  <span>P1: {scores.player1}/{pointCap}</span>
                </div>
                <span>•</span>
                <div className="flex items-center gap-1">
                  <div className="w-2 h-2 rounded-full bg-secondary"></div>
                  <span>P2: {scores.player2}/{pointCap}</span>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </Card>
  );
};

export default Scoreboard;