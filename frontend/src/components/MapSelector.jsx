import React from 'react';
import { motion } from 'framer-motion';
import { Card } from './ui/card';
import { Button } from './ui/button';
import { Check, ChevronRight, Lock, Trophy, ArrowLeft } from 'lucide-react';
import { getMapList } from '../data/mapConfigs';
import { getUserData, isMapUnlocked, MAP_UNLOCK_REQUIREMENTS } from '../utils/gameProgress';
import MapPreview from './MapPreview';

const MapSelector = ({ selectedMap, onSelectMap, onConfirm, pointCap, onPointCapChange, onBack }) => {
  const allMaps = getMapList();
  const userData = getUserData();
  const userWins = userData.stats.gamesWon;
  
  // Sort maps: unlocked first, then by unlock requirement
  const maps = [...allMaps].sort((a, b) => {
    const aUnlocked = isMapUnlocked(a.id, userWins);
    const bUnlocked = isMapUnlocked(b.id, userWins);
    
    // Unlocked maps first
    if (aUnlocked && !bUnlocked) return -1;
    if (!aUnlocked && bUnlocked) return 1;
    
    // Within same unlock status, sort by requirement
    const aReq = MAP_UNLOCK_REQUIREMENTS[a.id]?.wins || 0;
    const bReq = MAP_UNLOCK_REQUIREMENTS[b.id]?.wins || 0;
    return aReq - bReq;
  });

  const pointCapOptions = [
    { value: 3, label: 'Quick (3 pts)', duration: '~2 min' },
    { value: 5, label: 'Short (5 pts)', duration: '~3 min' },
    { value: 10, label: 'Standard (10 pts)', duration: '~5 min' },
    { value: 15, label: 'Long (15 pts)', duration: '~8 min' },
    { value: 20, label: 'Marathon (20 pts)', duration: '~10 min' }
  ];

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
      {/* Header with Back Button */}
      <div className="flex items-center gap-4">
        {onBack && (
          <Button variant="ghost" size="icon" onClick={onBack} className="shrink-0">
            <ArrowLeft className="h-5 w-5" />
          </Button>
        )}
        <div className="flex-1 text-center space-y-2">
          <h2 className="text-3xl font-bold text-foreground">Choose Your Arena</h2>
          <p className="text-muted-foreground">Select a map and game length!</p>
          <p className="text-sm text-muted-foreground">
            You have {userWins} {userWins === 1 ? 'win' : 'wins'} • {userData.unlockedMaps.length}/{maps.length} maps unlocked
          </p>
        </div>
        {/* Spacer to balance the back button */}
        {onBack && <div className="w-10 shrink-0" />}
      </div>

      {/* Point Cap Selection */}
      <Card className="p-4">
        <h3 className="font-semibold text-foreground mb-3 flex items-center gap-2">
          <Trophy className="h-5 w-5 text-primary" />
          Points to Win
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
          {pointCapOptions.map((option) => (
            <button
              key={option.value}
              onClick={() => onPointCapChange(option.value)}
              className={`p-3 rounded-xl border-2 transition-all text-center ${
                pointCap === option.value
                  ? 'border-primary bg-primary/10 scale-105'
                  : 'border-border hover:border-primary/50 hover:bg-muted/50'
              }`}
            >
              <p className="font-semibold text-foreground text-sm">{option.label}</p>
              <p className="text-xs text-muted-foreground">{option.duration}</p>
            </button>
          ))}
        </div>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {maps.map((map, index) => {
          const unlocked = isMapUnlocked(map.id, userWins);
          const requirement = MAP_UNLOCK_REQUIREMENTS[map.id];
          
          return (
            <motion.div
              key={map.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <Card
                className={`p-4 transition-all ${
                  unlocked 
                    ? `cursor-pointer hover:scale-105 ${
                        selectedMap === map.id
                          ? 'ring-2 ring-primary bg-primary/5'
                          : 'hover:bg-muted/50'
                      }`
                    : 'opacity-60 cursor-not-allowed'
                }`}
                onClick={() => unlocked && onSelectMap(map.id)}
              >
                <div className="space-y-3">
                  {/* Map Preview Diagram */}
                  <div className="relative w-full aspect-square rounded-xl overflow-hidden flex items-center justify-center">
                    <MapPreview mapId={map.id} size={140} />
                    {!unlocked && (
                      <div className="absolute inset-0 bg-background/80 backdrop-blur-sm flex items-center justify-center">
                        <Lock className="h-8 w-8 text-muted-foreground" />
                      </div>
                    )}
                    {selectedMap === map.id && unlocked && (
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
                    
                    {!unlocked && requirement && (
                      <div className="pt-2 border-t border-border">
                        <p className="text-xs text-muted-foreground">
                          🔒 Win {requirement.wins} games to unlock
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </Card>
            </motion.div>
          );
        })}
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
          disabled={!selectedMap || !isMapUnlocked(selectedMap, userWins)}
        >
          Start Game
          <ChevronRight className="ml-2 h-5 w-5" />
        </Button>
      </motion.div>
    </div>
  );
};

export default MapSelector;
