import React, { useState } from 'react';
import { Box, Typography, Collapse, List, ListItem, IconButton } from '@mui/material';
import GlassCard from './GlassCard';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import KeyboardArrowUpIcon from '@mui/icons-material/KeyboardArrowUp';

const CategoryCard = ({ title, score, icon, findings }) => {
  const [expanded, setExpanded] = useState(false);

  const getScoreColor = (s) => {
    if (s >= 71) return '#10b981'; // Emerald Green
    if (s >= 41) return '#f59e0b'; // Amber warning
    return '#ef4444'; // Soft danger red
  };

  const getSeverityBadge = (severity) => {
    let bg = '#f1f5f9'; // Slate light badge background
    let text = '#64748b'; // Slate dark text
    let label = 'INFO';

    if (severity === 'critical') {
      bg = '#fee2e2'; // Light red
      text = '#b91c1c'; // Dark red
      label = 'CRITICAL';
    } else if (severity === 'warning') {
      bg = '#fef3c7'; // Light amber
      text = '#b45309'; // Dark amber
      label = 'WARNING';
    }

    return (
      <Box sx={{ 
        bgcolor: bg, 
        color: text, 
        fontFamily: '"JetBrains Mono", monospace !important',
        fontSize: '11px',
        fontWeight: 700,
        px: 1.5,
        py: 0.6,
        borderRadius: '6px', // Rounded badge corners matching theme
        letterSpacing: '0.5px',
        display: 'inline-block',
        textTransform: 'uppercase'
      }}>
        {label}
      </Box>
    );
  };

  return (
    <GlassCard sx={{ mb: 3, p: 3, bgcolor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '12px' }}>
      <Box 
        sx={{ display: 'flex', alignItems: 'center', cursor: 'pointer' }} 
        onClick={() => setExpanded(!expanded)}
      >
        <Box sx={{ 
          width: 40, 
          height: 40, 
          borderRadius: '8px', 
          bgcolor: '#f8fafc', // Clean slate-light backplate
          border: '1px solid #e2e8f0',
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'center',
          color: '#a855f7', // Brand purple
          mr: 2.5
        }}>
          {icon}
        </Box>
        
        <Box sx={{ flexGrow: 1 }}>
          <Typography variant="h5" sx={{ fontWeight: 800, color: '#0f172a', fontFamily: '"Space Grotesk", sans-serif', fontSize: '18px' }}>
            {title}
          </Typography>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2.5, mt: 1 }}>
            <Box sx={{ flexGrow: 1, height: 5, bgcolor: '#f1f5f9', borderRadius: '3px', overflow: 'hidden' }}>
              <Box sx={{ 
                width: `${score}%`, 
                height: '100%', 
                bgcolor: getScoreColor(score),
                transition: 'width 0.8s ease-out'
              }} />
            </Box>
            <Typography variant="body2" sx={{ fontWeight: 700, fontFamily: '"JetBrains Mono", monospace !important', fontSize: '13px', color: getScoreColor(score) }}>
              {score}/100
            </Typography>
          </Box>
        </Box>
        
        <Box sx={{ display: 'flex', alignItems: 'center', ml: 2 }}>
          <Typography variant="body2" sx={{ color: '#64748b', mr: 1, fontFamily: '"JetBrains Mono", monospace !important', fontSize: '13px' }}>
            {findings?.length || 0} issues
          </Typography>
          <IconButton size="small" sx={{ color: '#64748b' }}>
            {expanded ? <KeyboardArrowUpIcon /> : <KeyboardArrowDownIcon />}
          </IconButton>
        </Box>
      </Box>

      <Collapse in={expanded}>
        {findings && findings.length > 0 ? (
          <List sx={{ mt: 3, pt: 3, borderTop: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', gap: 2.5 }}>
            {findings.map((finding, idx) => (
              <ListItem 
                key={idx}
                alignItems="flex-start" 
                sx={{ 
                  p: 2.5,
                  borderRadius: '10px',
                  bgcolor: '#f8fafc', // Slate light backdrop for list items
                  border: '1px solid #e2e8f0',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 1.5
                }}
              >
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
                  <Typography variant="caption" sx={{ fontFamily: '"JetBrains Mono", monospace !important', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', fontSize: '11px' }}>
                    {finding.type.replace(/_/g, ' ')}
                  </Typography>
                  {getSeverityBadge(finding.severity)}
                </Box>
                
                <Typography variant="body2" sx={{ color: '#0f172a', fontFamily: '"Space Grotesk", sans-serif', fontSize: '15px', lineHeight: 1.6 }}>
                  {finding.message}
                </Typography>
                
                {finding.file && (
                  <Typography variant="caption" sx={{ fontFamily: '"JetBrains Mono", monospace !important', color: '#a855f7', bgcolor: '#ffffff', border: '1px solid #e2e8f0', px: 1.5, py: 0.5, borderRadius: '6px', display: 'inline-block', fontSize: '11px' }}>
                    {finding.file}{finding.line ? `:${finding.line}` : ''}
                  </Typography>
                )}
              </ListItem>
            ))}
          </List>
        ) : (
          <Typography variant="body2" sx={{ mt: 3, pt: 3, borderTop: '1px solid #e2e8f0', textAlign: 'center', fontStyle: 'normal', color: '#10b981', fontFamily: '"JetBrains Mono", monospace !important', fontSize: '13px' }}>
            No issues found! Amazing! 🎉
          </Typography>
        )}
      </Collapse>
    </GlassCard>
  );
};

export default CategoryCard;
