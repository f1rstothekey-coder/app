import React, { useEffect, useRef } from 'react';
import { getMapById } from '../data/mapConfigs';

const MapPreview = ({ mapId, size = 120 }) => {
  const canvasRef = useRef(null);
  
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    const mapConfig = getMapById(mapId);
    
    // Set canvas size with device pixel ratio for crisp rendering
    const dpr = window.devicePixelRatio || 1;
    canvas.width = size * dpr;
    canvas.height = size * dpr;
    ctx.scale(dpr, dpr);
    
    // Clear canvas
    ctx.clearRect(0, 0, size, size);
    
    // Draw arena background
    ctx.fillStyle = 'hsl(210, 20%, 95%)';
    ctx.fillRect(0, 0, size, size);
    
    // Draw border/walls
    const wallThickness = 4;
    ctx.fillStyle = 'hsl(210, 15%, 80%)';
    ctx.fillRect(0, 0, size, wallThickness); // Top
    ctx.fillRect(0, size - wallThickness, size, wallThickness); // Bottom
    ctx.fillRect(0, 0, wallThickness, size); // Left
    ctx.fillRect(size - wallThickness, 0, wallThickness, size); // Right
    
    // Scale factor for obstacles (map uses larger dimensions)
    const previewWidth = size - wallThickness * 2;
    const previewHeight = size - wallThickness * 2;
    
    // Get obstacles for this map
    const obstacles = mapConfig.obstacles(previewWidth, previewHeight);
    
    // Draw obstacles
    ctx.fillStyle = 'hsl(30, 20%, 75%)';
    obstacles.forEach(obstacle => {
      const offsetX = wallThickness;
      const offsetY = wallThickness;
      
      if (obstacle.type === 'circle') {
        ctx.beginPath();
        ctx.arc(
          obstacle.x + offsetX,
          obstacle.y + offsetY,
          obstacle.radius,
          0,
          Math.PI * 2
        );
        ctx.fill();
      } else if (obstacle.type === 'rectangle') {
        ctx.save();
        ctx.translate(obstacle.x + offsetX, obstacle.y + offsetY);
        
        if (obstacle.options?.angle) {
          ctx.rotate(obstacle.options.angle);
        }
        
        // Draw rectangle centered at position
        const w = obstacle.width;
        const h = obstacle.height;
        
        // Rounded corners if chamfer is specified
        const radius = obstacle.options?.chamfer?.radius || 0;
        if (radius > 0) {
          ctx.beginPath();
          ctx.roundRect(-w/2, -h/2, w, h, radius);
          ctx.fill();
        } else {
          ctx.fillRect(-w/2, -h/2, w, h);
        }
        
        ctx.restore();
      }
    });
    
    // Draw marble positions (small dots)
    const marbleRadius = 4;
    
    // Player 1 marble (green) - left side
    ctx.fillStyle = 'hsl(150, 40%, 55%)';
    ctx.beginPath();
    ctx.arc(previewWidth * 0.2 + wallThickness, previewHeight * 0.5 + wallThickness, marbleRadius, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'hsl(150, 40%, 45%)';
    ctx.lineWidth = 1;
    ctx.stroke();
    
    // Player 2 marble (blue) - right side
    ctx.fillStyle = 'hsl(200, 45%, 60%)';
    ctx.beginPath();
    ctx.arc(previewWidth * 0.8 + wallThickness, previewHeight * 0.5 + wallThickness, marbleRadius, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'hsl(200, 45%, 50%)';
    ctx.lineWidth = 1;
    ctx.stroke();
    
  }, [mapId, size]);
  
  return (
    <canvas
      ref={canvasRef}
      style={{
        width: size,
        height: size,
        borderRadius: '0.75rem',
      }}
      className="bg-muted"
    />
  );
};

export default MapPreview;
