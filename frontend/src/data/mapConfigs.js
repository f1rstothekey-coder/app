// Map configurations for Arena Marbles
// Each map defines obstacles and their properties

export const MAPS = {
  classic: {
    id: 'classic',
    name: 'Classic Arena',
    description: 'Balanced obstacles for tactical gameplay',
    difficulty: 'Medium',
    color: 'hsl(150 40% 60%)',
    obstacles: (width, height) => [
      {
        type: 'rectangle',
        x: width / 2,
        y: height / 2,
        width: 80,
        height: 80,
        options: { chamfer: { radius: 10 } }
      },
      {
        type: 'circle',
        x: width * 0.3,
        y: height * 0.3,
        radius: 30
      },
      {
        type: 'circle',
        x: width * 0.7,
        y: height * 0.3,
        radius: 30
      },
      {
        type: 'rectangle',
        x: width * 0.3,
        y: height * 0.7,
        width: 60,
        height: 40,
        options: { angle: Math.PI / 6, chamfer: { radius: 8 } }
      },
      {
        type: 'rectangle',
        x: width * 0.7,
        y: height * 0.7,
        width: 60,
        height: 40,
        options: { angle: -Math.PI / 6, chamfer: { radius: 8 } }
      }
    ]
  },

  openField: {
    id: 'openField',
    name: 'Open Field',
    description: 'Minimal obstacles, pure skill',
    difficulty: 'Easy',
    color: 'hsl(120 50% 60%)',
    obstacles: (width, height) => [
      {
        type: 'circle',
        x: width * 0.5,
        y: height * 0.5,
        radius: 40
      },
      {
        type: 'circle',
        x: width * 0.3,
        y: height * 0.4,
        radius: 20
      },
      {
        type: 'circle',
        x: width * 0.7,
        y: height * 0.6,
        radius: 20
      }
    ]
  },

  symmetrical: {
    id: 'symmetrical',
    name: 'Perfect Balance',
    description: 'Mirrored obstacles for fair play',
    difficulty: 'Medium',
    color: 'hsl(200 60% 60%)',
    obstacles: (width, height) => [
      {
        type: 'circle',
        x: width * 0.5,
        y: height * 0.5,
        radius: 35
      },
      {
        type: 'rectangle',
        x: width * 0.35,
        y: height * 0.25,
        width: 45,
        height: 45,
        options: { angle: Math.PI / 6, chamfer: { radius: 8 } }
      },
      {
        type: 'rectangle',
        x: width * 0.65,
        y: height * 0.25,
        width: 45,
        height: 45,
        options: { angle: -Math.PI / 6, chamfer: { radius: 8 } }
      },
      {
        type: 'rectangle',
        x: width * 0.35,
        y: height * 0.75,
        width: 45,
        height: 45,
        options: { angle: -Math.PI / 6, chamfer: { radius: 8 } }
      },
      {
        type: 'rectangle',
        x: width * 0.65,
        y: height * 0.75,
        width: 45,
        height: 45,
        options: { angle: Math.PI / 6, chamfer: { radius: 8 } }
      }
    ]
  },

  fortress: {
    id: 'fortress',
    name: 'The Fortress',
    description: 'Corner defensive positions',
    difficulty: 'Medium',
    color: 'hsl(30 60% 55%)',
    obstacles: (width, height) => [
      {
        type: 'rectangle',
        x: width * 0.25,
        y: height * 0.25,
        width: 70,
        height: 15,
        options: { chamfer: { radius: 5 } }
      },
      {
        type: 'rectangle',
        x: width * 0.25,
        y: height * 0.25,
        width: 15,
        height: 70,
        options: { chamfer: { radius: 5 } }
      },
      {
        type: 'rectangle',
        x: width * 0.75,
        y: height * 0.75,
        width: 70,
        height: 15,
        options: { chamfer: { radius: 5 } }
      },
      {
        type: 'rectangle',
        x: width * 0.75,
        y: height * 0.75,
        width: 15,
        height: 70,
        options: { chamfer: { radius: 5 } }
      },
      {
        type: 'circle',
        x: width * 0.5,
        y: height * 0.5,
        radius: 30
      }
    ]
  },

  maze: {
    id: 'maze',
    name: 'Maze Runner',
    description: 'Navigate through tight corridors',
    difficulty: 'Hard',
    color: 'hsl(280 60% 60%)',
    obstacles: (width, height) => [
      {
        type: 'rectangle',
        x: width * 0.35,
        y: height * 0.3,
        width: 15,
        height: height * 0.4, // 40% of canvas height
        options: { chamfer: { radius: 5 } }
      },
      {
        type: 'rectangle',
        x: width * 0.65,
        y: height * 0.7,
        width: 15,
        height: height * 0.4, // 40% of canvas height
        options: { chamfer: { radius: 5 } }
      },
      {
        type: 'rectangle',
        x: width * 0.5,
        y: height * 0.35,
        width: width * 0.25, // Relative width
        height: 15,
        options: { chamfer: { radius: 5 } }
      },
      {
        type: 'rectangle',
        x: width * 0.5,
        y: height * 0.65,
        width: width * 0.25, // Relative width
        height: 15,
        options: { chamfer: { radius: 5 } }
      },
      {
        type: 'rectangle',
        x: width * 0.5,
        y: height * 0.5,
        width: 50,
        height: 50,
        options: { chamfer: { radius: 8 } }
      }
    ]
  },

  chaos: {
    id: 'chaos',
    name: 'Chaos Arena',
    description: 'Unpredictable ricochets everywhere',
    difficulty: 'Hard',
    color: 'hsl(0 70% 60%)',
    obstacles: (width, height) => [
      {
        type: 'circle',
        x: width * 0.25,
        y: height * 0.25,
        radius: 25
      },
      {
        type: 'circle',
        x: width * 0.75,
        y: height * 0.25,
        radius: 25
      },
      {
        type: 'circle',
        x: width * 0.25,
        y: height * 0.75,
        radius: 25
      },
      {
        type: 'circle',
        x: width * 0.75,
        y: height * 0.75,
        radius: 25
      },
      {
        type: 'circle',
        x: width * 0.5,
        y: height * 0.35,
        radius: 20
      },
      {
        type: 'circle',
        x: width * 0.5,
        y: height * 0.65,
        radius: 20
      },
      {
        type: 'rectangle',
        x: width * 0.35,
        y: height * 0.5,
        width: 30,
        height: 30,
        options: { angle: Math.PI / 4, chamfer: { radius: 5 } }
      },
      {
        type: 'rectangle',
        x: width * 0.65,
        y: height * 0.5,
        width: 30,
        height: 30,
        options: { angle: -Math.PI / 4, chamfer: { radius: 5 } }
      },
      {
        type: 'circle',
        x: width * 0.5,
        y: height * 0.5,
        radius: 15
      }
    ]
  },

  crossroads: {
    id: 'crossroads',
    name: 'Crossroads',
    description: 'Cross-shaped pathways',
    difficulty: 'Medium',
    color: 'hsl(40 70% 55%)',
    obstacles: (width, height) => [
      {
        type: 'rectangle',
        x: width * 0.5,
        y: height * 0.25,
        width: 15,
        height: height * 0.25, // Relative height
        options: { chamfer: { radius: 5 } }
      },
      {
        type: 'rectangle',
        x: width * 0.5,
        y: height * 0.75,
        width: 15,
        height: height * 0.25, // Relative height
        options: { chamfer: { radius: 5 } }
      },
      {
        type: 'rectangle',
        x: width * 0.25,
        y: height * 0.5,
        width: width * 0.2, // Relative width
        height: 15,
        options: { chamfer: { radius: 5 } }
      },
      {
        type: 'rectangle',
        x: width * 0.75,
        y: height * 0.5,
        width: width * 0.2, // Relative width
        height: 15,
        options: { chamfer: { radius: 5 } }
      }
    ]
  },

  diagonal: {
    id: 'diagonal',
    name: 'Diagonal Strike',
    description: 'Angled barriers create tricky bounces',
    difficulty: 'Medium',
    color: 'hsl(180 60% 55%)',
    obstacles: (width, height) => [
      {
        type: 'rectangle',
        x: width * 0.35,
        y: height * 0.35,
        width: 120,
        height: 20,
        options: { angle: Math.PI / 4, chamfer: { radius: 5 } }
      },
      {
        type: 'rectangle',
        x: width * 0.65,
        y: height * 0.65,
        width: 120,
        height: 20,
        options: { angle: Math.PI / 4, chamfer: { radius: 5 } }
      },
      {
        type: 'circle',
        x: width * 0.5,
        y: height * 0.5,
        radius: 25
      }
    ]
  },

  pinball: {
    id: 'pinball',
    name: 'Pinball Zone',
    description: 'Bouncy circular bumpers',
    difficulty: 'Hard',
    color: 'hsl(310 70% 60%)',
    obstacles: (width, height) => [
      {
        type: 'circle',
        x: width * 0.3,
        y: height * 0.3,
        radius: 35
      },
      {
        type: 'circle',
        x: width * 0.7,
        y: height * 0.3,
        radius: 35
      },
      {
        type: 'circle',
        x: width * 0.5,
        y: height * 0.5,
        radius: 35
      },
      {
        type: 'circle',
        x: width * 0.3,
        y: height * 0.7,
        radius: 35
      },
      {
        type: 'circle',
        x: width * 0.7,
        y: height * 0.7,
        radius: 35
      }
    ]
  },

  hourglass: {
    id: 'hourglass',
    name: 'Hourglass',
    description: 'Narrow center passage',
    difficulty: 'Medium',
    color: 'hsl(45 80% 55%)',
    obstacles: (width, height) => [
      {
        type: 'rectangle',
        x: width * 0.35,
        y: height * 0.35,
        width: 60,
        height: 15,
        options: { angle: Math.PI / 3, chamfer: { radius: 5 } }
      },
      {
        type: 'rectangle',
        x: width * 0.65,
        y: height * 0.35,
        width: 60,
        height: 15,
        options: { angle: -Math.PI / 3, chamfer: { radius: 5 } }
      },
      {
        type: 'rectangle',
        x: width * 0.35,
        y: height * 0.65,
        width: 60,
        height: 15,
        options: { angle: -Math.PI / 3, chamfer: { radius: 5 } }
      },
      {
        type: 'rectangle',
        x: width * 0.65,
        y: height * 0.65,
        width: 60,
        height: 15,
        options: { angle: Math.PI / 3, chamfer: { radius: 5 } }
      }
    ]
  },

  zigzag: {
    id: 'zigzag',
    name: 'Zigzag Path',
    description: 'Navigate the winding path',
    difficulty: 'Hard',
    color: 'hsl(270 60% 60%)',
    obstacles: (width, height) => [
      {
        type: 'rectangle',
        x: width * 0.3,
        y: height * 0.25,
        width: 80,
        height: 15,
        options: { chamfer: { radius: 5 } }
      },
      {
        type: 'rectangle',
        x: width * 0.7,
        y: height * 0.45,
        width: 80,
        height: 15,
        options: { chamfer: { radius: 5 } }
      },
      {
        type: 'rectangle',
        x: width * 0.3,
        y: height * 0.65,
        width: 80,
        height: 15,
        options: { chamfer: { radius: 5 } }
      },
      {
        type: 'rectangle',
        x: width * 0.7,
        y: height * 0.85,
        width: 80,
        height: 15,
        options: { chamfer: { radius: 5 } }
      }
    ]
  },

  diamond: {
    id: 'diamond',
    name: 'Diamond Formation',
    description: 'Diamond-shaped obstacle pattern',
    difficulty: 'Medium',
    color: 'hsl(190 70% 60%)',
    obstacles: (width, height) => [
      {
        type: 'circle',
        x: width * 0.5,
        y: height * 0.25,
        radius: 30
      },
      {
        type: 'circle',
        x: width * 0.35,
        y: height * 0.5,
        radius: 30
      },
      {
        type: 'circle',
        x: width * 0.65,
        y: height * 0.5,
        radius: 30
      },
      {
        type: 'circle',
        x: width * 0.5,
        y: height * 0.75,
        radius: 30
      },
      {
        type: 'rectangle',
        x: width * 0.5,
        y: height * 0.5,
        width: 40,
        height: 40,
        options: { angle: Math.PI / 4, chamfer: { radius: 8 } }
      }
    ]
  },

  spinner: {
    id: 'spinner',
    name: 'The Spinner',
    description: 'Rotating blade patterns',
    difficulty: 'Hard',
    color: 'hsl(330 70% 60%)',
    obstacles: (width, height) => [
      {
        type: 'rectangle',
        x: width * 0.5,
        y: height * 0.5,
        width: 120,
        height: 20,
        options: { angle: 0, chamfer: { radius: 5 } }
      },
      {
        type: 'rectangle',
        x: width * 0.5,
        y: height * 0.5,
        width: 120,
        height: 20,
        options: { angle: Math.PI / 3, chamfer: { radius: 5 } }
      },
      {
        type: 'rectangle',
        x: width * 0.5,
        y: height * 0.5,
        width: 120,
        height: 20,
        options: { angle: -Math.PI / 3, chamfer: { radius: 5 } }
      },
      {
        type: 'circle',
        x: width * 0.5,
        y: height * 0.5,
        radius: 25
      }
    ]
  },

  asteroid: {
    id: 'asteroid',
    name: 'Asteroid Field',
    description: 'Random scattered obstacles',
    difficulty: 'Medium',
    color: 'hsl(210 50% 55%)',
    obstacles: (width, height) => [
      {
        type: 'circle',
        x: width * 0.25,
        y: height * 0.35,
        radius: 25
      },
      {
        type: 'circle',
        x: width * 0.55,
        y: height * 0.25,
        radius: 30
      },
      {
        type: 'circle',
        x: width * 0.75,
        y: height * 0.45,
        radius: 28
      },
      {
        type: 'circle',
        x: width * 0.35,
        y: height * 0.65,
        radius: 26
      },
      {
        type: 'circle',
        x: width * 0.65,
        y: height * 0.75,
        radius: 32
      },
      {
        type: 'circle',
        x: width * 0.5,
        y: height * 0.55,
        radius: 20
      }
    ]
  },

  corridor: {
    id: 'corridor',
    name: 'The Corridor',
    description: 'Long narrow hallway',
    difficulty: 'Easy',
    color: 'hsl(160 60% 55%)',
    obstacles: (width, height) => [
      {
        type: 'rectangle',
        x: width * 0.5,
        y: height * 0.35,
        width: 15,
        height: height * 0.2, // Relative height
        options: { chamfer: { radius: 5 } }
      },
      {
        type: 'rectangle',
        x: width * 0.5,
        y: height * 0.65,
        width: 15,
        height: height * 0.2, // Relative height
        options: { chamfer: { radius: 5 } }
      }
    ]
  },

  pyramid: {
    id: 'pyramid',
    name: 'Pyramid',
    description: 'Stacked triangular formation',
    difficulty: 'Medium',
    color: 'hsl(35 80% 50%)',
    obstacles: (width, height) => [
      {
        type: 'circle',
        x: width * 0.5,
        y: height * 0.3,
        radius: 25
      },
      {
        type: 'circle',
        x: width * 0.4,
        y: height * 0.5,
        radius: 28
      },
      {
        type: 'circle',
        x: width * 0.6,
        y: height * 0.5,
        radius: 28
      },
      {
        type: 'circle',
        x: width * 0.35,
        y: height * 0.7,
        radius: 26
      },
      {
        type: 'circle',
        x: width * 0.5,
        y: height * 0.7,
        radius: 26
      },
      {
        type: 'circle',
        x: width * 0.65,
        y: height * 0.7,
        radius: 26
      }
    ]
  },

  splitpath: {
    id: 'splitpath',
    name: 'Split Path',
    description: 'Two routes to choose',
    difficulty: 'Easy',
    color: 'hsl(100 60% 55%)',
    obstacles: (width, height) => [
      {
        type: 'rectangle',
        x: width * 0.5,
        y: height * 0.5,
        width: 15,
        height: height * 0.45, // 45% of canvas height - leaves gaps at top and bottom
        options: { chamfer: { radius: 5 } }
      },
      {
        type: 'circle',
        x: width * 0.3,
        y: height * 0.5,
        radius: 30
      },
      {
        type: 'circle',
        x: width * 0.7,
        y: height * 0.5,
        radius: 30
      }
    ]
  },

  ring: {
    id: 'ring',
    name: 'The Ring',
    description: 'Circular formation',
    difficulty: 'Medium',
    color: 'hsl(290 65% 60%)',
    obstacles: (width, height) => [
      {
        type: 'circle',
        x: width * 0.5,
        y: height * 0.25,
        radius: 25
      },
      {
        type: 'circle',
        x: width * 0.35,
        y: height * 0.35,
        radius: 25
      },
      {
        type: 'circle',
        x: width * 0.65,
        y: height * 0.35,
        radius: 25
      },
      {
        type: 'circle',
        x: width * 0.25,
        y: height * 0.5,
        radius: 25
      },
      {
        type: 'circle',
        x: width * 0.75,
        y: height * 0.5,
        radius: 25
      },
      {
        type: 'circle',
        x: width * 0.35,
        y: height * 0.65,
        radius: 25
      },
      {
        type: 'circle',
        x: width * 0.65,
        y: height * 0.65,
        radius: 25
      },
      {
        type: 'circle',
        x: width * 0.5,
        y: height * 0.75,
        radius: 25
      }
    ]
  },

  vortex: {
    id: 'vortex',
    name: 'Vortex',
    description: 'Spiral pattern challenge',
    difficulty: 'Hard',
    color: 'hsl(260 70% 60%)',
    obstacles: (width, height) => [
      {
        type: 'circle',
        x: width * 0.5,
        y: height * 0.5,
        radius: 30
      },
      {
        type: 'circle',
        x: width * 0.4,
        y: height * 0.35,
        radius: 22
      },
      {
        type: 'circle',
        x: width * 0.65,
        y: height * 0.4,
        radius: 22
      },
      {
        type: 'circle',
        x: width * 0.6,
        y: height * 0.65,
        radius: 22
      },
      {
        type: 'circle',
        x: width * 0.35,
        y: height * 0.6,
        radius: 22
      },
      {
        type: 'circle',
        x: width * 0.3,
        y: height * 0.3,
        radius: 18
      },
      {
        type: 'circle',
        x: width * 0.7,
        y: height * 0.7,
        radius: 18
      }
    ]
  },

  towers: {
    id: 'towers',
    name: 'Twin Towers',
    description: 'Two fortified positions',
    difficulty: 'Medium',
    color: 'hsl(220 60% 55%)',
    obstacles: (width, height) => [
      {
        type: 'rectangle',
        x: width * 0.3,
        y: height * 0.3,
        width: 60,
        height: 60,
        options: { chamfer: { radius: 8 } }
      },
      {
        type: 'rectangle',
        x: width * 0.7,
        y: height * 0.7,
        width: 60,
        height: 60,
        options: { chamfer: { radius: 8 } }
      },
      {
        type: 'circle',
        x: width * 0.3,
        y: height * 0.3,
        radius: 20
      },
      {
        type: 'circle',
        x: width * 0.7,
        y: height * 0.7,
        radius: 20
      }
    ]
  },

  snakepit: {
    id: 'snakepit',
    name: 'Snake Pit',
    description: 'Winding obstacles',
    difficulty: 'Hard',
    color: 'hsl(90 65% 50%)',
    obstacles: (width, height) => [
      {
        type: 'circle',
        x: width * 0.25,
        y: height * 0.3,
        radius: 28
      },
      {
        type: 'circle',
        x: width * 0.4,
        y: height * 0.4,
        radius: 28
      },
      {
        type: 'circle',
        x: width * 0.5,
        y: height * 0.5,
        radius: 28
      },
      {
        type: 'circle',
        x: width * 0.6,
        y: height * 0.6,
        radius: 28
      },
      {
        type: 'circle',
        x: width * 0.75,
        y: height * 0.7,
        radius: 28
      }
    ]
  }
};

// Helper to get map list
export const getMapList = () => Object.values(MAPS);

// Helper to get map by id
export const getMapById = (id) => MAPS[id] || MAPS.classic;
