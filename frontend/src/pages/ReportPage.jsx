import React, { useEffect, useState } from 'react';
import { Container, Typography, Box, Grid, CircularProgress, Button } from '@mui/material';
import Navbar from '../components/Navbar';
import GlassCard from '../components/GlassCard';
import CategoryCard from '../components/CategoryCard';
import { useParams } from 'react-router-dom';
import { reportAPI } from '../services/api';
import SecurityIcon from '@mui/icons-material/Security';
import DeleteSweepIcon from '@mui/icons-material/DeleteSweep';
import ArchitectureIcon from '@mui/icons-material/Architecture';
import BuildCircleIcon from '@mui/icons-material/BuildCircle';

const ReportPage = () => {
  const { owner, repo } = useParams();
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchReport = async () => {
      try {
        const data = await reportAPI.getPublicReport(owner, repo);
        setReport(data);
      } catch (error) {
        console.error("Failed to fetch report", error);
      } finally {
        setLoading(false);
      }
    };
    fetchReport();
  }, [owner, repo]);

  if (loading) {
    return (
      <Box sx={{ minHeight: '100vh', bgcolor: '#f8fafc' }}>
        <Navbar />
        <Box sx={{ display: 'flex', justifyContent: 'center', mt: 20 }}>
          <CircularProgress sx={{ color: '#a855f7' }} />
        </Box>
      </Box>
    );
  }

  if (!report) {
    return (
      <Box sx={{ minHeight: '100vh', bgcolor: '#f8fafc' }}>
        <Navbar />
        <Container sx={{ mt: 10, textAlign: 'center' }}>
          <Typography variant="h2" sx={{ color: '#ef4444', fontFamily: '"Space Grotesk", sans-serif', fontWeight: 800 }}>
            Report Not Found
          </Typography>
          <Typography sx={{ mt: 2, color: '#64748b', fontFamily: '"Space Grotesk", sans-serif' }}>
            This repository scan may have failed or does not exist.
          </Typography>
        </Container>
      </Box>
    );
  }

  const shareText = `My GitHub repo (${repo}) just got roasted by AI 🔥 Score: ${report.overall_score}/100 Grade: ${report.letter_grade}. "This codebase looks like a haunted house built of legacy spaghetti." Can your code survive the scan?`;
  const shareUrl = window.location.href;

  const handleTwitterShare = () => {
    window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(shareUrl)}`, '_blank');
  };

  const getScoreColor = (s) => {
    if (s >= 71) return '#10b981'; // Emerald Green
    if (s >= 41) return '#f59e0b'; // Amber
    return '#ef4444'; // Soft red
  };

  const scoreColor = getScoreColor(report.overall_score);

  // Flat-map all findings to list in the bottom findings grid
  const allFindings = [];
  if (report.findings) {
    Object.entries(report.findings).forEach(([category, list]) => {
      if (Array.isArray(list)) {
        list.forEach(item => {
          allFindings.push({ ...item, category });
        });
      }
    });
  }

  // Sort by severity (critical first)
  const sortedFindings = allFindings.sort((a, b) => {
    const weights = { critical: 3, warning: 2, info: 1 };
    return (weights[b.severity] || 0) - (weights[a.severity] || 0);
  });

  const getCategoryIcon = (cat) => {
    switch (cat) {
      case 'security': return '🔒';
      case 'dead_code': return '🗑️';
      case 'architecture': return '🏗️';
      case 'tech_debt': return '🛠️';
      default: return '📄';
    }
  };

  const getSeverityBadge = (sev) => {
    let bg = '#f1f5f9'; // Slate light badge background
    let text = '#64748b'; // Slate dark text
    let label = 'INFO';

    if (sev === 'critical') {
      bg = '#fee2e2'; // Light red
      text = '#b91c1c'; // Dark red
      label = 'CRITICAL';
    } else if (sev === 'warning') {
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
        borderRadius: '6px',
        letterSpacing: '0.5px',
        textTransform: 'uppercase',
        display: 'inline-block'
      }}>
        {label}
      </Box>
    );
  };

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: '#f8fafc', display: 'flex', flexDirection: 'column' }}>
      <Navbar />
      
      <Container maxWidth="xl" sx={{ mt: 6, mb: 10, flexGrow: 1 }}>
        
        {/* Back Link */}
        <Box sx={{ mb: 4 }}>
          <Button 
            onClick={() => window.history.back()}
            sx={{ 
              color: '#64748b', 
              fontFamily: '"JetBrains Mono", monospace !important',
              fontSize: '13px',
              textTransform: 'none',
              p: 0,
              '&:hover': { color: '#a855f7', bgcolor: 'transparent' }
            }}
          >
            &larr; BACK_TO_CONSOLE
          </Button>
        </Box>

        {/* 2-Column Grid */}
        <Grid container spacing={6}>
          
          {/* Left Column: Score Panel */}
          <Grid item xs={12} md={5}>
            <GlassCard sx={{ p: 5, mb: 4 }}>
              
              <Typography sx={{ fontFamily: '"JetBrains Mono", monospace !important', color: '#64748b', fontSize: '13px', mb: 2 }}>
                TARGET: {report.repo_owner} / {report.repo_name} (branch: main)
              </Typography>

              {/* Giant Score Number */}
              <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 2, mb: 0.5 }}>
                <Typography 
                  sx={{ 
                    fontSize: '96px', 
                    fontWeight: 800, 
                    color: scoreColor,
                    fontFamily: '"JetBrains Mono", monospace !important',
                    lineHeight: 1
                  }}
                >
                  {report.overall_score}
                </Typography>
                
                <Typography 
                  sx={{ 
                    fontSize: '32px', 
                    fontWeight: 800, 
                    color: scoreColor,
                    fontFamily: '"Space Grotesk", sans-serif'
                  }}
                >
                  {report.letter_grade}
                </Typography>
              </Box>

              <Typography sx={{ fontFamily: '"JetBrains Mono", monospace !important', color: '#64748b', fontSize: '13px', mb: 4 }}>
                OVERALL HEALTH SCORE
              </Typography>

              <Box sx={{ borderBottom: '1px solid #f1f5f9', mb: 4 }} />

              {/* 4 Mini Score Bars */}
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                
                {/* Security */}
                <Box>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                    <Typography sx={{ fontFamily: '"JetBrains Mono", monospace !important', fontSize: '13px', color: '#0f172a' }}>Security</Typography>
                    <Typography sx={{ fontFamily: '"JetBrains Mono", monospace !important', fontSize: '13px', color: getScoreColor(report.security_score) }}>{report.security_score}</Typography>
                  </Box>
                  <Box sx={{ height: 4, bgcolor: '#f1f5f9', borderRadius: '2px', overflow: 'hidden' }}>
                    <Box sx={{ width: `${report.security_score}%`, height: '100%', bgcolor: getScoreColor(report.security_score) }} />
                  </Box>
                </Box>

                {/* Dead Code */}
                <Box>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                    <Typography sx={{ fontFamily: '"JetBrains Mono", monospace !important', fontSize: '13px', color: '#0f172a' }}>Dead Code</Typography>
                    <Typography sx={{ fontFamily: '"JetBrains Mono", monospace !important', fontSize: '13px', color: getScoreColor(report.dead_code_score) }}>{report.dead_code_score}</Typography>
                  </Box>
                  <Box sx={{ height: 4, bgcolor: '#f1f5f9', borderRadius: '2px', overflow: 'hidden' }}>
                    <Box sx={{ width: `${report.dead_code_score}%`, height: '100%', bgcolor: getScoreColor(report.dead_code_score) }} />
                  </Box>
                </Box>

                {/* Architecture */}
                <Box>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                    <Typography sx={{ fontFamily: '"JetBrains Mono", monospace !important', fontSize: '13px', color: '#0f172a' }}>Architecture</Typography>
                    <Typography sx={{ fontFamily: '"JetBrains Mono", monospace !important', fontSize: '13px', color: getScoreColor(report.architecture_score) }}>{report.architecture_score}</Typography>
                  </Box>
                  <Box sx={{ height: 4, bgcolor: '#f1f5f9', borderRadius: '2px', overflow: 'hidden' }}>
                    <Box sx={{ width: `${report.architecture_score}%`, height: '100%', bgcolor: getScoreColor(report.architecture_score) }} />
                  </Box>
                </Box>

                {/* Tech Debt */}
                <Box>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                    <Typography sx={{ fontFamily: '"JetBrains Mono", monospace !important', fontSize: '13px', color: '#0f172a' }}>Tech Debt</Typography>
                    <Typography sx={{ fontFamily: '"JetBrains Mono", monospace !important', fontSize: '13px', color: getScoreColor(report.tech_debt_score) }}>{report.tech_debt_score}</Typography>
                  </Box>
                  <Box sx={{ height: 4, bgcolor: '#f1f5f9', borderRadius: '2px', overflow: 'hidden' }}>
                    <Box sx={{ width: `${report.tech_debt_score}%`, height: '100%', bgcolor: getScoreColor(report.tech_debt_score) }} />
                  </Box>
                </Box>

              </Box>
            </GlassCard>

            {/* Public Share Widget */}
            <GlassCard sx={{ p: 4 }}>
              <Button
                variant="outlined"
                color="primary"
                onClick={handleTwitterShare}
                sx={{ 
                  fontFamily: '"JetBrains Mono", monospace !important',
                  fontSize: '13px',
                  fontWeight: 700,
                  borderColor: '#0f172a !important',
                  color: '#ffffff !important',
                  backgroundColor: '#0f172a !important',
                  width: '100%',
                  py: 1.5,
                  mb: 3,
                  borderRadius: '10px',
                  '&:hover': {
                    bgcolor: '#1e293b !important',
                    borderColor: '#1e293b !important',
                  }
                }}
              >
                Share Report &rarr;
              </Button>
              
              <Box sx={{ 
                bgcolor: '#f8fafc', 
                border: '1px solid #e2e8f0', 
                borderRadius: '10px',
                p: 2.5,
                fontFamily: '"JetBrains Mono", monospace !important',
                fontSize: '11px',
                color: '#0f172a',
                userSelect: 'all',
                whiteSpace: 'pre-wrap',
                cursor: 'pointer'
              }}>
                {shareText}
              </Box>
            </GlassCard>
          </Grid>
          
          {/* Right Column: AI Verdict */}
          <Grid item xs={12} md={7}>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              
              {/* AI Verdict Quote Block */}
              <Box sx={{ 
                bgcolor: '#ffffff', 
                p: 5, 
                borderRadius: '12px', 
                border: '1px solid #e2e8f0',
                boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)'
              }}>
                <Typography 
                  variant="caption" 
                  sx={{ 
                    color: '#a855f7', 
                    fontSize: '11px', 
                    fontWeight: 700, 
                    letterSpacing: '3px',
                    fontFamily: '"JetBrains Mono", monospace !important',
                    display: 'block',
                    mb: 3.5
                  }}
                >
                  AI VERDICT
                </Typography>
                
                <Typography 
                  sx={{ 
                    fontFamily: '"JetBrains Mono", monospace !important',
                    color: '#0f172a',
                    fontSize: '15px',
                    lineHeight: 1.8,
                    fontWeight: 400
                  }}
                >
                  {report.ai_verdict || report.ai_summary}
                </Typography>
                
                <Typography 
                  variant="caption" 
                  sx={{ 
                    color: '#64748b', 
                    fontFamily: '"JetBrains Mono", monospace !important',
                    fontSize: '11px',
                    display: 'block',
                    mt: 4
                  }}
                >
                  Powered by Gemini AI
                </Typography>
              </Box>
              
              {/* Core Category List Overviews */}
              <Box>
                <Typography 
                  variant="h3" 
                  sx={{ 
                    mb: 3.5, 
                    fontWeight: 800, 
                    letterSpacing: '-0.5px', 
                    fontFamily: '"Space Grotesk", sans-serif',
                    color: '#0f172a'
                  }}
                >
                  Audit Categories
                </Typography>

                <CategoryCard 
                  title="Security & Vulnerabilities" 
                  score={report.security_score} 
                  icon={<SecurityIcon />} 
                  findings={report.findings?.security} 
                />
                
                <CategoryCard 
                  title="Dead Code & Redundant Elements" 
                  score={report.dead_code_score} 
                  icon={<DeleteSweepIcon />} 
                  findings={report.findings?.dead_code} 
                />
                
                <CategoryCard 
                  title="Architecture & Structural Flow" 
                  score={report.architecture_score} 
                  icon={<ArchitectureIcon />} 
                  findings={report.findings?.architecture} 
                />
                
                <CategoryCard 
                  title="Tech Debt & Design Quality" 
                  score={report.tech_debt_score} 
                  icon={<BuildCircleIcon />} 
                  findings={report.findings?.tech_debt} 
                />
              </Box>

            </Box>
          </Grid>
        </Grid>

        {/* Bottom Section: 3-column Findings Grid */}
        <Box sx={{ mt: 10 }}>
          <Typography 
            variant="h3" 
            sx={{ 
              mb: 5, 
              fontWeight: 800, 
              letterSpacing: '-0.5px', 
              fontFamily: '"Space Grotesk", sans-serif',
              color: '#0f172a'
            }}
          >
            Audit Findings List ({sortedFindings.length})
          </Typography>

          <Grid container spacing={4}>
            {sortedFindings.slice(0, 12).map((item, idx) => (
              <Grid item xs={12} sm={6} md={4} key={idx}>
                <Box 
                  sx={{ 
                    bgcolor: '#ffffff', 
                    border: '1px solid #e2e8f0', 
                    borderRadius: '12px', 
                    p: 3.5,
                    height: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)',
                    transition: 'all 0.25s cubic-bezier(0.4, 0, 0.2, 1)',
                    '&:hover': {
                      boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.05)',
                      borderColor: '#cbd5e1',
                      transform: 'translateY(-2px)'
                    }
                  }}
                >
                  <Box>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                      <Typography sx={{ fontSize: '20px' }}>
                        {getCategoryIcon(item.category)}
                      </Typography>
                      {getSeverityBadge(item.severity)}
                    </Box>
                    
                    <Typography 
                      variant="h6" 
                      sx={{ 
                        color: '#0f172a', 
                        fontFamily: '"Space Grotesk", sans-serif', 
                        fontWeight: 800, 
                        fontSize: '16px',
                        mb: 1.5,
                        lineHeight: 1.3
                      }}
                    >
                      {item.type.replace(/_/g, ' ').toUpperCase()}
                    </Typography>
                    
                    <Typography 
                      sx={{ 
                        color: '#64748b', 
                        fontSize: '14px', 
                        fontFamily: '"Space Grotesk", sans-serif',
                        lineHeight: 1.6,
                        mb: 2.5
                      }}
                    >
                      {item.message}
                    </Typography>
                  </Box>

                  {item.file && (
                    <Typography 
                      variant="caption" 
                      sx={{ 
                        fontFamily: '"JetBrains Mono", monospace !important', 
                        color: '#a855f7', 
                        bgcolor: '#f8fafc', 
                        border: '1px solid #e2e8f0', 
                        px: 1.5, 
                        py: 0.6, 
                        borderRadius: '6px',
                        display: 'inline-block',
                        fontSize: '11px',
                        width: 'fit-content'
                      }}
                    >
                      {item.file.split('/').pop()}{item.line ? `:${item.line}` : ''}
                    </Typography>
                  )}
                </Box>
              </Grid>
            ))}
          </Grid>
        </Box>

      </Container>
    </Box>
  );
};

export default ReportPage;
