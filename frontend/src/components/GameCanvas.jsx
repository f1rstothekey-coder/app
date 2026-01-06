import React, { useEffect, useRef, useState } from 'react';
import Matter from 'matter-js';
import { toast } from 'sonner';

const GameCanvas = ({ gameState, currentPlayer, onHit, onTurnEnd, resetTrigger }) => {
  const canvasRef = useRef(null);
  const engineRef = useRef(null);
  const renderRef = useRef(null);
  const player1MarbleRef = useRef(null);
  const player2MarbleRef = useRef(null);
  const isDraggingRef = useRef(false);
  const dragStartRef = useRef({ x: 0, y: 0 });
  const dragCurrentRef = useRef({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [aimVector, setAimVector] = useState({ x: 0, y: 0 });
  const [dragStart, setDragStart] = useState(null);

  useEffect(() => {
    if (!canvasRef.current) return;

    const { Engine, Render, World, Bodies, Events, Body, Mouse, MouseConstraint } = Matter;

    // Create engine
    const engine = Engine.create({
      gravity: { x: 0, y: 0 } // No gravity for top-down view
    });
    engineRef.current = engine;

    // Canvas dimensions
    const width = canvasRef.current.clientWidth;
    const height = canvasRef.current.clientHeight;

    // Create renderer
    const render = Render.create({
      element: canvasRef.current,
      engine: engine,
      options: {
        width: width,
        height: height,
        wireframes: false,
        background: 'transparent'
      }
    });
    renderRef.current = render;

    // Arena walls
    const wallThickness = 20;
    const walls = [
      // Top wall
      Bodies.rectangle(width / 2, wallThickness / 2, width, wallThickness, {
        isStatic: true,
        render: {
          fillStyle: 'hsl(210 15% 85%)'
        }
      }),
      // Bottom wall
      Bodies.rectangle(width / 2, height - wallThickness / 2, width, wallThickness, {
        isStatic: true,
        render: {
          fillStyle: 'hsl(210 15% 85%)'
        }
      }),
      // Left wall
      Bodies.rectangle(wallThickness / 2, height / 2, wallThickness, height, {
        isStatic: true,
        render: {
          fillStyle: 'hsl(210 15% 85%)'
        }
      }),
      // Right wall
      Bodies.rectangle(width - wallThickness / 2, height / 2, wallThickness, height, {
        isStatic: true,
        render: {
          fillStyle: 'hsl(210 15% 85%)'
        }
      })
    ];

    // Create obstacles
    const obstacles = [
      // Center obstacle
      Bodies.rectangle(width / 2, height / 2, 80, 80, {
        isStatic: true,
        chamfer: { radius: 10 },
        render: {
          fillStyle: 'hsl(30 20% 82%)'
        }
      }),
      // Top-left obstacle
      Bodies.circle(width * 0.3, height * 0.3, 30, {
        isStatic: true,
        render: {
          fillStyle: 'hsl(30 20% 82%)'
        }
      }),
      // Top-right obstacle
      Bodies.circle(width * 0.7, height * 0.3, 30, {
        isStatic: true,
        render: {
          fillStyle: 'hsl(30 20% 82%)'
        }
      }),
      // Bottom-left obstacle
      Bodies.rectangle(width * 0.3, height * 0.7, 60, 40, {
        isStatic: true,
        angle: Math.PI / 6,
        chamfer: { radius: 8 },
        render: {
          fillStyle: 'hsl(30 20% 82%)'
        }
      }),
      // Bottom-right obstacle
      Bodies.rectangle(width * 0.7, height * 0.7, 60, 40, {
        isStatic: true,
        angle: -Math.PI / 6,
        chamfer: { radius: 8 },
        render: {
          fillStyle: 'hsl(30 20% 82%)'
        }
      })
    ];

    // Create player marbles
    const marbleRadius = 20;
    const player1Marble = Bodies.circle(width * 0.2, height * 0.5, marbleRadius, {
      restitution: 0.9,
      friction: 0.05,
      frictionAir: 0.02,
      density: 0.004,
      render: {
        fillStyle: 'hsl(150 40% 60%)',
        strokeStyle: 'hsl(150 30% 40%)',
        lineWidth: 3
      }
    });
    player1MarbleRef.current = player1Marble;

    const player2Marble = Bodies.circle(width * 0.8, height * 0.5, marbleRadius, {
      restitution: 0.9,
      friction: 0.05,
      frictionAir: 0.02,
      density: 0.004,
      render: {
        fillStyle: 'hsl(200 45% 65%)',
        strokeStyle: 'hsl(200 35% 45%)',
        lineWidth: 3
      }
    });
    player2MarbleRef.current = player2Marble;

    // Add all bodies to the world
    World.add(engine.world, [...walls, ...obstacles, player1Marble, player2Marble]);

    // Collision detection for scoring
    Events.on(engine, 'collisionStart', (event) => {
      const pairs = event.pairs;
      pairs.forEach((pair) => {
        const { bodyA, bodyB } = pair;
        
        // Check if marbles collided
        if ((bodyA === player1Marble && bodyB === player2Marble) ||
            (bodyA === player2Marble && bodyB === player1Marble)) {
          
          // Determine which player gets the point based on current player
          if (gameState === 'playing') {
            onHit();
          }
        }
      });
    });

    // Run the engine and renderer
    Engine.run(engine);
    Render.run(render);

    // Handle mouse dragging for aiming
    const handleMouseDown = (e) => {
      if (gameState !== 'playing') return;

      const rect = canvasRef.current.getBoundingClientRect();
      const mouseX = e.clientX - rect.left;
      const mouseY = e.clientY - rect.top;

      const activeMarble = currentPlayer === 1 ? player1Marble : player2Marble;
      const distance = Math.sqrt(
        Math.pow(mouseX - activeMarble.position.x, 2) +
        Math.pow(mouseY - activeMarble.position.y, 2)
      );

      if (distance < marbleRadius + 10) {
        isDraggingRef.current = true;
        dragStartRef.current = { 
          x: activeMarble.position.x, 
          y: activeMarble.position.y 
        };
        dragCurrentRef.current = { x: mouseX, y: mouseY };
        setIsDragging(true);
        setDragStart({ x: activeMarble.position.x, y: activeMarble.position.y });
        setAimVector({ 
          x: mouseX - activeMarble.position.x, 
          y: mouseY - activeMarble.position.y 
        });
      }
    };

    const handleMouseMove = (e) => {
      if (!isDraggingRef.current) return;

      const rect = canvasRef.current.getBoundingClientRect();
      const mouseX = e.clientX - rect.left;
      const mouseY = e.clientY - rect.top;

      dragCurrentRef.current = { x: mouseX, y: mouseY };

      const dx = mouseX - dragStartRef.current.x;
      const dy = mouseY - dragStartRef.current.y;

      setAimVector({ x: dx, y: dy });
    };

    const handleMouseUp = (e) => {
      if (!isDraggingRef.current) return;

      const rect = canvasRef.current.getBoundingClientRect();
      const mouseX = e.clientX - rect.left;
      const mouseY = e.clientY - rect.top;

      const dx = mouseX - dragStartRef.current.x;
      const dy = mouseY - dragStartRef.current.y;

      // Apply force to the marble
      const forceMagnitude = 0.002;
      const activeMarble = currentPlayer === 1 ? player1Marble : player2Marble;
      
      Body.applyForce(activeMarble, activeMarble.position, {
        x: dx * forceMagnitude,
        y: dy * forceMagnitude
      });

      isDraggingRef.current = false;
      setIsDragging(false);
      setAimVector({ x: 0, y: 0 });
      setDragStart(null);

      // Switch turn after a delay
      setTimeout(() => {
        if (gameState === 'playing') {
          onTurnEnd();
        }
      }, 2000);
    };

    const canvas = render.canvas;
    canvas.addEventListener('mousedown', handleMouseDown);
    canvas.addEventListener('mousemove', handleMouseMove);
    canvas.addEventListener('mouseup', handleMouseUp);

    // Cleanup
    return () => {
      canvas.removeEventListener('mousedown', handleMouseDown);
      canvas.removeEventListener('mousemove', handleMouseMove);
      canvas.removeEventListener('mouseup', handleMouseUp);
      Render.stop(render);
      World.clear(engine.world);
      Engine.clear(engine);
      render.canvas.remove();
    };
  }, [gameState, currentPlayer, resetTrigger]);

  // Render aim line
  useEffect(() => {
    if (!canvasRef.current || !isDragging) return;

    const canvas = renderRef.current?.canvas;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    const activeMarble = currentPlayer === 1 ? player1MarbleRef.current : player2MarbleRef.current;
    
    if (!activeMarble) return;

    // Draw aim line
    const drawAimLine = () => {
      if (!isDragging) return;
      
      ctx.save();
      ctx.strokeStyle = 'hsl(220 15% 40%)';
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      ctx.setLineDash([10, 5]);
      
      ctx.beginPath();
      ctx.moveTo(activeMarble.position.x, activeMarble.position.y);
      ctx.lineTo(
        activeMarble.position.x + aimVector.x,
        activeMarble.position.y + aimVector.y
      );
      ctx.stroke();
      ctx.restore();
    };

    const animationId = requestAnimationFrame(function loop() {
      drawAimLine();
      if (isDragging) {
        requestAnimationFrame(loop);
      }
    });

    return () => cancelAnimationFrame(animationId);
  }, [isDragging, aimVector, currentPlayer]);

  return (
    <div className="relative w-full">
      <div
        ref={canvasRef}
        className="w-full aspect-[4/3] bg-gradient-to-br from-arena-bg to-muted/30 rounded-3xl shadow-lg overflow-hidden border-4 border-arena-border"
        style={{ minHeight: '400px', maxHeight: '600px' }}
      >
        {/* Canvas will be inserted here by Matter.js */}
      </div>
      
      {/* Turn Indicator */}
      {gameState === 'playing' && (
        <div className="absolute top-4 left-1/2 -translate-x-1/2 px-6 py-2 rounded-full bg-card/90 backdrop-blur-sm shadow-md border border-border">
          <p className="text-sm font-medium">
            <span className={currentPlayer === 1 ? 'text-primary' : 'text-secondary'}>
              Player {currentPlayer}'s Turn
            </span>
          </p>
        </div>
      )}

      {/* Dragging Indicator */}
      {isDragging && (
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 px-4 py-2 rounded-lg bg-card/90 backdrop-blur-sm shadow-md border border-border">
          <p className="text-xs text-muted-foreground">Release to launch!</p>
        </div>
      )}
    </div>
  );
};

export default GameCanvas;