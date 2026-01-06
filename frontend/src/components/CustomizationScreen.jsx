import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Card } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { X, Check, Lock, Palette, Sparkles } from 'lucide-react';
import { getUserData, saveUserData } from '../utils/gameProgress';

const CustomizationScreen = ({ onClose, onApply }) => {
  const [userData, setUserData] = useState(getUserData());
  const [selectedPlayer, setSelectedPlayer] = useState(1);
  const [customization, setCustomization] = useState({
    ...userData.currentCustomization
  });

  // Predefined color options
  const allColors = [
    { value: 'hsl(150 40% 60%)', name: 'Green', locked: false },
    { value: 'hsl(200 45% 65%)', name: 'Blue', locked: false },
    { value: 'hsl(45 90% 55%)', name: 'Gold', locked: !userData.unlockedCustomizations.colors.includes('hsl(45 90% 55%)') },
    { value: 'hsl(0 70% 60%)', name: 'Red', locked: !userData.unlockedCustomizations.colors.includes('hsl(0 70% 60%)') },
    { value: 'hsl(280 70% 60%)', name: 'Purple', locked: !userData.unlockedCustomizations.colors.includes('hsl(280 70% 60%)') },
    { value: 'hsl(180 80% 60%)', name: 'Cyan', locked: !userData.unlockedCustomizations.colors.includes('hsl(180 80% 60%)') },
    { value: 'hsl(30 90% 50%)', name: 'Orange', locked: !userData.unlockedCustomizations.colors.includes('hsl(30 90% 50%)') },
  ];

  const trailOptions = [
    { value: 'none', name: 'None', locked: false, description: 'No trail effect' },
    { value: 'glow', name: 'Glow', locked: !userData.unlockedCustomizations.trails.includes('glow'), description: 'Glowing aura' },
    { value: 'fire', name: 'Fire', locked: !userData.unlockedCustomizations.trails.includes('fire'), description: 'Flame trail' },
    { value: 'rainbow', name: 'Rainbow', locked: !userData.unlockedCustomizations.trails.includes('rainbow'), description: 'Rainbow sparkles' },
  ];

  const currentColor = selectedPlayer === 1 ? customization.player1Color : customization.player2Color;
  const currentTrail = selectedPlayer === 1 ? customization.player1Trail : customization.player2Trail;

  const handleColorSelect = (color) => {
    if (selectedPlayer === 1) {
      setCustomization({ ...customization, player1Color: color });
    } else {
      setCustomization({ ...customization, player2Color: color });
    }
  };

  const handleTrailSelect = (trail) => {
    if (selectedPlayer === 1) {
      setCustomization({ ...customization, player1Trail: trail });
    } else {
      setCustomization({ ...customization, player2Trail: trail });
    }
  };

  const handleApply = () => {
    userData.currentCustomization = customization;
    saveUserData(userData);
    onApply(customization);
    onClose();
  };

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
        className="card-game max-w-3xl w-full max-h-[90vh] overflow-y-auto"
      >
        {/* Header */}
        <div className="flex items-center justify-between mb-6 pb-4 border-b border-border">
          <div>
            <h2 className="text-3xl font-bold text-foreground">Customize Marbles</h2>
            <p className="text-sm text-muted-foreground">Personalize your game experience</p>
          </div>
          <Button variant="ghost" size="icon" onClick={onClose} className="rounded-xl">
            <X className="h-5 w-5" />
          </Button>
        </div>

        {/* Player Selector */}
        <div className="flex gap-3 mb-6">
          <Button
            variant={selectedPlayer === 1 ? "default" : "outline"}
            onClick={() => setSelectedPlayer(1)}
            className="flex-1 h-16 rounded-xl"
          >
            <div className="flex items-center gap-3">
              <div 
                className="w-8 h-8 rounded-full border-2 border-current"
                style={{ backgroundColor: customization.player1Color }}
              />
              <span>Player 1</span>
            </div>
          </Button>
          <Button
            variant={selectedPlayer === 2 ? "default" : "outline"}
            onClick={() => setSelectedPlayer(2)}
            className="flex-1 h-16 rounded-xl"
          >
            <div className="flex items-center gap-3">
              <div 
                className="w-8 h-8 rounded-full border-2 border-current"
                style={{ backgroundColor: customization.player2Color }}
              />
              <span>Player 2</span>
            </div>
          </Button>
        </div>

        {/* Preview */}
        <Card className="p-8 mb-6 bg-gradient-to-br from-muted/50 to-accent/20 flex items-center justify-center">
          <div className="relative">
            <motion.div
              animate={{ scale: [1, 1.1, 1] }}
              transition={{ duration: 2, repeat: Infinity }}
              className="w-24 h-24 rounded-full shadow-2xl"
              style={{ 
                backgroundColor: currentColor,
                border: '4px solid hsl(var(--border))'
              }}
            />
            {currentTrail !== 'none' && (
              <Badge className="absolute -bottom-2 left-1/2 -translate-x-1/2">
                {currentTrail}
              </Badge>
            )}
          </div>
        </Card>

        {/* Color Selection */}
        <div className="mb-6">
          <div className="flex items-center gap-2 mb-4">
            <Palette className="h-5 w-5 text-primary" />
            <h3 className="font-semibold text-foreground">Marble Color</h3>
          </div>
          <div className="grid grid-cols-4 sm:grid-cols-7 gap-3">
            {allColors.map((color) => (
              <button
                key={color.value}
                onClick={() => !color.locked && handleColorSelect(color.value)}
                disabled={color.locked}
                className={`relative aspect-square rounded-xl transition-all hover:scale-110 ${
                  currentColor === color.value ? 'ring-4 ring-primary' : ''
                } ${color.locked ? 'opacity-40 cursor-not-allowed' : 'cursor-pointer'}`}
                style={{ backgroundColor: color.value }}
              >
                {currentColor === color.value && (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <Check className="h-6 w-6 text-white drop-shadow-lg" />
                  </div>
                )}
                {color.locked && (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <Lock className="h-5 w-5 text-white drop-shadow-lg" />
                  </div>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Trail Selection */}
        <div className="mb-6">
          <div className="flex items-center gap-2 mb-4">
            <Sparkles className="h-5 w-5 text-primary" />
            <h3 className="font-semibold text-foreground">Trail Effect</h3>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {trailOptions.map((trail) => (
              <Card
                key={trail.value}
                onClick={() => !trail.locked && handleTrailSelect(trail.value)}
                className={`p-4 cursor-pointer transition-all hover:scale-105 ${
                  currentTrail === trail.value ? 'ring-2 ring-primary bg-primary/5' : ''
                } ${trail.locked ? 'opacity-50 cursor-not-allowed' : ''}`}
              >
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-medium text-foreground">{trail.name}</h4>
                  {trail.locked ? (
                    <Lock className="h-4 w-4 text-muted-foreground" />
                  ) : currentTrail === trail.value ? (
                    <Check className="h-5 w-5 text-primary" />
                  ) : null}
                </div>
                <p className="text-xs text-muted-foreground">{trail.description}</p>
              </Card>
            ))}
          </div>
        </div>

        {/* Info Banner */}
        <Card className="p-4 bg-accent/30 mb-6">
          <p className="text-sm text-accent-foreground text-center">
            🏆 Unlock more colors and trails by completing achievements!
          </p>
        </Card>

        {/* Apply Button */}
        <div className="flex gap-3">
          <Button
            variant="outline"
            onClick={onClose}
            className="flex-1 rounded-xl"
          >
            Cancel
          </Button>
          <Button
            className="flex-1 btn-game btn-primary rounded-xl"
            onClick={handleApply}
          >
            Apply Changes
          </Button>
        </div>
      </motion.div>
    </motion.div>
  );
};

export default CustomizationScreen;
