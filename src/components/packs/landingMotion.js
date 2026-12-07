import { motion } from 'framer-motion';

export const MotionDiv = motion.div;

// Sections of a pack sales page fade in gently as they scroll into view
export const reveal = {
    initial: { opacity: 0, y: 24 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, margin: '-60px' },
    transition: { duration: 0.6, ease: 'easeOut' },
};
