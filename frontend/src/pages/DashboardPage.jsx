import React, { useEffect, useState } from 'react';
import { Container, Typography, Box, Grid, TextField, Button, CircularProgress, CardActionArea, Paper } from '@mui/material';
import Navbar from '../components/Navbar';
import GlassCard from '../components/GlassCard';
import { useAuth } from '../context/AuthContext';
import { scanAPI } from '../services/api';
import { useNavigate } from 'react-router-dom';

// Material Icons
import GitHubIcon from '@mui/icons-material/GitHub';
import SearchIcon from '@mui/icons-material/Search';
import StarIcon from '@mui/icons-material/Star';
import TerminalIcon from '@mui/icons-material/Terminal';
import HistoryIcon from '@mui/icons-material/History';
import BookmarkBorderIcon from '@mui/icons-material/BookmarkBorder';

const DashboardPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [repos, setRepos] = useState([]);
  const [scans, setScans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [customRepo, setCustomRepo] = useState('');
  const [triggering, setTriggering] = useState(false);

  // Automatic trigger helper for quick paste-and-go lander workflow
  useEffect(() => {
    if (!user) return;
    
    const pendingRepo = localStorage.getItem('pendingScanRepoUrl');
    if (pendingRepo) {
      localStorage.removeItem('pendingScanRepoUrl');
      handleScan(pendingRepo);
    }
  }, [user]);

  useEffect(() => {
    if (!user) return;
    
    const fetchData = async () => {
      try {
        const [reposData, scansData] = await Promise.all([
          scanAPI.listRepos(),
          scanAPI.getMyScans()
        ]);
        setRepos(reposData || []);
        setScans(scansData || []);
      } catch (error) {
        console.error("Failed to fetch data", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [user]);

  const handleScan = async (repoUrl) => {
    if (!repoUrl) return;
    setTriggering(true);
    try {
      const response = await scanAPI.triggerScan(repoUrl);
      navigate(`/scan/${response.scan_id}`);
    } catch (error) {
      console.error("Failed to trigger scan", error);
      alert("Failed to start scan. Ensure the repository is public and URL is valid.");
      setTriggering(false);
    }
  };

  const getLanguageBadgeColor = (lang) => {
    if (!lang) return { bg: '#f1f5f9', text: '#64748b' };
    const l = lang.toLowerCase();
    if (l === 'javascript' || l === 'js') return { bg: '#fef9c3', text: '#854d0e' }; // Yellow
    if (l === 'typescript' || l === 'ts') return { bg: '#dbeafe', text: '#1e40af' }; // Blue
    if (l === 'python') return { bg: '#dcfce7', text: '#166534' }; // Green
    if (l === 'go') return { bg: '#e0f2fe', text: '#0369a1' }; // Sky
    if (l === 'java') return { bg: '#fee2e2', text: '#991b1b' }; // Red
    return { bg: '#f3e8ff', text: '#6b21a8' }; // Purple
  };

  const getStatusBadge = (status) => {
    let bg = '#f1f5f9';
    let text = '#64748b';
    if (status === 'complete') {
      bg = '#d1fae5';
      text = '#065f46';
    } else if (status === 'failed') {
      bg = '#fee2e2';
      text = '#991b1b';
    } else if (status === 'scanning' || status === 'pending') {
      bg = '#fef3c7';
      text = '#92400e';
    }

    return (
      <Box sx={{ 
        bgcolor: bg, 
        color: text, 
        px: 1.5, 
        py: 0.6, 
        borderRadius: '8px', 
        display: 'inline-flex',
        alignItems: 'center',
        gap: 1
      }}>
        <Box sx={{ 
          width: 6, 
          height: 6, 
          borderRadius: '50%', 
          bgcolor: text,
          animation: (status === 'scanning' || status === 'pending') ? 'pulse 2s infinite' : 'none' 
        }} />
        <Typography 
          variant="caption" 
          sx={{ 
            fontWeight: 700, 
            fontFamily: '"JetBrains Mono", monospace',
            textTransform: 'uppercase',
            fontSize: '10px',
            letterSpacing: '0.5px'
          }}
        >
          {status}
        </Typography>
      </Box>
    );
  };

  if (!user) return null;

  return (
    <Box sx={{ minHeight: '100vh', background: 'linear-gradient(135deg, #fcebfa 0%, #fae8fc 50%, #e2dcfc 100%)', display: 'flex', flexDirection: 'column' }}>
      <Navbar />
      
      <Container maxWidth="xl" sx={{ mt: 6, mb: 10, flexGrow: 1 }}>
        
        {/* Workspace Greeting Card */}
        <Paper 
          elevation={0}
          sx={{ 
            p: 4.5, 
            mb: 6, 
            borderRadius: '16px', 
            bgcolor: '#ffffff',
            border: '1px solid #e2e8f0',
            boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)',
            display: 'flex',
            flexDirection: 'column',
            position: 'relative',
            overflow: 'hidden'
          }}
        >
          {/* Subtle background abstract shape */}
          <Box sx={{ 
            position: 'absolute', 
            top: -20, 
            right: -20, 
            width: 140, 
            height: 140, 
            borderRadius: '50%', 
            background: 'radial-gradient(circle, rgba(168, 85, 247, 0.15) 0%, rgba(168, 85, 247, 0) 70%)'
          }} />

          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 1.5 }}>
            <Box sx={{ width: 8, height: 8, bgcolor: '#a855f7', borderRadius: '50%', animation: 'pulseOrb 2s infinite ease-in-out' }} />
            <Typography 
              variant="h2" 
              sx={{ 
                fontWeight: 800, 
                letterSpacing: '-1px', 
                fontFamily: '"Space Grotesk", sans-serif',
                color: '#0f172a',
                fontSize: { xs: '28px', md: '36px' }
              }}
            >
              Workspace Console: {user.username}
            </Typography>
          </Box>
          <Typography 
            variant="body1" 
            sx={{ 
              color: '#64748b', 
              fontFamily: '"Space Grotesk", sans-serif',
              fontSize: '15px',
              maxWidth: '600px'
            }}
          >
            Review active repositories, scan new branches, and inspect progressive AI verdicts regarding architectural code quality.
          </Typography>
        </Paper>

        <Grid container spacing={6}>
          {/* Left Column: Repository Scanner Controls */}
          <Grid item xs={12} md={8}>
            
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 3 }}>
              <TerminalIcon sx={{ color: '#0f172a' }} />
              <Typography 
                variant="h3" 
                sx={{ 
                  fontWeight: 800, 
                  letterSpacing: '-0.5px', 
                  fontFamily: '"Space Grotesk", sans-serif',
                  color: '#0f172a',
                  fontSize: '22px'
                }}
              >
                Scan repository target
              </Typography>
            </Box>
            
            {/* Custom URL scan input */}
            <GlassCard sx={{ mb: 6, p: 2.5, display: 'flex', gap: 2, alignItems: 'center' }}>
              <TextField 
                fullWidth 
                placeholder="Paste public GitHub repository URL (e.g. https://github.com/owner/repo)" 
                variant="outlined" 
                value={customRepo}
                onChange={(e) => setCustomRepo(e.target.value)}
                InputProps={{
                  startAdornment: <SearchIcon sx={{ color: '#94a3b8', mr: 1.5 }} />
                }}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    bgcolor: '#f8fafc',
                    borderRadius: '10px',
                    '& fieldset': {
                      borderColor: '#e2e8f0',
                    },
                    '&:hover fieldset': {
                      borderColor: '#cbd5e1',
                    },
                    '&.Mui-focused fieldset': {
                      borderColor: '#a855f7',
                    },
                    '& input': {
                      fontFamily: '"JetBrains Mono", monospace',
                      fontSize: '13px',
                      color: '#0f172a'
                    }
                  }
                }}
              />
              <Button 
                variant="contained" 
                onClick={() => handleScan(customRepo)}
                disabled={!customRepo || triggering}
                sx={{ 
                  minWidth: 160, 
                  py: 1.8, 
                  bgcolor: '#0f172a !important', 
                  color: '#ffffff !important',
                  fontWeight: 800,
                  fontSize: '14px',
                  textTransform: 'none',
                  fontFamily: '"Space Grotesk", sans-serif',
                  borderRadius: '10px',
                  '&:hover': {
                    bgcolor: '#1e293b !important',
                  },
                  '&:disabled': {
                    bgcolor: '#f1f5f9 !important',
                    color: '#94a3b8 !important'
                  }
                }}
              >
                {triggering ? <CircularProgress size={20} color="inherit" /> : 'Launch Scanner'}
              </Button>
            </GlassCard>

            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 3 }}>
              <GitHubIcon sx={{ color: '#0f172a' }} />
              <Typography 
                variant="h3" 
                sx={{ 
                  fontWeight: 800, 
                  letterSpacing: '-0.5px', 
                  fontFamily: '"Space Grotesk", sans-serif',
                  color: '#0f172a',
                  fontSize: '22px'
                }}
              >
                Your active GitHub repositories
              </Typography>
            </Box>
            
            {loading ? (
              <Box sx={{ display: 'flex', justifyContent: 'center', p: 8 }}>
                <CircularProgress sx={{ color: '#a855f7' }} />
              </Box>
            ) : repos.length === 0 ? (
              <GlassCard sx={{ p: 6, textAlign: 'center' }}>
                <Typography sx={{ fontStyle: 'italic', fontSize: '14.5px', color: '#64748b', fontFamily: '"Space Grotesk", sans-serif' }}>
                  No repositories found. Ensure your GitHub account is linked.
                </Typography>
              </GlassCard>
            ) : (
              <Grid container spacing={3}>
                {repos.map(repo => (
                  <Grid item xs={12} sm={6} key={repo.id}>
                    <GlassCard sx={{ p: 0, height: '100%', overflow: 'hidden' }}>
                      <CardActionArea 
                        onClick={() => handleScan(repo.html_url)}
                        sx={{ 
                          p: 3, 
                          height: '100%', 
                          display: 'flex', 
                          flexDirection: 'column', 
                          alignItems: 'flex-start', 
                          borderRadius: '12px',
                          bgcolor: '#ffffff'
                        }}
                      >
                        <Box sx={{ display: 'flex', alignItems: 'center', mb: 1.5, width: '100%' }}>
                          <GitHubIcon fontSize="small" sx={{ color: '#64748b', mr: 1.2 }} />
                          <Typography variant="h5" sx={{ fontSize: '16.5px', fontWeight: 800, color: '#0f172a', wordBreak: 'break-all', fontFamily: '"Space Grotesk", sans-serif', flexGrow: 1 }}>
                            {repo.name}
                          </Typography>
                        </Box>
                        
                        {repo.description ? (
                          <Typography variant="body2" sx={{ mb: 3.5, color: '#64748b', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden', fontSize: '13.5px', fontFamily: '"Space Grotesk", sans-serif', lineHeight: 1.5 }}>
                            {repo.description}
                          </Typography>
                        ) : (
                          <Typography variant="body2" sx={{ mb: 3.5, color: '#94a3b8', fontStyle: 'italic', fontSize: '13px', fontFamily: '"Space Grotesk", sans-serif' }}>
                            No repository description provided.
                          </Typography>
                        )}
                        
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%', mt: 'auto', pt: 2, borderTop: '1px solid #f1f5f9' }}>
                          {(() => {
                            const badge = getLanguageBadgeColor(repo.language);
                            return (
                              <Box sx={{ 
                                bgcolor: badge.bg, 
                                color: badge.text, 
                                px: 1.5, 
                                py: 0.5, 
                                borderRadius: '6px',
                                fontFamily: '"JetBrains Mono", monospace',
                                fontSize: '10.5px',
                                fontWeight: 700,
                                textTransform: 'uppercase'
                              }}>
                                {repo.language || 'Codebase'}
                              </Box>
                            );
                          })()}
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                            <StarIcon fontSize="small" sx={{ color: '#f59e0b', width: 16, height: 16 }} />
                            <Typography variant="caption" sx={{ color: '#64748b', fontFamily: '"JetBrains Mono", monospace', fontSize: '11px', fontWeight: 600 }}>
                              {repo.stargazers_count}
                            </Typography>
                          </Box>
                        </Box>
                      </CardActionArea>
                    </GlassCard>
                  </Grid>
                ))}
              </Grid>
            )}
          </Grid>
          
          {/* Right Column: Historical runs listing */}
          <Grid item xs={12} md={4}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 3 }}>
              <HistoryIcon sx={{ color: '#0f172a' }} />
              <Typography 
                variant="h3" 
                sx={{ 
                  fontWeight: 800, 
                  letterSpacing: '-0.5px', 
                  fontFamily: '"Space Grotesk", sans-serif',
                  color: '#0f172a',
                  fontSize: '22px'
                }}
              >
                Scan history
              </Typography>
            </Box>
            
            {loading ? (
              <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
                <CircularProgress sx={{ color: '#a855f7' }} />
              </Box>
            ) : scans.length === 0 ? (
              <GlassCard sx={{ p: 4, textAlign: 'center', bgcolor: '#ffffff' }}>
                <BookmarkBorderIcon sx={{ color: '#cbd5e1', fontSize: '32px', mb: 1.5 }} />
                <Typography sx={{ fontStyle: 'italic', fontSize: '14px', color: '#64748b', fontFamily: '"Space Grotesk", sans-serif' }}>
                  No scans executed yet.
                </Typography>
              </GlassCard>
            ) : (
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
                {scans.slice(0, 10).map(scan => (
                  <GlassCard key={scan.id} sx={{ p: 2.8, display: 'flex', flexDirection: 'column', gap: 2, bgcolor: '#ffffff' }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                      <Typography variant="h6" sx={{ fontWeight: 800, color: '#0f172a', wordBreak: 'break-all', pr: 1.5, fontFamily: '"Space Grotesk", sans-serif', fontSize: '15.5px', lineHeight: 1.3 }}>
                        {scan.repo_name}
                      </Typography>
                      
                      {scan.status === 'complete' && scan.overall_score !== undefined && (
                        <Box sx={{ 
                          px: 1.5, 
                          py: 0.6, 
                          borderRadius: '8px', 
                          backgroundColor: scan.overall_score >= 71 ? 'rgba(16, 185, 129, 0.1)' : scan.overall_score >= 41 ? 'rgba(245, 166, 35, 0.1)' : 'rgba(239, 68, 68, 0.1)',
                          border: `1px solid ${scan.overall_score >= 71 ? '#10b981' : scan.overall_score >= 41 ? '#f59e0b' : '#ef4444'}`
                        }}>
                          <Typography variant="caption" sx={{ 
                            fontWeight: 800, 
                            fontFamily: '"JetBrains Mono", monospace',
                            fontSize: '11px',
                            color: scan.overall_score >= 71 ? '#10b981' : scan.overall_score >= 41 ? '#f59e0b' : '#ef4444' 
                          }}>
                            {scan.overall_score}
                          </Typography>
                        </Box>
                      )}
                    </Box>
                    
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: 0.5, pt: 1.5, borderTop: '1px solid #f1f5f9' }}>
                      {getStatusBadge(scan.status)}
                      
                      {scan.status === 'complete' ? (
                        <Button 
                          variant="outlined" 
                          size="small" 
                          onClick={() => navigate(`/report/${scan.repo_owner}/${scan.repo_name}`)}
                          sx={{ 
                            py: 0.6, 
                            px: 2, 
                            fontSize: '11px', 
                            fontWeight: 700,
                            textTransform: 'none',
                            borderRadius: '20px',
                            borderColor: '#cbd5e1 !important',
                            color: '#475569 !important',
                            fontFamily: '"JetBrains Mono", monospace',
                            '&:hover': {
                              borderColor: '#a855f7 !important',
                              color: '#a855f7 !important',
                              bgcolor: 'rgba(168, 85, 247, 0.05)'
                            }
                          }}
                        >
                          View Report
                        </Button>
                      ) : scan.status !== 'failed' ? (
                        <Button 
                          variant="outlined" 
                          size="small" 
                          onClick={() => navigate(`/scan/${scan.id}`)}
                          sx={{ 
                            py: 0.6, 
                            px: 2, 
                            fontSize: '11px', 
                            fontWeight: 700,
                            textTransform: 'none',
                            borderRadius: '20px',
                            borderColor: '#cbd5e1 !important',
                            color: '#475569 !important',
                            fontFamily: '"JetBrains Mono", monospace',
                            '&:hover': {
                              borderColor: '#a855f7 !important',
                              color: '#a855f7 !important',
                              bgcolor: 'rgba(168, 85, 247, 0.05)'
                            }
                          }}
                        >
                          View Status
                        </Button>
                      ) : null}
                    </Box>
                  </GlassCard>
                ))}
              </Box>
            )}
          </Grid>
        </Grid>
      </Container>
    </Box>
  );
};

export default DashboardPage;
