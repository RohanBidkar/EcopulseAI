import React from 'react';

const AnimatedLogo: React.FC = () => {
  const logoText = "EcoPlus AI";
  
  return (
    <div className="flex items-center justify-center">
      <h1 className="text-4xl md:text-6xl font-bold text-green-600 select-none">
        {logoText.split('').map((char, index) => (
          <span
            key={index}
            className="inline-block animate-letter-appear cursive-font"
            style={{
              animationDelay: `${index * 0.1}s`,
              opacity: 0,
              animationFillMode: 'forwards'
            }}
          >
            {char === ' ' ? '\u00A0' : char}
          </span>
        ))}
      </h1>
      
      <style jsx>{`
        @import url('https://fonts.googleapis.com/css2?family=Dancing+Script:wght@400;500;600;700&display=swap');
        
        .cursive-font {
          font-family: 'Dancing Script', cursive;
          font-weight: 600;
        }
        
        @keyframes letter-appear {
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
        
        .animate-letter-appear {
          animation: letter-appear 0.6s ease-out;
        }
      `}</style>
    </div>
  );
};

export default AnimatedLogo;