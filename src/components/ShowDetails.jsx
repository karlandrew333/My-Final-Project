import React, { useState } from 'react';
import { useSelector } from 'react-redux';
import Venue from './Venue';
import Equipment from './Equipment';
import Meal from './Meal';
import TotalCost from './TotalCost';
import './RoomSelection.css';

const ShowDetails = () => {
  const [activePanel, setActivePanel] = useState('venue');
  const venue = useSelector((state) => state.venue);
  const equipment = useSelector((state) => state.av);
  const meals = useSelector((state) => state.meals);

  const handleNext = (current) => {
    const transitions = {
      venue: 'equipment',
      equipment: 'meals',
      meals: 'summary'
    };
    setActivePanel(transitions[current]);
  };

  const handleBack = (current) => {
    const transitions = {
      equipment: 'venue',
      meals: 'equipment',
      summary: 'meals'
    };
    setActivePanel(transitions[current]);
  };

  return (
    <div className="room-selection">
      <h1>Conference Expense Planner</h1>
      
      <div className={`panel ${activePanel === 'venue' ? 'active' : ''}`}>
        <h2>Step 1: Select Venue</h2>
        <Venue />
        {venue.selected && (
          <button className="next-button" onClick={() => handleNext('venue')}>
            Next: Select Equipment
          </button>
        )}
      </div>

      <div className={`panel ${activePanel === 'equipment' ? 'active' : ''}`}>
        <h2>Step 2: Select Equipment</h2>
        <Equipment />
        <div className="navigation-buttons">
          <button className="back-button" onClick={() => handleBack('equipment')}>
            Back to Venue
          </button>
          {equipment.items.length > 0 && (
            <button className="next-button" onClick={() => handleNext('equipment')}>
              Next: Select Meals
            </button>
          )}
        </div>
      </div>

      <div className={`panel ${activePanel === 'meals' ? 'active' : ''}`}>
        <h2>Step 3: Select Meals</h2>
        <Meal />
        <div className="navigation-buttons">
          <button className="back-button" onClick={() => handleBack('meals')}>
            Back to Equipment
          </button>
          {meals.items.length > 0 && (
            <button className="next-button" onClick={() => handleNext('meals')}>
              View Summary
            </button>
          )}
        </div>
      </div>

      <div className={`panel ${activePanel === 'summary' ? 'active' : ''}`}>
        <h2>Summary</h2>
        <TotalCost />
        <div className="navigation-buttons">
          <button className="back-button" onClick={() => handleBack('summary')}>
            Back to Meals
          </button>
        </div>
      </div>
    </div>
  );
};

export default ShowDetails;