import React from 'react';

const EcoPlusLogo: React.FC = () => {
  const logoText = "EcoPulse AI";
  
  return (
    <div className="flex items-center justify-center">
      <h1 className="text-4xl md:text-6xl font-bold text-green-600 select-none cursive-font">
        {logoText.split('').map((char, index) => (
          <span
            key={index}
            className="inline-block opacity-0 animate-letter-appear"
            style={{
              animationDelay: `${index * 0.1}s`
            }}
          >
            {char === ' ' ? '\u00A0' : char}
          </span>
        ))}
      </h1>
    </div>
  );
};

export default EcoPlusLogo;