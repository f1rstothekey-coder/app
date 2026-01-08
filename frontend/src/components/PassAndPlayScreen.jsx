import React from 'react';
import { motion } from 'framer-motion';
import { Button } from './ui/button';
import { ArrowRight, Users } from 'lucide-react';

const PassAndPlayScreen = ({ currentPlayer, onReady, marbleCustomization }) => {
  const playerColor = currentPlayer === 1 
    ? (marbleCustomization?.player1Color || 'hsl(150, 40%, 60%)') 
    : (marbleCustomization?.player2Color || 'hsl(200, 45%, 65%)');

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-background/95 backdrop-blur-md flex items-center justify-center z-50 p-4"
    >
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.8, opacity: 0 }}
        transition={{ type: "spring", duration: 0.5 }}
        className="max-w-sm w-full text-center space-y-8"
      >
        {/* Pass Device Icon */}
        <motion.div
          initial={{ y: -20 }}
          animate={{ y: 0 }}
          transition={{ delay: 0.2 }}
          className="flex justify-center"
        >
          <div className="w-24 h-24 rounded-full bg-muted/50 flex items-center justify-center">
            <Users className="w-12 h-12 text-muted-foreground" />
          </div>
        </motion.div>

        {/* Title */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="space-y-2"
        >
          <h2 className="text-2xl font-bold text-foreground">Pass the Device</h2>
          <p className="text-muted-foreground">Hand the device to the next player</p>
        </motion.div>

        {/* Player Indicator */}
        <motion.div
          initial={{ scale: 0.5, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.4, type: "spring" }}
          className="flex flex-col items-center gap-4"
        >
          <div 
            className="w-20 h-20 rounded-full shadow-lg flex items-center justify-center text-white font-bold text-2xl"
            style={{ backgroundColor: playerColor }}
          >
            P{currentPlayer}
          </div>
          <div className="text-xl font-semibold text-foreground">
            Player {currentPlayer}&apos;s Turn
          </div>
        </motion.div>

        {/* Ready Button */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.5 }}
        >
          <Button
            onClick={onReady}
            className="w-full h-14 text-lg rounded-xl"
            style={{ 
              backgroundColor: playerColor,
              color: 'white'
            }}
          >
            I&apos;m Ready
            <ArrowRight className="ml-2 h-5 w-5" />
          </Button>
        </motion.div>

        {/* Hint */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.7 }}
          className="text-sm text-muted-foreground"
        >
          Tap the button when you have the device
        </motion.p>
      </motion.div>
    </motion.div>
  );
};

export default PassAndPlayScreen;
