import React, { useEffect, useRef, useState } from 'react';

// Helper for random colors
const randomColors = (count) => {
  return new Array(count)
    .fill(0)
    .map(() => "#" + Math.floor(Math.random() * 16777215).toString(16).padStart(6, '0'));
};

export function TubesBackground({ 
  children, 
  className = '',
  enableClickInteraction = true 
}) {
  const canvasRef = useRef(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const tubesRef = useRef(null);

  useEffect(() => {
    let mounted = true;
    let cleanup = null;

    const initTubes = async () => {
      if (!canvasRef.current) return;

      try {
        // Import the interactive tubes cursor effect dynamically from the CDN
        const module = await import('https://cdn.jsdelivr.net/npm/threejs-components@0.0.19/build/cursors/tubes1.min.js');
        const TubesCursor = module.default;

        if (!mounted) return;

        const app = TubesCursor(canvasRef.current, {
          tubes: {
            colors: ["#8b5cf6", "#a855f7", "#3b82f6"], // Brand colors (purple, violet, blue)
            lights: {
              intensity: 300, // Slightly higher intensity for a more glowing feel
              colors: ["#a855f7", "#6366f1", "#3b82f6", "#ec4899"] // Glowing palette
            }
          }
        });

        tubesRef.current = app;
        setIsLoaded(true);

        cleanup = () => {
          if (app && typeof app.destroy === 'function') {
            app.destroy();
          }
        };

      } catch (error) {
        console.error("Failed to load TubesCursor:", error);
      }
    };

    initTubes();

    return () => {
      mounted = false;
      if (cleanup) cleanup();
    };
  }, []);

  const handleClick = (e) => {
    // Only randomize if clicking the background, not interactive elements on top
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'BUTTON' || e.target.tagName === 'A' || e.target.closest('button') || e.target.closest('a')) {
      return;
    }
    
    if (!enableClickInteraction || !tubesRef.current) return;
    
    const colors = randomColors(3);
    const lightsColors = randomColors(4);
    
    tubesRef.current.tubes.setColors(colors);
    tubesRef.current.tubes.setLightsColors(lightsColors);
  };

  return (
    <div 
      className={`tubes-container ${className}`}
      onClick={handleClick}
      style={{ position: 'relative', width: '100%', height: '100vh', overflow: 'hidden', backgroundColor: '#090d16' }}
    >
      <canvas 
        ref={canvasRef} 
        className="tubes-canvas"
        style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', display: 'block', touchAction: 'none' }}
      />
      
      {/* Content Overlay */}
      <div style={{ 
        position: 'absolute', 
        inset: 0, 
        zIndex: 10, 
        pointerEvents: 'none',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '20px'
      }}>
        <div style={{ pointerEvents: 'auto', width: '100%', display: 'flex', justifyContent: 'center' }}>
          {children}
        </div>
      </div>
    </div>
  );
}

export default TubesBackground;
