import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { cn } from '../../lib/utils';

export const FlipWords = ({ words, duration = 2800, className }) => {
  const [currentWord, setCurrentWord] = useState(words[0]);

  const startAnimation = useCallback(() => {
    setCurrentWord((prevWord) => {
      const nextIndex = (words.indexOf(prevWord) + 1) % words.length;
      return words[nextIndex];
    });
  }, [words]);

  useEffect(() => {
    const timer = setInterval(() => {
      startAnimation();
    }, duration);
    return () => clearInterval(timer);
  }, [duration, startAnimation]);

  return (
    <span className="inline-block relative overflow-hidden align-bottom min-w-[280px] sm:min-w-[380px] text-center">
      <AnimatePresence mode="wait">
        <motion.span
          key={currentWord}
          initial={{ opacity: 0, y: 20, filter: 'blur(6px)' }}
          animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          exit={{ opacity: 0, y: -20, filter: 'blur(6px)' }}
          transition={{
            duration: 0.45,
            ease: [0.22, 1, 0.36, 1], // Apple-style smooth cubic bezier
          }}
          className={cn('inline-block whitespace-nowrap', className)}
        >
          {currentWord}
        </motion.span>
      </AnimatePresence>
    </span>
  );
};

export default FlipWords;
