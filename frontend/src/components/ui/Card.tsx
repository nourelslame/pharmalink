import React, { type HTMLAttributes } from 'react';
import { cn } from '../../utils/cn';
import { useCardTilt } from '../../hooks/useCardTilt';

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  tilt?: boolean;
}

export const Card: React.FC<CardProps> = ({ className, tilt = false, children, ...props }) => {
  const tiltProps = useCardTilt();
  
  return (
    <div
      ref={tilt ? tiltProps.ref : undefined}
      onMouseMove={tilt ? tiltProps.onMouseMove : undefined}
      onMouseLeave={tilt ? tiltProps.onMouseLeave : undefined}
      className={cn(
        'bg-surface-alt dark:bg-dark-card rounded-2xl p-6 transition-all duration-300',
        'border border-slate-200 dark:border-dark-border',
        'shadow-[0_1px_2px_rgba(0,0,0,0.04),0_4px_16px_rgba(0,0,0,0.08),0_12px_32px_rgba(0,0,0,0.06)]',
        tilt && 'will-change-transform',
        className
      )}
      style={{
        transition: 'transform 0.1s ease-out',
      }}
      {...props}
    >
      {children}
    </div>
  );
};
