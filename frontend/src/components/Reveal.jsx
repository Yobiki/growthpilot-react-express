import React from 'react';
import { motion } from 'framer-motion';

export default function Reveal({ children, delay = 0, className = '', as = 'div' }) {
  const Component = motion[as] || motion.div;
  return (
    <Component
      className={`motion-reveal ${className}`.trim()}
      initial={{ opacity: 0, y: 30, filter: 'blur(4px)' }}
      whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
      viewport={{ once: true, amount: 0.16 }}
      transition={{ duration: 0.72, delay, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </Component>
  );
}
