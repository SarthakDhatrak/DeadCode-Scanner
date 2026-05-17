import React, { useState, useEffect } from 'react';
import { Typography, Box } from '@mui/material';

const TerminalText = ({ text }) => {
  const [displayedText, setDisplayedText] = useState('');
  
  useEffect(() => {
    setDisplayedText('');
    let i = 0;
    if (!text) return;
    
    const timer = setInterval(() => {
      setDisplayedText(prev => prev + text.charAt(i));
      i++;
      if (i >= text.length) {
        clearInterval(timer);
      }
    }, 15); // Fast ms per char

    return () => clearInterval(timer);
  }, [text]);

  return (
    <Box sx={{ 
      background: '#020617', // Deep slate-blue console backdrop
      p: 4, 
      borderRadius: '12px', // Beautifully rounded matching AutoSysDesign
      border: '1px solid #334155', // Slate border
      fontFamily: '"JetBrains Mono", monospace !important',
      position: 'relative'
    }}>
      {/* Sleek MacOS Dot Indicators */}
      <Box sx={{ display: 'flex', gap: 1, mb: 3, pb: 2, borderBottom: '1px solid #334155' }}>
        <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: '#ef4444' }} />
        <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: '#f59e0b' }} />
        <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: '#10b981' }} />
      </Box>
      <Typography 
        variant="body1" 
        sx={{ 
          color: '#cbd5e1 !important', // Elegant console light text
          fontFamily: '"JetBrains Mono", monospace !important',
          whiteSpace: 'pre-wrap',
          lineHeight: 1.8,
          fontSize: '13px',
          fontWeight: 400
        }}
      >
        {displayedText}
        <span style={{ color: '#8b5cf6', fontWeight: 800, animation: 'blink 1s step-end infinite' }}>_</span>
        <style>{`
          @keyframes blink {
            from, to { opacity: 1 }
            50% { opacity: 0 }
          }
        `}</style>
      </Typography>
    </Box>
  );
};

export default TerminalText;
