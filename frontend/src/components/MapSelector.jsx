import React from 'react';
import { motion } from 'framer-motion';
import { Card } from './ui/card';
import { Button } from './ui/button';
import { Check, ChevronRight } from 'lucide-react';
import { getMapList } from '../data/mapConfigs';

const MapSelector = ({ selectedMap, onSelectMap, onConfirm }) => {
  const maps = getMapList();

  const getDifficultyColor = (difficulty) => {
    switch (difficulty) {
      case 'Easy':
        return 'text-success bg-success/10';
      case 'Medium':
        return 'text-primary bg-primary/10';
      case 'Hard':
        return 'text-destructive bg-destructive/10';
      default:
        return 'text-muted-foreground bg-muted';
    }
  };

  return (
    <div className="w-full max-w-4xl mx-auto space-y-6">
      <div className="text-center space-y-2">
        <h2 className="text-3xl font-bold text-foreground">Choose Your Arena</h2>
        <p className="text-muted-foreground">Select a map and start battling!</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {maps.map((map, index) => (
          <motion.div
            key={map.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
          >
            <Card
              className={`p-4 cursor-pointer transition-all hover:scale-105 ${
                selectedMap === map.id
                  ? 'ring-2 ring-primary bg-primary/5'
                  : 'hover:bg-muted/50'
              }`}
              onClick={() => onSelectMap(map.id)}
            >
              <div className="space-y-3">
                {/* Map Preview Circle */}
                <div className="relative w-full aspect-square rounded-xl overflow-hidden bg-gradient-to-br from-muted to-accent/30 flex items-center justify-center">
                  <div
                    className="w-16 h-16 rounded-full opacity-60"
                    style={{ backgroundColor: map.color }}
                  />
                  {selectedMap === map.id && (
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      className="absolute top-2 right-2 w-8 h-8 rounded-full bg-primary flex items-center justify-center"
                    >
                      <Check className="h-5 w-5 text-primary-foreground" />
                    </motion.div>
                  )}
                </div>

                {/* Map Info */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <h3 className="font-semibold text-foreground">{map.name}</h3>
                    <span
                      className={`text-xs px-2 py-1 rounded-full ${getDifficultyColor(
                        map.difficulty
                      )}`}
                    >
                      {map.difficulty}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground">{map.description}</p>
                </div>
              </div>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Confirm Button */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="flex justify-center pt-4"
      >
        <Button
          className="btn-game btn-primary text-lg h-14 px-8"
          onClick={onConfirm}
          disabled={!selectedMap}
        >
          Start Game
          <ChevronRight className="ml-2 h-5 w-5" />
        </Button>
      </motion.div>
    </div>
  );
};

export default MapSelector;
