import React, { useState, useEffect } from 'react';

const ResponsiveFlightRoute = () => {
  const [rectangleCount, setRectangleCount] = useState(3);

  useEffect(() => {
    const handleResize = () => {
      const width = window.innerWidth;
      if (width < 600) setRectangleCount(1);
      else if (width < 900) setRectangleCount(2);
      else if (width < 1200) setRectangleCount(3);
      else setRectangleCount(4);
    };

    window.addEventListener('resize', handleResize);
    handleResize();

    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const renderRectangles = () => {
    return Array(rectangleCount).fill().map((_, index) => (
      <div key={index} className="route-rectangle" />
    ));
  };

  return (
    <div className="vuelo-ruta responsive-flight-route">
      <img src="/icons/flight_takeoff.svg" alt="Takeoff" className="flight-icon takeoff-icon" />
      <div className="route-container">
        {renderRectangles()}
        <img src="/icons/flight.svg" alt="Flight" className="flight-icon" />
        {renderRectangles()}
      </div>
      <img src="/icons/flight_land.svg" alt="Landing" className="flight-icon landing-icon" />
    </div>
  );
};

export default ResponsiveFlightRoute;