import React from 'react';
import { AppBar, Toolbar, Typography, Button, Box, Avatar, Container } from '@mui/material';
import { useAuth } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';

const Navbar = () => {
  const { user, login, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <AppBar 
      position="sticky" 
      color="transparent" 
      elevation={0} 
      sx={{ 
        backgroundColor: '#ffffff', // Clean white background matching AutoSysDesign
        borderBottom: '1px solid #f1f5f9', // Soft divider
        zIndex: (theme) => theme.zIndex.drawer + 1
      }}
    >
      <Container maxWidth="xl">
        <Toolbar disableGutters sx={{ minHeight: '70px !important' }}>
          <Box 
            component={Link} 
            to="/" 
            sx={{ 
              display: 'flex', 
              alignItems: 'center', 
              textDecoration: 'none', 
              flexGrow: 1 
            }}
          >
            {/* Soft purple rounded badge */}
            <Box sx={{ 
              width: 14, 
              height: 14, 
              bgcolor: '#a855f7', // Brand purple
              mr: 1.5,
              borderRadius: '4px'
            }} />
            
            <Typography 
              variant="h5" 
              component="div" 
              sx={{ 
                fontWeight: 800, 
                letterSpacing: '-0.5px',
                fontFamily: '"Space Grotesk", sans-serif',
                color: '#0f172a', // Deep slate brand color
                display: 'flex',
                alignItems: 'center'
              }}
            >
              DeadCode<span style={{ color: '#a855f7', fontWeight: 800 }}>.scanner</span>
            </Typography>
          </Box>

          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            {user ? (
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2.5 }}>
                <Button 
                  onClick={() => navigate('/dashboard')}
                  sx={{ 
                    color: '#475569', // Slate gray
                    fontFamily: '"JetBrains Mono", monospace',
                    fontSize: '13px',
                    fontWeight: 700,
                    textTransform: 'none',
                    '&:hover': { color: '#a855f7', backgroundColor: 'transparent' }
                  }}
                >
                  Dashboard
                </Button>
                
                <Avatar 
                  alt={user.username} 
                  src={user.avatar_url} 
                  sx={{ 
                    width: 32, 
                    height: 32, 
                    borderRadius: '8px', 
                    border: '1px solid #e2e8f0'
                  }} 
                />
                
                <Button 
                  variant="outlined" 
                  size="small"
                  onClick={logout} 
                  sx={{ 
                    borderColor: '#ef4444',
                    color: '#ef4444',
                    fontFamily: '"JetBrains Mono", monospace',
                    fontSize: '11px',
                    px: 1.5,
                    py: 0.5,
                    borderRadius: '8px',
                    '&:hover': {
                      borderColor: '#ef4444',
                      backgroundColor: 'rgba(239, 68, 68, 0.05)',
                      color: '#ef4444'
                    }
                  }}
                >
                  Logout
                </Button>
              </Box>
            ) : (
              <Button 
                variant="outlined" 
                color="primary"
                onClick={login}
                sx={{ 
                  fontFamily: '"JetBrains Mono", monospace !important',
                  fontSize: '13px !important',
                  fontWeight: '700 !important',
                  px: '20px !important',
                  py: '8px !important',
                  textTransform: 'none',
                  borderColor: '#0f172a !important',
                  color: '#ffffff !important',
                  backgroundColor: '#0f172a !important', // Deep slate primary button
                  borderRadius: '10px !important', // Modern AutoSysDesign radius
                  transition: 'all 0.2s !important',
                  '&:hover': {
                    backgroundColor: '#1e293b !important',
                    borderColor: '#1e293b !important',
                  }
                }}
              >
                Connect GitHub
              </Button>
            )}
          </Box>
        </Toolbar>
      </Container>
    </AppBar>
  );
};

export default Navbar;
