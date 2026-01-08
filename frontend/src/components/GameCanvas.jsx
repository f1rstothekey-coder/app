import React, { useEffect, useRef, useState, useCallback } from 'react';
import Matter from 'matter-js';
import { toast } from 'sonner';
import { getMapById } from '../data/mapConfigs';
import { calculateAIShot, AI_LEVELS } from '../utils/aiOpponent';

const GameCanvas = ({ 
  gameState, 
  currentPlayer, 
  onHit, 
  onTurnEnd, 
  resetTrigger, 
  selectedMap = 'classic', 
  marbleCustomization,
  isAIGame = false,
  aiDifficulty = 'medium',
  aiThinking = false,
  pendingAIShot = null,
  onAIShotExecuted = () => {}
}) => {
  const canvasRef = useRef(null);
  const trailCanvasRef = useRef(null);
  const engineRef = useRef(null);
  const renderRef = useRef(null);
  const player1MarbleRef = useRef(null);
  const player2MarbleRef = useRef(null);
  const isDraggingRef = useRef(false);
  const dragStartRef = useRef({ x: 0, y: 0 });
  const dragCurrentRef = useRef({ x: 0, y: 0 });
  const aiShotExecutedRef = useRef(false); // Track if AI already shot this turn
  const [isDragging, setIsDragging] = useState(false);
  const [aimVector, setAimVector] = useState({ x: 0, y: 0 });
  const [dragStart, setDragStart] = useState(null);
  const lastShotPlayerRef = useRef(null); // Track who made the last shot
  
  // Trail effect state
  const trailHistoryRef = useRef({
    player1: [],
    player2: []
  });
  const maxTrailLength = 20; // Number of trail particles

  // Helper to convert HSL to HSLA with alpha
  const hslToHsla = useCallback((hsl, alpha) => {
    // Handle both formats: "hsl(150 40% 60%)" and "hsl(150, 40%, 60%)"
    const match = hsl.match(/hsl\(?\s*(\d+)\s*[,\s]\s*(\d+)%?\s*[,\s]\s*(\d+)%?\s*\)?/i);
    if (match) {
      const [, h, s, l] = match;
      return `hsla(${h}, ${s}%, ${l}%, ${alpha})`;
    }
    // Fallback - return a default color with alpha
    return `rgba(128, 128, 128, ${alpha})`;
  }, []);

  // Get trail colors based on trail type and marble color
  const getTrailColors = useCallback((trailType, baseColor) => {
    switch (trailType) {
      case 'glow':
        return [baseColor, baseColor, baseColor];
      case 'fire':
        return ['hsl(30, 100%, 50%)', 'hsl(15, 100%, 50%)', 'hsl(0, 100%, 40%)'];
      case 'rainbow':
        return ['hsl(0, 100%, 50%)', 'hsl(60, 100%, 50%)', 'hsl(120, 100%, 50%)', 'hsl(180, 100%, 50%)', 'hsl(240, 100%, 50%)', 'hsl(300, 100%, 50%)'];
      default:
        return [];
    }
  }, []);

  // Render individual trail effect (defined before renderTrails)
  const renderTrailEffect = useCallback((ctx, positions, colors, trailType) => {
    if (positions.length < 2) return;
    
    for (let i = 0; i < positions.length - 1; i++) {
      const pos = positions[i];
      const progress = i / positions.length;
      const alpha = progress * 0.8; // Fade out towards the end
      const size = 8 + (progress * 12); // Size increases towards marble
      
      ctx.beginPath();
      
      if (trailType === 'glow') {
        // Glowing aura effect
        const gradient = ctx.createRadialGradient(pos.x, pos.y, 0, pos.x, pos.y, size);
        gradient.addColorStop(0, hslToHsla(colors[0], alpha));
        gradient.addColorStop(1, hslToHsla(colors[0], 0));
        ctx.fillStyle = gradient;
        ctx.arc(pos.x, pos.y, size, 0, Math.PI * 2);
        ctx.fill();
      } else if (trailType === 'fire') {
        // Fire trail effect - flickering particles
        const colorIndex = Math.floor((i / positions.length) * colors.length);
        const color = colors[Math.min(colorIndex, colors.length - 1)];
        const flicker = Math.random() * 0.3;
        
        ctx.fillStyle = hslToHsla(color, Math.min(alpha + flicker, 1));
        
        // Draw flame-like particles
        const offsetX = (Math.random() - 0.5) * 6;
        const offsetY = (Math.random() - 0.5) * 6;
        ctx.arc(pos.x + offsetX, pos.y + offsetY, size * (0.5 + Math.random() * 0.5), 0, Math.PI * 2);
        ctx.fill();
        
        // Add extra glow
        ctx.beginPath();
        ctx.fillStyle = `hsla(45, 100%, 70%, ${alpha * 0.3})`;
        ctx.arc(pos.x, pos.y, size * 1.5, 0, Math.PI * 2);
        ctx.fill();
      } else if (trailType === 'rainbow') {
        // Rainbow sparkle effect
        const colorIndex = Math.floor((i / positions.length) * colors.length) % colors.length;
        const color = colors[colorIndex];
        
        ctx.fillStyle = hslToHsla(color, alpha);
        
        // Draw sparkle shapes
        const sparkleSize = size * 0.7;
        const offsetX = (Math.random() - 0.5) * 8;
        const offsetY = (Math.random() - 0.5) * 8;
        
        // Star-like sparkle
        ctx.save();
        ctx.translate(pos.x + offsetX, pos.y + offsetY);
        ctx.rotate(Math.random() * Math.PI);
        
        // Draw diamond shape
        ctx.beginPath();
        ctx.moveTo(0, -sparkleSize);
        ctx.lineTo(sparkleSize * 0.3, 0);
        ctx.lineTo(0, sparkleSize);
        ctx.lineTo(-sparkleSize * 0.3, 0);
        ctx.closePath();
        ctx.fill();
        
        ctx.restore();
      }
    }
  }, [hslToHsla]);

  // Render trails on the trail canvas
  const renderTrails = useCallback((ctx, width, height) => {
    if (!ctx) return;
    
    // Clear the trail canvas
    ctx.clearRect(0, 0, width, height);
    
    const player1Trail = marbleCustomization?.player1Trail || 'none';
    const player2Trail = marbleCustomization?.player2Trail || 'none';
    const player1Color = marbleCustomization?.player1Color || 'hsl(150 40% 60%)';
    const player2Color = marbleCustomization?.player2Color || 'hsl(200 45% 65%)';
    
    // Render Player 1 trail
    if (player1Trail !== 'none' && trailHistoryRef.current.player1.length > 1) {
      const colors = getTrailColors(player1Trail, player1Color);
      renderTrailEffect(ctx, trailHistoryRef.current.player1, colors, player1Trail);
    }
    
    // Render Player 2 trail
    if (player2Trail !== 'none' && trailHistoryRef.current.player2.length > 1) {
      const colors = getTrailColors(player2Trail, player2Color);
      renderTrailEffect(ctx, trailHistoryRef.current.player2, colors, player2Trail);
    }
  }, [marbleCustomization, getTrailColors, renderTrailEffect]);

  useEffect(() => {
    if (!canvasRef.current) return;

    const { Engine, Render, World, Bodies, Events, Body, Mouse, MouseConstraint } = Matter;

    // Create engine
    const engine = Engine.create({
      gravity: { x: 0, y: 0 }, // No gravity for top-down view
      enableSleeping: false // Disable sleeping
    });
    engineRef.current = engine;

    console.log('Engine created:', engine);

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

    // Arena walls - make them thicker and stronger
    const wallThickness = 40; // Increased from 20
    const walls = [
      // Top wall
      Bodies.rectangle(width / 2, wallThickness / 2, width, wallThickness, {
        isStatic: true,
        friction: 0,
        restitution: 0.8,
        render: {
          fillStyle: 'hsl(210 15% 85%)'
        }
      }),
      // Bottom wall
      Bodies.rectangle(width / 2, height - wallThickness / 2, width, wallThickness, {
        isStatic: true,
        friction: 0,
        restitution: 0.8,
        render: {
          fillStyle: 'hsl(210 15% 85%)'
        }
      }),
      // Left wall
      Bodies.rectangle(wallThickness / 2, height / 2, wallThickness, height, {
        isStatic: true,
        friction: 0,
        restitution: 0.8,
        render: {
          fillStyle: 'hsl(210 15% 85%)'
        }
      }),
      // Right wall
      Bodies.rectangle(width - wallThickness / 2, height / 2, wallThickness, height, {
        isStatic: true,
        friction: 0,
        restitution: 0.8,
        render: {
          fillStyle: 'hsl(210 15% 85%)'
        }
      })
    ];

    // Create obstacles based on selected map
    const mapConfig = getMapById(selectedMap);
    const obstacleConfigs = mapConfig.obstacles(width, height);
    
    const obstacles = obstacleConfigs.map(config => {
      if (config.type === 'circle') {
        return Bodies.circle(config.x, config.y, config.radius, {
          isStatic: true,
          render: {
            fillStyle: 'hsl(30 20% 82%)'
          },
          ...config.options
        });
      } else if (config.type === 'rectangle') {
        return Bodies.rectangle(config.x, config.y, config.width, config.height, {
          isStatic: true,
          render: {
            fillStyle: 'hsl(30 20% 82%)'
          },
          ...config.options
        });
      }
      return null;
    }).filter(Boolean);

    console.log(`Loaded map: ${mapConfig.name} with ${obstacles.length} obstacles`);

    // Create player marbles
    const marbleRadius = 20; // Back to original size
    const player1Color = marbleCustomization?.player1Color || 'hsl(150 40% 60%)';
    const player2Color = marbleCustomization?.player2Color || 'hsl(200 45% 65%)';
    
    const player1Marble = Bodies.circle(width * 0.2, height * 0.5, marbleRadius, {
      restitution: 0.9,
      friction: 0.05,
      frictionAir: 0.01,
      density: 0.01,
      slop: 0.05,
      sleepThreshold: Infinity, // Never sleep
      render: {
        fillStyle: player1Color,
        strokeStyle: player1Color,
        lineWidth: 3
      }
    });
    player1MarbleRef.current = player1Marble;

    const player2Marble = Bodies.circle(width * 0.8, height * 0.5, marbleRadius, {
      restitution: 0.9,
      friction: 0.05,
      frictionAir: 0.01,
      density: 0.01,
      slop: 0.05,
      sleepThreshold: Infinity, // Never sleep
      render: {
        fillStyle: player2Color,
        strokeStyle: player2Color,
        lineWidth: 3
      }
    });
    player2MarbleRef.current = player2Marble;

    console.log('Created marbles with colors:', { player1Color, player2Color });
    console.log('Player 1 Marble ID:', player1Marble.id);
    console.log('Player 2 Marble ID:', player2Marble.id);

    // Add all bodies to the world
    World.add(engine.world, [...walls, ...obstacles, player1Marble, player2Marble]);

    // Collision detection for scoring
    Events.on(engine, 'collisionStart', (event) => {
      console.log('Collision event detected!', event.pairs.length, 'pairs');
      const pairs = event.pairs;
      pairs.forEach((pair) => {
        const { bodyA, bodyB } = pair;
        console.log('Collision between:', bodyA.id, 'and', bodyB.id);
        
        // Check if marbles collided
        if ((bodyA === player1Marble && bodyB === player2Marble) ||
            (bodyA === player2Marble && bodyB === player1Marble)) {
          
          console.log('✓✓✓ MARBLE COLLISION DETECTED! ✓✓✓');
          console.log('Game state:', gameState);
          console.log('Last shot by player:', lastShotPlayerRef.current);
          console.log('Current player:', currentPlayer);
          
          // Give point to the player who made the last shot
          if (gameState === 'playing' && lastShotPlayerRef.current) {
            console.log(`Giving point to Player ${lastShotPlayerRef.current} who made the shot`);
            
            // Call onHit with the player who should score
            if (typeof onHit === 'function') {
              onHit(lastShotPlayerRef.current);
            }
            
            // Clear the shot tracker to prevent duplicate scoring
            lastShotPlayerRef.current = null;
          } else {
            console.log('Game not in playing state or no shot tracked, ignoring hit');
          }
        }
      });
    });

    // Store canvas in ref for event handlers
    const canvas = render.canvas;
    canvas.style.pointerEvents = 'none'; // Disable Matter.js mouse, we'll handle it ourselves

    // Initialize trail canvas
    let trailCtx = null;
    if (trailCanvasRef.current) {
      trailCanvasRef.current.width = width;
      trailCanvasRef.current.height = height;
      trailCtx = trailCanvasRef.current.getContext('2d');
    }

    // Manual physics loop - ensures engine updates continuously
    let animationFrameId;
    const runner = () => {
      Engine.update(engine, 1000 / 60); // 60 FPS
      
      // Update trail history (track marble positions)
      if (player1Marble && player2Marble) {
        const speed1 = Math.sqrt(player1Marble.velocity.x ** 2 + player1Marble.velocity.y ** 2);
        const speed2 = Math.sqrt(player2Marble.velocity.x ** 2 + player2Marble.velocity.y ** 2);
        
        // Only add trail points when marble is moving
        if (speed1 > 0.5) {
          trailHistoryRef.current.player1.push({ 
            x: player1Marble.position.x, 
            y: player1Marble.position.y 
          });
          if (trailHistoryRef.current.player1.length > maxTrailLength) {
            trailHistoryRef.current.player1.shift();
          }
        } else {
          // Gradually fade trail when not moving
          if (trailHistoryRef.current.player1.length > 0) {
            trailHistoryRef.current.player1.shift();
          }
        }
        
        if (speed2 > 0.5) {
          trailHistoryRef.current.player2.push({ 
            x: player2Marble.position.x, 
            y: player2Marble.position.y 
          });
          if (trailHistoryRef.current.player2.length > maxTrailLength) {
            trailHistoryRef.current.player2.shift();
          }
        } else {
          if (trailHistoryRef.current.player2.length > 0) {
            trailHistoryRef.current.player2.shift();
          }
        }
        
        // Render trails
        if (trailCtx) {
          renderTrails(trailCtx, width, height);
        }
      }
      
      // Bounds checking - reset marbles if they escape
      if (player1Marble && player2Marble) {
        const margin = 50;
        
        // Check Player 1 marble
        if (player1Marble.position.x < -margin || 
            player1Marble.position.x > width + margin ||
            player1Marble.position.y < -margin || 
            player1Marble.position.y > height + margin) {
          console.log('Player 1 marble escaped! Resetting position...');
          Body.setPosition(player1Marble, { x: width * 0.2, y: height * 0.5 });
          Body.setVelocity(player1Marble, { x: 0, y: 0 });
          trailHistoryRef.current.player1 = []; // Clear trail on reset
        }
        
        // Check Player 2 marble
        if (player2Marble.position.x < -margin || 
            player2Marble.position.x > width + margin ||
            player2Marble.position.y < -margin || 
            player2Marble.position.y > height + margin) {
          console.log('Player 2 marble escaped! Resetting position...');
          Body.setPosition(player2Marble, { x: width * 0.8, y: height * 0.5 });
          Body.setVelocity(player2Marble, { x: 0, y: 0 });
          trailHistoryRef.current.player2 = []; // Clear trail on reset
        }
      }
      
      animationFrameId = requestAnimationFrame(runner);
    };
    runner();

    // Start renderer
    Render.run(render);
    
    console.log('Physics engine and renderer started');

    // Cleanup
    return () => {
      if (animationFrameId) {
        cancelAnimationFrame(animationFrameId);
      }
      Render.stop(render);
      World.clear(engine.world);
      Engine.clear(engine);
      render.canvas.remove();
      // Clear trail history
      trailHistoryRef.current = { player1: [], player2: [] };
      console.log('Physics engine cleaned up');
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resetTrigger, renderTrails]); // Only recreate engine on explicit reset, not on turn changes

  // Handle game state changes without recreating the engine
  useEffect(() => {
    console.log('Game state changed:', gameState, 'Current player:', currentPlayer);
    // This effect runs when gameState or currentPlayer changes
    // but doesn't recreate the physics engine, preserving marble momentum
  }, [gameState, currentPlayer]);

  // Unified handler for both mouse and touch
  const getPointerPosition = (e) => {
    if (!canvasRef.current) return null;
    
    const rect = canvasRef.current.getBoundingClientRect();
    let clientX, clientY;
    
    if (e.type.startsWith('touch')) {
      const touch = e.touches[0] || e.changedTouches[0];
      if (!touch) return null;
      clientX = touch.clientX;
      clientY = touch.clientY;
    } else {
      clientX = e.clientX;
      clientY = e.clientY;
    }
    
    const pos = {
      x: clientX - rect.left,
      y: clientY - rect.top
    };
    
    console.log('Pointer position:', pos, 'Event type:', e.type);
    return pos;
  };

  // Handle pointer down (mouse or touch)
  const handlePointerDown = (e) => {
    console.log('Pointer down event:', e.type, 'Game state:', gameState, 'Current player:', currentPlayer);
    
    if (gameState !== 'playing') return;
    
    const activeMarble = currentPlayer === 1 ? player1MarbleRef.current : player2MarbleRef.current;
    if (!activeMarble) {
      console.log('No active marble found');
      return;
    }

    console.log('Active marble position:', activeMarble.position);

    const pos = getPointerPosition(e);
    if (!pos) {
      console.log('Could not get pointer position');
      return;
    }

    const distance = Math.sqrt(
      Math.pow(pos.x - activeMarble.position.x, 2) +
      Math.pow(pos.y - activeMarble.position.y, 2)
    );

    console.log('Distance from marble:', distance);

    if (distance < 40) { // Touch/click within 40px of marble
      e.preventDefault(); // Prevent scrolling on touch
      isDraggingRef.current = true;
      dragStartRef.current = { 
        x: activeMarble.position.x, 
        y: activeMarble.position.y 
      };
      setIsDragging(true);
      setDragStart({ x: activeMarble.position.x, y: activeMarble.position.y });
      setAimVector({ 
        x: pos.x - activeMarble.position.x, 
        y: pos.y - activeMarble.position.y 
      });
      
      console.log('Started dragging!');
      toast.info('Drag to aim your shot!', { duration: 1000 });
    } else {
      console.log('Touch too far from marble (need < 40px)');
      toast.error(`Tap on your ${currentPlayer === 1 ? 'green' : 'blue'} marble to start!`, { duration: 2000 });
    }
  };

  const handlePointerMove = (e) => {
    if (!isDraggingRef.current) return;

    e.preventDefault(); // Prevent scrolling while dragging
    const pos = getPointerPosition(e);
    if (!pos) return;

    const dx = pos.x - dragStartRef.current.x;
    const dy = pos.y - dragStartRef.current.y;

    setAimVector({ x: dx, y: dy });
    console.log('Dragging, aim vector:', { x: dx, y: dy });
  };

  const handlePointerUp = (e) => {
    console.log('Pointer up event');
    
    if (!isDraggingRef.current) {
      console.log('Was not dragging, ignoring');
      return;
    }

    e.preventDefault();
    const pos = getPointerPosition(e);
    if (!pos) {
      console.log('Could not get pointer position on release');
      return;
    }

    const dx = pos.x - dragStartRef.current.x;
    const dy = pos.y - dragStartRef.current.y;

    console.log('Release force vector:', { x: dx, y: dy });

    // Track who made this shot BEFORE switching turns
    lastShotPlayerRef.current = currentPlayer;
    console.log(`Player ${currentPlayer} is making the shot`);

    // Apply force to the marble
    const forceMagnitude = 0.005; // Increased from 0.003 to make marbles travel further
    const activeMarble = currentPlayer === 1 ? player1MarbleRef.current : player2MarbleRef.current;
    
    if (activeMarble && engineRef.current) {
      const { Body } = Matter;
      
      const force = {
        x: dx * forceMagnitude,
        y: dy * forceMagnitude
      };
      
      console.log('Applying force:', force, 'to marble at:', activeMarble.position);
      
      Body.applyForce(activeMarble, activeMarble.position, force);
      
      // Also give it a direct velocity as backup
      Body.setVelocity(activeMarble, {
        x: dx * 0.03, // Increased from 0.02
        y: dy * 0.03
      });
      
      console.log('Marble velocity after force:', activeMarble.velocity);
      
      toast.success('Marble launched!', { duration: 1000 });
    } else {
      console.log('Could not apply force - marble or engine not found');
      console.log('Active marble:', activeMarble);
      console.log('Engine:', engineRef.current);
    }

    isDraggingRef.current = false;
    setIsDragging(false);
    setAimVector({ x: 0, y: 0 });
    setDragStart(null);

    // Switch turn after a delay
    setTimeout(() => {
      if (gameState === 'playing') {
        console.log('Switching turn');
        onTurnEnd();
      }
    }, 2000);
  };

  // AI Shot Execution Effect
  useEffect(() => {
    // Early exit if no pending shot or not ready
    if (!pendingAIShot || !pendingAIShot.ready || !isAIGame) {
      return;
    }

    // Critical: Only execute if it's actually AI's turn
    if (gameState !== 'playing' || currentPlayer !== 2) {
      console.log('AI shot blocked - not AI turn. currentPlayer:', currentPlayer);
      return;
    }

    // Prevent double execution
    if (aiShotExecutedRef.current) {
      console.log('AI shot already executed this turn, skipping');
      return;
    }

    const aiMarble = player2MarbleRef.current;
    const playerMarble = player1MarbleRef.current;
    const canvas = canvasRef.current;

    if (!aiMarble || !playerMarble || !canvas || !engineRef.current) {
      console.log('AI shot cannot execute - missing refs');
      return;
    }

    // Mark as executed FIRST to prevent re-execution
    aiShotExecutedRef.current = true;
    
    // Clear pending shot
    onAIShotExecuted();

    const { Body } = Matter;
    const canvasSize = { 
      width: canvas.clientWidth, 
      height: canvas.clientHeight 
    };

    // Calculate AI shot
    const shot = calculateAIShot(
      aiMarble.position,
      playerMarble.position,
      canvasSize,
      pendingAIShot.difficulty
    );

    console.log('AI executing shot:', shot);

    // Track that AI (Player 2) made this shot
    lastShotPlayerRef.current = 2;

    // Apply the calculated velocity to AI's marble
    const velocityScale = 0.5; // Scale factor to match human shots
    Body.setVelocity(aiMarble, {
      x: shot.velocity.x * velocityScale,
      y: shot.velocity.y * velocityScale
    });

    const level = AI_LEVELS[pendingAIShot.difficulty.toUpperCase()];
    toast.info(`${level.icon} AI launched!`, { duration: 1000 });

    // Switch turn after a delay to let marble physics play out
    setTimeout(() => {
      if (gameState === 'playing') {
        console.log('AI turn complete - switching to player');
        // Reset the executed flag when switching turns
        aiShotExecutedRef.current = false;
        onTurnEnd();
      }
    }, 2000);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pendingAIShot]); // Only depend on pendingAIShot to prevent re-triggers

  // Reset AI shot executed flag when turn changes to player
  useEffect(() => {
    if (currentPlayer === 1) {
      aiShotExecutedRef.current = false;
    }
  }, [currentPlayer]);

  return (
    <div 
      className="relative w-full touch-none select-none"
      onMouseDown={handlePointerDown}
      onMouseMove={handlePointerMove}
      onMouseUp={handlePointerUp}
      onMouseLeave={handlePointerUp}
      onTouchStart={handlePointerDown}
      onTouchMove={handlePointerMove}
      onTouchEnd={handlePointerUp}
      onTouchCancel={handlePointerUp}
    >
      <div
        ref={canvasRef}
        className="w-full aspect-[4/3] bg-gradient-to-br from-arena-bg to-muted/30 rounded-3xl shadow-lg overflow-hidden border-4 border-arena-border relative"
        style={{ minHeight: '400px', maxHeight: '600px', touchAction: 'none' }}
      >
        {/* Canvas will be inserted here by Matter.js */}
        
        {/* Trail effect canvas - overlays the game canvas */}
        <canvas
          ref={trailCanvasRef}
          className="absolute inset-0 w-full h-full pointer-events-none"
          style={{ zIndex: 1 }}
        />
      </div>
      
      {/* Aim Line Overlay - rendered with SVG for smooth display */}
      {isDragging && dragStart && (
        <svg 
          className="absolute inset-0 w-full h-full pointer-events-none rounded-3xl"
          style={{ top: 0, left: 0 }}
        >
          <defs>
            <marker
              id="arrowhead"
              markerWidth="10"
              markerHeight="10"
              refX="9"
              refY="3"
              orient="auto"
            >
              <polygon
                points="0 0, 10 3, 0 6"
                fill="hsl(220 15% 40%)"
              />
            </marker>
          </defs>
          <line
            x1={dragStart.x}
            y1={dragStart.y}
            x2={dragStart.x + aimVector.x}
            y2={dragStart.y + aimVector.y}
            stroke="hsl(220 15% 40%)"
            strokeWidth="3"
            strokeDasharray="10,5"
            strokeLinecap="round"
            markerEnd="url(#arrowhead)"
          />
          {/* Power indicator circle */}
          <circle
            cx={dragStart.x + aimVector.x}
            cy={dragStart.y + aimVector.y}
            r="8"
            fill="hsl(220 15% 40%)"
            fillOpacity="0.5"
          />
        </svg>
      )}
      
      {/* Turn Indicator */}
      {gameState === 'playing' && (
        <>
          <div className="absolute top-4 left-1/2 -translate-x-1/2 px-6 py-2 rounded-full bg-card/90 backdrop-blur-sm shadow-md border border-border">
            <p className="text-sm font-medium">
              <span className={currentPlayer === 1 ? 'text-primary' : 'text-secondary'}>
                {isAIGame && currentPlayer === 2 ? '🤖 AI\'s Turn' : `Player ${currentPlayer}'s Turn`}
              </span>
            </p>
          </div>
          
          {/* Map Name Badge */}
          <div className="absolute top-4 left-4 px-3 py-1.5 rounded-full bg-accent/80 backdrop-blur-sm shadow-md border border-accent-foreground/20">
            <p className="text-xs font-medium text-accent-foreground">
              {getMapById(selectedMap).name}
            </p>
          </div>
        </>
      )}
      
      {/* AI Thinking Indicator */}
      {isAIGame && currentPlayer === 2 && gameState === 'playing' && aiThinking && (
        <div className="absolute top-16 left-1/2 -translate-x-1/2 px-4 py-2 rounded-lg bg-purple-500/90 backdrop-blur-sm shadow-md border border-purple-300/30 animate-pulse">
          <p className="text-xs font-medium text-white">🤖 AI is thinking...</p>
        </div>
      )}
      
      {/* Tap Instruction - only show when not dragging and it's player's turn */}
      {gameState === 'playing' && !isDragging && !(isAIGame && currentPlayer === 2) && (
        <div className="absolute top-16 left-1/2 -translate-x-1/2 px-4 py-2 rounded-lg bg-accent/80 backdrop-blur-sm shadow-md border border-accent-foreground/20 animate-pulse">
          <p className="text-xs font-medium text-accent-foreground">
            👆 Tap your {currentPlayer === 1 ? 'green' : 'blue'} marble to begin
          </p>
        </div>
      )}

      {/* Dragging Indicator */}
      {isDragging && (
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 px-4 py-2 rounded-lg bg-primary/90 backdrop-blur-sm shadow-md border border-primary-foreground/20 animate-pulse">
          <p className="text-xs font-medium text-primary-foreground">🎯 Drag to aim • Release to launch!</p>
        </div>
      )}
    </div>
  );
};

export default GameCanvas;