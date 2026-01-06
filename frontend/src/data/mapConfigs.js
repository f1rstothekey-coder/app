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

  maze: {
    id: 'maze',
    name: 'Maze Runner',
    description: 'Navigate through tight corridors',
    difficulty: 'Hard',
    color: 'hsl(280 60% 60%)',
    obstacles: (width, height) => [
      // Vertical walls
      {
        type: 'rectangle',
        x: width * 0.35,
        y: height * 0.3,
        width: 15,
        height: 150,
        options: { chamfer: { radius: 5 } }
      },
      {
        type: 'rectangle',
        x: width * 0.65,
        y: height * 0.7,
        width: 15,
        height: 150,
        options: { chamfer: { radius: 5 } }
      },
      // Horizontal walls
      {
        type: 'rectangle',
        x: width * 0.5,
        y: height * 0.35,
        width: 120,
        height: 15,
        options: { chamfer: { radius: 5 } }
      },
      {
        type: 'rectangle',
        x: width * 0.5,
        y: height * 0.65,
        width: 120,
        height: 15,
        options: { chamfer: { radius: 5 } }
      },
      // Center blocker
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

  symmetrical: {
    id: 'symmetrical',
    name: 'Perfect Balance',
    description: 'Mirrored obstacles for fair play',
    difficulty: 'Medium',
    color: 'hsl(200 60% 60%)',
    obstacles: (width, height) => [
      // Center obstacle
      {
        type: 'circle',
        x: width * 0.5,
        y: height * 0.5,
        radius: 35
      },
      // Top obstacles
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
      // Bottom obstacles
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

  fortress: {
    id: 'fortress',
    name: 'The Fortress',
    description: 'Corner defensive positions',
    difficulty: 'Medium',
    color: 'hsl(30 60% 55%)',
    obstacles: (width, height) => [
      // Corner fortresses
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
      // Center pillar
      {
        type: 'circle',
        x: width * 0.5,
        y: height * 0.5,
        radius: 30
      }
    ]
  }
};

// Helper to get map list
export const getMapList = () => Object.values(MAPS);

// Helper to get map by id
export const getMapById = (id) => MAPS[id] || MAPS.classic;
