import React, { useEffect, useState } from 'react';
import { Box, Typography, CircularProgress } from '@mui/material';

const ScoreGauge = ({ score, size = 120, label = 'Overall Score' }) => {
  const [displayScore, setDisplayScore] = useState(0);

  useEffect(() => {
    let start = 0;
    const end = parseInt(score, 10) || 0;
    if (start === end) return;

    let totalDuration = 1000; // Fast 1s animation
    let incrementTime = Math.max((totalDuration / (end || 1)), 15);

    let timer = setInterval(() => {
      start += 1;
      setDisplayScore(start);
      if (start >= end) {
        setDisplayScore(end);
        clearInterval(timer);
      }
    }, incrementTime);

    return () => clearInterval(timer);
  }, [score]);

  const getColor = (s) => {
    if (s >= 71) return '#10b981'; // Emerald Green matching AutoSysDesign success token
    if (s >= 41) return '#f59e0b'; // Amber warning
    return '#ef4444'; // Soft danger red
  };

  const color = getColor(score);

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
      <Box sx={{ position: 'relative', display: 'inline-flex' }}>
        <CircularProgress
          variant="determinate"
          value={100}
          size={size}
          thickness={4}
          sx={{ color: '#334155' }} // Slate track matching border configurations
        />
        <CircularProgress
          variant="determinate"
          value={displayScore}
          size={size}
          thickness={4}
          sx={{ 
            color,
            position: 'absolute',
            left: 0,
            '& .MuiCircularProgress-circle': { strokeLinecap: 'square' }
          }}
        />
        <Box
          sx={{
            top: 0,
            left: 0,
            bottom: 0,
            right: 0,
            position: 'absolute',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Typography 
            variant="h2" 
            component="div" 
            sx={{ 
              fontWeight: 800, 
              color: color, 
              fontFamily: '"JetBrains Mono", monospace !important',
              letterSpacing: '-1.5px'
            }}
          >
            {displayScore}
          </Typography>
        </Box>
      </Box>
      {label && (
        <Typography 
          variant="caption" 
          sx={{ 
            mt: 2, 
            textTransform: 'uppercase', 
            letterSpacing: '3px',
            color: '#cbd5e1',
            fontFamily: '"JetBrains Mono", monospace !important',
            fontWeight: 700,
            fontSize: '11px'
          }}
        >
          {label}
        </Typography>
      )}
    </Box>
  );
};

export default ScoreGauge;
