import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/authcontext';
import { getUserProgress } from '../services/assignmentService';
import './Dashboard.css';

function Dashboard({ currentLevel, onStartLearning, onLevelChange, getNextLevel, getPreviousLevel, getLevelDisplayName }) {
  const { user } = useAuth();
  const [userProgress, setUserProgress] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isAnimating, setIsAnimating] = useState(false);
  const [animationDirection, setAnimationDirection] = useState('');

  // Wrap loadUserProgress in useCallback
  const loadUserProgress = useCallback(async () => {
    if (!user) {
      setLoading(false);
      return;
    }
    
    try {
      setLoading(true);
      const progress = await getUserProgress(user.id, currentLevel);
      setUserProgress(progress || []);
    } catch (error) {
      console.error('Error loading user progress:', error);
      setUserProgress([]);
    } finally {
      setLoading(false);
    }
  }, [user, currentLevel]);

  // Load progress when level changes
  useEffect(() => {
    loadUserProgress();
  }, [loadUserProgress]);

  // Listen for refresh events
  useEffect(() => {
    const handleDashboardRefresh = (event) => {
      if (event.detail?.level === currentLevel) {
        loadUserProgress();
      }
    };
    
    window.addEventListener('dashboardRefresh', handleDashboardRefresh);
    
    return () => {
      window.removeEventListener('dashboardRefresh', handleDashboardRefresh);
    };
  }, [currentLevel, loadUserProgress]);

  // Handle Previous Level
  const handlePreviousLevel = () => {
    if (isAnimating) return;
    
    const prevLevel = getPreviousLevel(currentLevel);
    console.log('Previous: Current:', currentLevel, 'Prev:', prevLevel);
    
    if (prevLevel) {
      setAnimationDirection('left');
      setIsAnimating(true);
      
      setTimeout(() => {
        onLevelChange(prevLevel);
        setTimeout(() => {
          setIsAnimating(false);
          setAnimationDirection('');
        }, 50);
      }, 300);
    }
  };

  // Handle Next Level
  const handleNextLevel = () => {
    if (isAnimating) return;
    
    const nextLevel = getNextLevel(currentLevel);
    console.log('Next: Current:', currentLevel, 'Next:', nextLevel);
    
    if (nextLevel) {
      setAnimationDirection('right');
      setIsAnimating(true);
      
      setTimeout(() => {
        onLevelChange(nextLevel);
        setTimeout(() => {
          setIsAnimating(false);
          setAnimationDirection('');
        }, 50);
      }, 300);
    }
  };

  // Calculate progress statistics
  const correctAnswers = userProgress.filter(p => p.completed_correctly).length;
  const totalAssignments = userProgress.length;
  
  const progressPercentage = totalAssignments > 0 ? 
    Math.round((correctAnswers / totalAssignments) * 100) : 0;

  if (loading) {
    return (
      <div className="dashboard">
        <div className="loading">Loading your progress...</div>
      </div>
    );
  }

  const prevLevel = getPreviousLevel(currentLevel);
  const nextLevel = getNextLevel(currentLevel);
  const currentLevelName = getLevelDisplayName ? getLevelDisplayName(currentLevel) : currentLevel;

  return (
    <div className="dashboard">
      <div className="user-welcome">
        <p>Let's continue your Russian language journey</p>
      </div>
      
      <div className="level-navigation">
        <button 
          className={`nav-button prev-button ${!prevLevel ? 'disabled' : ''}`}
          onClick={handlePreviousLevel}
          disabled={!prevLevel || isAnimating}
          title={prevLevel ? `Previous: ${getLevelDisplayName(prevLevel)}` : 'First level'}
        >
          &lt;
        </button>
        
        <div className={`progress-section ${animationDirection ? `swipe-${animationDirection}` : ''}`}>
          <div className="level-info">
            <h3>Current Level: {currentLevelName}</h3>
            <div className="progress-bar">
              <div 
                className="progress-fill" 
                style={{ width: `${progressPercentage}%` }}
              ></div>
            </div>
            <span>{progressPercentage}% Success Rate ({correctAnswers}/{totalAssignments} correct)</span>
          </div>
          
          <div className="quick-stats">
            <div className="stat">
              <h4>Assignments Attempted</h4>
              <p>{totalAssignments}</p>
            </div>
            <div className="stat">
              <h4>Correct Answers</h4>
              <p>{correctAnswers}</p>
            </div>
            <div className="stat">
              <h4>Success Rate</h4>
              <p>{progressPercentage}%</p>
            </div>
          </div>
        </div>
        
        <button 
          className={`nav-button next-button ${!nextLevel ? 'disabled' : ''}`}
          onClick={handleNextLevel}
          disabled={!nextLevel || isAnimating}
          title={nextLevel ? `Next: ${getLevelDisplayName(nextLevel)}` : 'Last level'}
        >
          &gt;
        </button>
      </div>
      
      <button className="resume-button" onClick={onStartLearning}>
        {totalAssignments > 0 ? 'Continue Learning' : 'Start Learning'}
      </button>
    </div>
  );
}

export default Dashboard;