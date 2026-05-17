import React, { useState } from 'react';
import { Container, Box, Typography, Button, TextField, Paper, IconButton } from '@mui/material';
import Navbar from '../components/Navbar';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { scanAPI } from '../services/api';

// Material Icons & Icons matching AutoSysDesign
import LanguageOutlinedIcon from '@mui/icons-material/LanguageOutlined';
import HelpOutlineOutlinedIcon from '@mui/icons-material/HelpOutlineOutlined';
import SecurityIcon from '@mui/icons-material/Security';
import DeleteSweepIcon from '@mui/icons-material/DeleteSweep';
import BuildCircleIcon from '@mui/icons-material/BuildCircle';

// Suggestion card matching AutoSysDesign styled Horizontal Paper layout
function SuggestionCard({ icon, title, desc, onClick }) {
  return (
    <Paper 
      elevation={0} 
      onClick={onClick}
      sx={{ 
        p: 2.5, 
        borderRadius: '16px', 
        height: '100%', 
        border: '1px solid #f1f5f9', 
        bgcolor: '#ffffff',
        cursor: 'pointer', 
        transition: 'all 0.25s cubic-bezier(0.4, 0, 0.2, 1)', 
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'flex-start',
        '&:hover': { 
          bgcolor: '#ffffff', 
          borderColor: '#e2e8f0', 
          transform: 'translateY(-2px)',
          boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.04), 0 4px 6px -4px rgba(0, 0, 0, 0.04)'
        } 
      }}
    >
      <Box sx={{ color: '#a855f7', mb: 1.5, display: 'flex', alignItems: 'center' }}>
        {icon}
      </Box>
      <Typography variant="body2" sx={{ fontWeight: 700, mb: 1, color: '#0f172a', fontFamily: '"Space Grotesk", sans-serif', fontSize: '14.5px' }}>
        {title}
      </Typography>
      <Typography variant="caption" sx={{ color: '#64748b', lineHeight: 1.4, display: 'block', fontFamily: '"Space Grotesk", sans-serif', fontSize: '12px' }}>
        {desc}
      </Typography>
    </Paper>
  );
}

export default function LandingPage() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const [repoUrl, setRepoUrl] = useState('');
  const [loading, setLoading] = useState(false);

  const handleAudit = async (e) => {
    if (e) e.preventDefault();
    if (!repoUrl.trim()) return;

    if (user) {
      setLoading(true);
      try {
        const response = await scanAPI.triggerScan(repoUrl);
        navigate(`/scan/${response.scan_id}`);
      } catch (error) {
        console.error("Failed to start scan", error);
        alert("Failed to start scan. Please check if the repository is public and the URL is valid.");
        setLoading(false);
      }
    } else {
      // Save pending scan and prompt login
      localStorage.setItem('pendingScanRepoUrl', repoUrl.trim());
      login();
    }
  };

  const selectSuggestion = (url) => {
    setRepoUrl(url);
  };

  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      {/* Top Navbar */}
      <Navbar />

      {/* Main Core Assistant Content Container (Horizontally Centered, No Cards, Pure Sleek Gradient Style) */}
      <Box sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column', minHeight: 0, justifyContent: 'center' }}>
        <Container maxWidth="md" sx={{ px: { xs: 2.5, sm: 4 }, py: { xs: 4, md: 8 }, display: 'flex', flexDirection: 'column', alignItems: 'center', m: 'auto' }}>
          
          {/* Symmetrical Pulsing Gradient Orb */}
          <Box className="gradient-orb" sx={{ mb: 3 }} />

          {/* Assistant Greetings */}
          <Typography 
            variant="h5" 
            sx={{ 
              fontWeight: 400, 
              color: '#a855f7', 
              mb: 1, 
              textAlign: 'center',
              fontFamily: '"Space Grotesk", sans-serif',
              fontSize: '18px'
            }}
          >
            Hello, Developer
          </Typography>

          <Typography 
            variant="h4" 
            sx={{ 
              fontWeight: 800, 
              color: '#0f172a', 
              textAlign: 'center', 
              letterSpacing: '-1px', 
              mb: 5.5,
              fontFamily: '"Space Grotesk", sans-serif',
              fontSize: { xs: '26px', sm: '36px' },
              lineHeight: 1.1,
              maxWidth: '540px'
            }}
          >
            Ready to audit your repository?
          </Typography>

          {/* Central Lookup Form Box */}
          <Box 
            component="form" 
            onSubmit={handleAudit} 
            sx={{ 
              width: '100%', 
              maxWidth: '680px', 
              position: 'relative', 
              mb: 4.5,
              boxShadow: '0 8px 30px -10px rgba(168, 85, 247, 0.1)'
            }}
          >
            <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, gap: 1.5 }}>
              <TextField
                fullWidth
                placeholder="Enter public GitHub repository URL..."
                value={repoUrl}
                onChange={(e) => setRepoUrl(e.target.value)}
                disabled={loading}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    bgcolor: '#ffffff', // Clean white search surface
                    borderRadius: '12px',
                    px: 1,
                    '& fieldset': {
                      borderColor: '#e2e8f0',
                    },
                    '&:hover fieldset': {
                      borderColor: '#cbd5e1',
                    },
                    '&.Mui-focused fieldset': {
                      borderColor: '#a855f7', // Glowing brand purple focus
                      boxShadow: '0 0 0 3px rgba(168, 85, 247, 0.1)',
                    },
                    '& input': {
                      color: '#0f172a',
                      fontFamily: '"JetBrains Mono", monospace',
                      fontSize: '13.5px',
                      py: 2
                    }
                  }
                }}
              />
              <Button 
                type="submit"
                variant="contained"
                disabled={loading || !repoUrl.trim()}
                sx={{ 
                  bgcolor: '#0f172a !important', // Contained slate-black primary action
                  color: '#ffffff !important',
                  fontWeight: 800,
                  px: 4.5,
                  py: { xs: 1.8, sm: 0 },
                  borderRadius: '12px',
                  fontSize: '14.5px',
                  fontFamily: '"Space Grotesk", sans-serif',
                  whiteSpace: 'nowrap',
                  textTransform: 'none',
                  '&:hover': {
                    bgcolor: '#1e293b !important',
                  },
                  '&:disabled': {
                    bgcolor: '#f1f5f9 !important',
                    color: '#94a3b8 !important'
                  }
                }}
              >
                {loading ? 'Analyzing...' : 'Audit Codebase'}
              </Button>
            </Box>
          </Box>

          {/* Quick Suggestions Cards Forced to Symmetrical Rows */}
          <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, gap: 2, width: '100%', maxWidth: '680px' }}>
            <Box sx={{ flex: 1 }}>
              <SuggestionCard 
                icon={<SecurityIcon fontSize="small" />} 
                title="Audit react repository" 
                desc="Run a comprehensive AST static security scan on React."
                onClick={() => selectSuggestion('https://github.com/facebook/react')}
              />
            </Box>
            <Box sx={{ flex: 1 }}>
              <SuggestionCard 
                icon={<DeleteSweepIcon fontSize="small" />} 
                title="Audit django code" 
                desc="Check Django settings for wildcard scope issues and dead files."
                onClick={() => selectSuggestion('https://github.com/django/django')}
              />
            </Box>
            <Box sx={{ flex: 1 }}>
              <SuggestionCard 
                icon={<BuildCircleIcon fontSize="small" />} 
                title="AI Roast Verdict" 
                desc="Receive a savage constructive verdict on legacy modules."
                onClick={() => selectSuggestion('https://github.com/vuejs/core')}
              />
            </Box>
          </Box>

        </Container>
      </Box>

      {/* Frozen Footer Box Matching AutoSysDesign Style */}
      <Box sx={{ flexShrink: 0, pt: 1, pb: 2.5, width: '100%', maxWidth: '680px', mx: 'auto', px: 2.5, position: 'relative', zIndex: 10 }}>
        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', py: 1.5, position: 'relative' }}>
          <Typography variant="caption" sx={{ color: '#64748b', fontFamily: '"Space Grotesk", sans-serif', fontSize: '12px', textAlign: 'center', textTransform: 'lowercase' }}>
            powered by <span style={{ color: '#a855f7', fontWeight: 700 }}>zuggu group</span>
          </Typography>
          <Box sx={{ position: 'absolute', right: 0, display: 'flex', gap: 1 }}>
            <IconButton size="small" sx={{ border: '1px solid #e2e8f0', bgcolor: '#ffffff', '&:hover': { bgcolor: '#f8fafc' } }}>
              <LanguageOutlinedIcon fontSize="small" sx={{ color: '#64748b' }} />
            </IconButton>
            <IconButton size="small" sx={{ border: '1px solid #e2e8f0', bgcolor: '#ffffff', '&:hover': { bgcolor: '#f8fafc' } }}>
              <HelpOutlineOutlinedIcon fontSize="small" sx={{ color: '#64748b' }} />
            </IconButton>
          </Box>
        </Box>
      </Box>
    </Box>
  );
}
