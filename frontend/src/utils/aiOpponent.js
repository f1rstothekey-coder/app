/**
 * AI Opponent System
 * Provides computer-controlled opponent with different difficulty levels
 */

// AI Difficulty Levels
export const AI_LEVELS = {
  EASY: {
    id: 'easy',
    name: 'Easy',
    description: 'Relaxed gameplay',
    accuracy: 0.3,      // 30% accuracy towards target
    powerVariance: 0.5, // 50% power variance
    reactionDelay: 1500, // 1.5s delay before shooting
    color: 'hsl(120, 60%, 50%)', // Green
    icon: '🌱'
  },
  MEDIUM: {
    id: 'medium',
    name: 'Medium',
    description: 'Balanced challenge',
    accuracy: 0.6,      // 60% accuracy
    powerVariance: 0.3, // 30% power variance
    reactionDelay: 1000, // 1s delay
    color: 'hsl(45, 80%, 50%)', // Yellow/Orange
    icon: '⚡'
  },
  HARD: {
    id: 'hard',
    name: 'Hard',
    description: 'Serious competition',
    accuracy: 0.85,     // 85% accuracy
    powerVariance: 0.15, // 15% power variance
    reactionDelay: 800,  // 0.8s delay
    color: 'hsl(0, 70%, 50%)', // Red
    icon: '🔥'
  },
  EXPERT: {
    id: 'expert',
    name: 'Expert',
    description: 'Near perfect play',
    accuracy: 0.95,     // 95% accuracy
    powerVariance: 0.08, // 8% power variance
    reactionDelay: 600,  // 0.6s delay
    color: 'hsl(280, 70%, 50%)', // Purple
    icon: '💀'
  }
};

/**
 * Calculate AI shot based on difficulty level
 * @param {Object} aiMarblePos - AI's marble position {x, y}
 * @param {Object} playerMarblePos - Player's marble position {x, y}
 * @param {Object} canvasSize - Canvas dimensions {width, height}
 * @param {string} difficulty - Difficulty level (easy, medium, hard, expert)
 * @param {Array} obstacles - Array of obstacle positions (optional)
 * @returns {Object} Shot data {velocity: {x, y}, power}
 */
export const calculateAIShot = (aiMarblePos, playerMarblePos, canvasSize, difficulty = 'medium', obstacles = []) => {
  const level = AI_LEVELS[difficulty.toUpperCase()] || AI_LEVELS.MEDIUM;
  
  // Calculate direction to player's marble
  const dx = playerMarblePos.x - aiMarblePos.x;
  const dy = playerMarblePos.y - aiMarblePos.y;
  const distance = Math.sqrt(dx * dx + dy * dy);
  
  // Normalize direction
  const dirX = dx / distance;
  const dirY = dy / distance;
  
  // Add inaccuracy based on difficulty
  const inaccuracy = 1 - level.accuracy;
  const angleOffset = (Math.random() - 0.5) * Math.PI * inaccuracy; // Random angle offset
  
  // Apply rotation to direction
  const cos = Math.cos(angleOffset);
  const sin = Math.sin(angleOffset);
  const finalDirX = dirX * cos - dirY * sin;
  const finalDirY = dirX * sin + dirY * cos;
  
  // Calculate power based on distance
  const basePower = Math.min(distance / 3, 15); // Cap at 15
  const powerVariation = 1 + (Math.random() - 0.5) * level.powerVariance * 2;
  const power = basePower * powerVariation;
  
  // Calculate final velocity
  const velocity = {
    x: finalDirX * power,
    y: finalDirY * power
  };
  
  return {
    velocity,
    power,
    targetPos: playerMarblePos,
    accuracy: level.accuracy
  };
};

/**
 * Decide if AI should attempt a strategic shot
 * Higher difficulties are more likely to use strategy
 */
export const shouldUseStrategy = (difficulty) => {
  const level = AI_LEVELS[difficulty.toUpperCase()] || AI_LEVELS.MEDIUM;
  return Math.random() < level.accuracy;
};

/**
 * Calculate a bank shot (bouncing off wall)
 * Used by harder AI difficulties
 */
export const calculateBankShot = (aiMarblePos, playerMarblePos, canvasSize, difficulty) => {
  const level = AI_LEVELS[difficulty.toUpperCase()] || AI_LEVELS.MEDIUM;
  
  // Only attempt bank shots on higher difficulties
  if (level.accuracy < 0.7 || Math.random() > 0.3) {
    return null; // Don't attempt bank shot
  }
  
  // Calculate potential bank points on walls
  const walls = [
    { x: 0, y: playerMarblePos.y }, // Left wall
    { x: canvasSize.width, y: playerMarblePos.y }, // Right wall
    { x: playerMarblePos.x, y: 0 }, // Top wall
    { x: playerMarblePos.x, y: canvasSize.height } // Bottom wall
  ];
  
  // Find best bank point (simplified)
  let bestBank = null;
  let shortestPath = Infinity;
  
  for (const wall of walls) {
    const distToWall = Math.sqrt(
      Math.pow(wall.x - aiMarblePos.x, 2) + 
      Math.pow(wall.y - aiMarblePos.y, 2)
    );
    const distFromWall = Math.sqrt(
      Math.pow(playerMarblePos.x - wall.x, 2) + 
      Math.pow(playerMarblePos.y - wall.y, 2)
    );
    const totalDist = distToWall + distFromWall;
    
    if (totalDist < shortestPath) {
      shortestPath = totalDist;
      bestBank = wall;
    }
  }
  
  if (bestBank) {
    // Calculate direction to bank point
    const dx = bestBank.x - aiMarblePos.x;
    const dy = bestBank.y - aiMarblePos.y;
    const distance = Math.sqrt(dx * dx + dy * dy);
    
    return {
      velocity: {
        x: (dx / distance) * 12,
        y: (dy / distance) * 12
      },
      power: 12,
      isBankShot: true
    };
  }
  
  return null;
};

/**
 * Get AI thinking message based on difficulty
 */
export const getAIThinkingMessage = (difficulty) => {
  const messages = {
    easy: [
      "Hmm, let me think...",
      "Where should I aim?",
      "This looks good!",
      "Here goes nothing!"
    ],
    medium: [
      "Calculating trajectory...",
      "Analyzing the field...",
      "I see an opening!",
      "Strategic move incoming!"
    ],
    hard: [
      "Processing optimal path...",
      "Target acquired.",
      "Precision shot loading...",
      "You won't see this coming!"
    ],
    expert: [
      "Analyzing all possibilities...",
      "Perfect angle calculated.",
      "Checkmate incoming.",
      "Resistance is futile."
    ]
  };
  
  const levelMessages = messages[difficulty.toLowerCase()] || messages.medium;
  return levelMessages[Math.floor(Math.random() * levelMessages.length)];
};

/**
 * Get AI taunt message after scoring
 */
export const getAITauntMessage = (difficulty, aiScore, playerScore) => {
  if (aiScore > playerScore) {
    const winning = {
      easy: ["Lucky shot!", "Oops, I scored!", "Was that good?"],
      medium: ["Nice one!", "I'm getting better!", "Take that!"],
      hard: ["As expected.", "Too easy.", "You're falling behind."],
      expert: ["Predictable.", "Calculated.", "Your defeat approaches."]
    };
    const msgs = winning[difficulty.toLowerCase()] || winning.medium;
    return msgs[Math.floor(Math.random() * msgs.length)];
  } else {
    const losing = {
      easy: ["Good job!", "You're good at this!", "Teach me!"],
      medium: ["Not bad!", "I'll get you next time!", "Lucky!"],
      hard: ["Interesting...", "Recalculating...", "A minor setback."],
      expert: ["Anomaly detected.", "Adjusting parameters...", "This changes nothing."]
    };
    const msgs = losing[difficulty.toLowerCase()] || losing.medium;
    return msgs[Math.floor(Math.random() * msgs.length)];
  }
};

export default {
  AI_LEVELS,
  calculateAIShot,
  shouldUseStrategy,
  calculateBankShot,
  getAIThinkingMessage,
  getAITauntMessage
};
