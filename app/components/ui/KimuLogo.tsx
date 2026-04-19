import * as React from "react";

interface KimuLogoProps extends React.SVGProps<SVGSVGElement> {
  color?: string; // Main body color
  eyeColor?: string; // Angry eyes color
  animated?: boolean;
}

export const KimuLogo: React.FC<KimuLogoProps> = ({
  color = "#ffffff", // New Default Black Body
  eyeColor = "#000000", // Keep Pure White for contrast
  className = "",
  animated = false,
  style,
  ...rest
}) => {
  return (
    <svg
      width="120"
      height="120"
      viewBox="0 0 256 256"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`${className} ${animated ? "animate-pulse transition-all duration-700" : ""}`}
      style={{ opacity: 1, ...(style as React.CSSProperties) }}
      {...rest}
    >
      {/* Ghost/Flame Body Path (Accurate to the uploaded image) */}
      <path
        d="M135 35 
           C 120 65, 125 90, 150 90 
           C 165 90, 180 75, 190 55 
           C 210 90, 225 135, 190 185 
           C 155 235, 80 230, 55 180 
           C 30 130, 75 65, 135 35 Z"
        fill={color}
        /* Stroke removed as black body on white background provides enough contrast, or change to white stroke for visibility */
        /* stroke="#FFFFFF" 
        strokeWidth="3" */
      />

      {/* Aggressive Slanted Eyes */}
      <g>
        {/* Left Eye */}
        <path
          d="M 75 140 Q 100 135 115 148 Q 95 158 75 140 Z"
          fill={eyeColor}
        />
        {/* Right Eye */}
        <path
          d="M 175 140 Q 150 135 135 148 Q 155 158 175 140 Z"
          fill={eyeColor}
        />
      </g>
    </svg>
  );
};

export default KimuLogo;