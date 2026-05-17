import React from 'react';
import { Box } from '@mui/material';

const GlassCard = ({ children, sx = {}, ...props }) => {
  return (
    <Box
      className="brutalist-panel"
      sx={{
        p: 3,
        backgroundColor: '#ffffff', // Clean white paper surface
        border: '1px solid #e2e8f0', // Clean slate border matching theme
        borderRadius: '12px', // Smooth modern rounding
        boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)', // Subtle card shadow
        transition: 'all 0.25s cubic-bezier(0.4, 0, 0.2, 1)',
        '&:hover': {
          boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.05)', // Subtle shadow lift on hover
          borderColor: '#cbd5e1', // Slate light hover border
          transform: 'translateY(-2px)'
        },
        ...sx
      }}
      {...props}
    >
      {children}
    </Box>
  );
};

export default GlassCard;
