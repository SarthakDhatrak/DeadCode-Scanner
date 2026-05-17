import React, { useEffect, useState } from 'react';
import { Container, Typography, Box, LinearProgress } from '@mui/material';
import Navbar from '../components/Navbar';
import GlassCard from '../components/GlassCard';
import { useParams, useNavigate } from 'react-router-dom';
import { scanAPI } from '../services/api';

const ScanningPage = () => {
  const { scanId } = useParams();
  const navigate = useNavigate();
  const [scan, setScan] = useState(null);
  const [logs, setLogs] = useState([]);

  useEffect(() => {
    let interval;
    
    const checkStatus = async () => {
      try {
        const data = await scanAPI.getScan(scanId);
        setScan(data);
        
        const newLogs = [];
        if (data.status === 'pending' || data.status === 'fetching') {
          newLogs.push('> Fetching repo tree...');
        }
        if (data.status === 'analyzing') {
          newLogs.push('> Fetching repo tree... [DONE]');
          newLogs.push('> Running static analysis...');
        }
        if (data.status === 'ai_review') {
          newLogs.push('> Fetching repo tree... [DONE]');
          newLogs.push('> Running static analysis... [DONE]');
          newLogs.push('> Scanning for vulnerabilities...');
          newLogs.push('> Sending to AI engine... [PROCESSING]');
        }
        setLogs(newLogs);

        if (data.status === 'complete') {
          clearInterval(interval);
          setTimeout(() => {
            navigate(`/report/${data.repo_owner}/${data.repo_name}`);
          }, 1000);
        } else if (data.status === 'failed') {
          clearInterval(interval);
          const errorMsg = data.ai_summary || 'Scan failed. Please try again.';
          setLogs(prev => [...prev, `> ERROR: ${errorMsg}`]);
        }
      } catch (error) {
        console.error("Error checking scan status", error);
      }
    };

    checkStatus();
    interval = setInterval(checkStatus, 3000); // Poll every 3s

    return () => clearInterval(interval);
  }, [scanId, navigate]);

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: '#f8fafc' }}>
      <Navbar />
      
      <Container maxWidth="md" sx={{ mt: 10, position: 'relative', zIndex: 1 }}>
        <GlassCard sx={{ p: 6 }}>
          
          <Typography 
            variant="h2" 
            sx={{ 
              mb: 1, 
              fontWeight: 800, 
              letterSpacing: '-0.5px', 
              fontFamily: '"Space Grotesk", sans-serif',
              color: '#0f172a'
            }}
          >
            Scanning {scan?.repo_name || 'Repository'}
          </Typography>
          
          <Typography 
            variant="body1" 
            sx={{ 
              mb: 5, 
              color: '#64748b', 
              fontFamily: '"Space Grotesk", sans-serif',
              fontSize: '15px' 
            }}
          >
            Auditing codebase tree. AI roast review will follow immediately...
          </Typography>

          {/* Terminal log window */}
          <Box sx={{ 
            bgcolor: '#020617', // Deep slate black
            p: 4, 
            borderRadius: '12px', 
            border: '1px solid #e2e8f0', // Clean slate border matching card
            textAlign: 'left',
            fontFamily: '"JetBrains Mono", monospace !important',
            minHeight: 240
          }}>
            {/* Window dot buttons */}
            <Box sx={{ display: 'flex', gap: 1, mb: 3.5, pb: 2, borderBottom: '1px solid #1e293b' }}>
              <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: '#ef4444' }} />
              <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: '#f59e0b' }} />
              <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: '#10b981' }} />
              <Typography 
                variant="caption" 
                sx={{ 
                  ml: 2, 
                  color: '#cbd5e1', 
                  fontWeight: 700, 
                  fontFamily: 'inherit',
                  fontSize: '11px',
                  textTransform: 'uppercase'
                }}
              >
                LIVE AUDIT CONSOLE
              </Typography>
            </Box>
            
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
              {logs.map((log, i) => {
                let color = '#cbd5e1'; 
                if (log.includes('[DONE]')) color = '#10b981'; // Success Green
                else if (log.includes('PROCESSING')) color = '#a855f7'; // Brand Purple active
                else if (log.includes('ERROR')) color = '#ef4444'; // Soft red error
                else if (log.startsWith('>')) color = '#a855f7'; // Purple CLI prefix
                
                return (
                  <Typography 
                    key={i} 
                    variant="body2" 
                    sx={{ 
                      fontFamily: '"JetBrains Mono", monospace !important', 
                      color: `${color} !important`, 
                      fontSize: '13px',
                      fontWeight: 400
                    }}
                  >
                    {log}
                  </Typography>
                );
              })}
            </Box>
            
            {/* Minimal thin progress bar */}
            {scan?.status !== 'complete' && scan?.status !== 'failed' && (
              <LinearProgress 
                sx={{ 
                  mt: 6, 
                  height: 3, 
                  bgcolor: '#1e293b', 
                  borderRadius: '2px',
                  '& .MuiLinearProgress-bar': { 
                    background: '#a855f7', // Brand Purple loader
                  } 
                }} 
              />
            )}
          </Box>
        </GlassCard>
      </Container>
    </Box>
  );
};

export default ScanningPage;
