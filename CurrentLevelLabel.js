import React, { useState, useEffect, useRef } from 'react';
import './CurrentLevelLabel.css';

function CurrentLevelLabel({ currentLevel, getLevelDisplayName }) {
  const [isVisible, setIsVisible] = useState(false);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [prevLevel, setPrevLevel] = useState(currentLevel);
  const [circlePosition, setCirclePosition] = useState({ left: 0, width: 0 });
  const containerRef = useRef(null);

  // Map your dash-separated levels to positions (0-17)
  const levelMap = {
    'A1-1': 0, 'A1-2': 1, 'A1-3': 2,
    'A2-1': 3, 'A2-2': 4, 'A2-3': 5,
    'B1-1': 6, 'B1-2': 7, 'B1-3': 8,
    'B2-1': 9, 'B2-2': 10, 'B2-3': 11,
    'C1-1': 12, 'C1-2': 13, 'C1-3': 14,
    'C2-1': 15, 'C2-2': 16, 'C2-3': 17
  };

  // Calculate position index for current level
  const currentPosition = levelMap[currentLevel] || 0;

  // Function to find and position label under the specific circle
  const positionLabelUnderCircle = () => {
    if (!containerRef.current) return;

    // Find all progress points in the DOM
    const progressPoints = document.querySelectorAll('.progress-point');
    
    if (progressPoints.length > currentPosition) {
      const targetCircle = progressPoints[currentPosition];
      const circleRect = targetCircle.getBoundingClientRect();
      const containerRect = containerRef.current.getBoundingClientRect();
      
      // Calculate position relative to the container
      const circleCenterX = circleRect.left + (circleRect.width / 2);
      const relativeLeft = circleCenterX - containerRect.left;
      
      setCirclePosition({
        left: relativeLeft,
        width: circleRect.width
      });
    }
  };

  // Smooth animation when level changes
  useEffect(() => {
    if (prevLevel !== currentLevel) {
      // Start transition
      setIsTransitioning(true);
      
      // Hide current text
      setIsVisible(false);
      
      // After fade out, update position and fade in
      setTimeout(() => {
        setPrevLevel(currentLevel);
        positionLabelUnderCircle();
        setIsTransitioning(false);
        setIsVisible(true);
      }, 200);
    } else {
      // Initial show
      setTimeout(() => {
        positionLabelUnderCircle();
        setIsVisible(true);
      }, 100);
    }
  }, [currentLevel, prevLevel]);

  // Reposition on window resize
  useEffect(() => {
    const handleResize = () => {
      positionLabelUnderCircle();
    };

    window.addEventListener('resize', handleResize);
    
    // Initial positioning after a brief delay to ensure DOM is ready
    const initialTimer = setTimeout(() => {
      positionLabelUnderCircle();
    }, 300);

    return () => {
      window.removeEventListener('resize', handleResize);
      clearTimeout(initialTimer);
    };
  }, []);

  return (
    <div 
      className="current-level-label-container" 
      ref={containerRef}
      style={{ position: 'relative', width: '100%', height: '40px' }}
    >
      <div 
        className={`current-level-label ${isVisible ? 'visible' : ''} ${isTransitioning ? 'transitioning' : ''}`}
        style={{ 
          left: `${circlePosition.left}px`,
          transform: `translateX(-50%)` // Center the label on the circle
        }}
      >
        <div className="label-connector"></div>
        <div className="label-content">
          {getLevelDisplayName ? getLevelDisplayName(currentLevel) : currentLevel}
        </div>
      </div>
    </div>
  );
}

export default CurrentLevelLabel;