import React from 'react';

const AnimatedLogoTailwind: React.FC = () => {
  const logoText = "EcoPlus AI";
  
  return (
    <div className="flex items-center justify-center">
      <h1 className="text-4xl md:text-6xl font-bold text-green-600 select-none" 
          style={{ fontFamily: "'Dancing Script', cursive" }}>
        {logoText.split('').map((char, index) => (
          <span
            key={index}
            className="inline-block opacity-0 animate-bounce"
            style={{
              animationDelay: `${index * 100}ms`,
              animationDuration: '600ms',
              animationFillMode: 'forwards',
              animation: `letterAppear 0.6s ease-out ${index * 0.1}s forwards`
            }}
          >
            {char === ' ' ? '\u00A0' : char}
          </span>
        ))}
      </h1>
      
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Dancing+Script:wght@400;500;600;700&display=swap');
        
        @keyframes letterAppear {
          0% {
            opacity: 0;
            transform: translateY(20px) scale(0.8);
          }
          50% {
            transform: translateY(-5px) scale(1.1);
          }
          100% {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }
      `}</style>
    </div>
  );
};

export default AnimatedLogoTailwind;