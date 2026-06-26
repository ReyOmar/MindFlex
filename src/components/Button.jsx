import { motion } from 'framer-motion';

/**
 * Styled button with multiple variants and optional glow effects.
 */
export default function Button({
  children,
  onClick,
  variant = 'primary',
  color = '#a855f7',
  size = 'md',
  disabled = false,
  fullWidth = false,
  className = '',
  ...props
}) {
  const sizeClasses = {
    sm: 'px-4 py-2 text-sm',
    md: 'px-6 py-3 text-base',
    lg: 'px-8 py-4 text-lg',
  };

  const baseClasses = `
    font-semibold rounded-xl transition-all duration-200
    flex items-center justify-center gap-2
    ${sizeClasses[size]}
    ${fullWidth ? 'w-full' : ''}
    ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
  `;

  const variantStyles = {
    primary: {
      backgroundColor: color,
      color: '#fff',
    },
    outline: {
      backgroundColor: 'transparent',
      border: `2px solid ${color}`,
      color: color,
    },
    ghost: {
      backgroundColor: 'transparent',
      color: color,
    },
  };

  return (
    <motion.button
      className={`${baseClasses} ${className}`}
      style={variantStyles[variant]}
      onClick={disabled ? undefined : onClick}
      whileHover={disabled ? {} : { scale: 1.03, filter: 'brightness(1.15)' }}
      whileTap={disabled ? {} : { scale: 0.97 }}
      disabled={disabled}
      {...props}
    >
      {children}
    </motion.button>
  );
}
