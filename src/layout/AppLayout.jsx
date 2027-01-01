import { useState } from 'react';
import { Outlet, NavLink, Navigate, useNavigate, useLocation } from 'react-router-dom';
import {
  AppBar, Toolbar, LinearProgress, Typography, Drawer, List, ListItemButton, ListItemIcon,
  ListItemText, Box, IconButton, Divider, Avatar, Tooltip, Button, ButtonBase, useMediaQuery,
} from '@mui/material';
import SwapIcon from '@mui/icons-material/SwapHoriz';
import MenuIcon from '@mui/icons-material/Menu';
import LogoutIcon from '@mui/icons-material/Logout';
import SettingsIcon from '@mui/icons-material/SettingsOutlined';
import { useAuth } from '../auth';
import { useBranding } from '../branding';
import { useFeatures, featureForPath } from '../features';
import { navigationFor } from './navigation';

const drawerWidth = 264;

/* Menu items: quiet on the petrol drawer, with the current page marked by a
 * lighter panel and a gold bar. Taller on a phone, where they are tapped. */
const itemSx = {
  position: 'relative',
  borderRadius: '8px',
  color: 'report.onPetrolMuted',
  mb: '2px',
  py: 0.5,
  px: 1.25,
  minHeight: { xs: 44, md: 36 },
  '& .MuiListItemIcon-root': { color: 'inherit', minWidth: 34 },
  '& .MuiSvgIcon-root': { fontSize: 20 },
  '& .MuiListItemText-primary': { fontSize: 13.5, fontWeight: 500 },
  '&:hover': { bgcolor: 'rgba(255,255,255,0.06)', color: 'report.onPetrol' },
  '&.active': {
    bgcolor: 'rgba(255,255,255,0.13)',
    color: '#fff',
    '& .MuiListItemText-primary': { fontWeight: 600 },
    '&::before': {
      content: '""', position: 'absolute', left: 0, top: 8, bottom: 8,
      width: 3, borderRadius: '0 3px 3px 0', bgcolor: 'report.gold',
    },
  },
};

const ROLE_NAMES = {
  super_admin: 'Platform administrator', admin: 'Administrator', teacher: 'Teacher',
  staff: 'Staff', parent: 'Parent', learner: 'Learner',
};

export default function AppLayout() {
  const { user, logout } = useAuth();
  const { branding, logoUrl } = useBranding();
  const navigate = useNavigate();
  const isDesktop = useMediaQuery((t) => t.breakpoints.up('md'));
  const [open, setOpen] = useState(false);

  const { enabled, loaded } = useFeatures();
  const { pathname } = useLocation();
  const groups = navigationFor(user?.role, enabled);
  /* The feature, if any, the current address belongs to. Switched off, the
   * address behaves exactly like one that does not exist — back to the home
   * page, no message — so nobody learns there was something there. */
  const gated = featureForPath(pathname);

  const drawer = (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <Toolbar sx={{ gap: 1.5 }}>
        {logoUrl ? (
          <Box component="img" src={logoUrl} alt={branding?.name || 'School logo'}
            sx={{ width: 38, height: 38, objectFit: 'contain', borderRadius: '9px',
                  bgcolor: '#fff', p: 0.4, flexShrink: 0 }} />
        ) : (
          <Avatar sx={{ bgcolor: 'rgba(255,255,255,0.12)', color: 'report.onPetrol', width: 34, height: 34,
                        fontSize: 13, fontWeight: 600, borderRadius: '9px' }}>
            {branding?.code || 'SM'}
          </Avatar>
        )}
        <Box sx={{ minWidth: 0 }}>
          <Typography variant="subtitle2" fontWeight={600} noWrap sx={{ color: '#fff' }}>
            {branding?.name || 'School Manager'}
          </Typography>
          <Typography variant="caption" noWrap sx={{ color: 'report.onPetrolFaint', letterSpacing: '0.6px' }}>
            {branding?.motto || (user?.role === 'super_admin' ? 'PLATFORM CONSOLE' : 'SCHOOL RECORDS')}
          </Typography>
        </Box>
      </Toolbar>
      <Divider sx={{ borderColor: 'rgba(255,255,255,0.10)' }} />
      {/* A parent always sees whose records these are, and can change learner
          without signing out. */}
      {user?.guardian_id && user?.learner && (
        <Box sx={{ px: 2.5, py: 1.5, borderBottom: '1px solid rgba(255,255,255,0.10)' }}>
          <Typography variant="caption" sx={{ color: 'report.onPetrolFaint', letterSpacing: '0.6px' }}>VIEWING</Typography>
          <Typography variant="body2" fontWeight={600} noWrap sx={{ color: '#fff' }}>
            {user.learner.first_name} {user.learner.last_name}
          </Typography>
          <Typography variant="caption" noWrap sx={{ color: 'report.onPetrolMuted', display: 'block' }}>
            {[user.learner.class_name, user.learner.admission_number].filter(Boolean).join(' · ')}
          </Typography>
          {user.learner_count > 1 && (
            <Button size="small" startIcon={<SwapIcon fontSize="small" />}
              onClick={() => { setOpen(false); navigate('/choose-learner'); }}
              sx={{ mt: 0.75, ml: -0.75, color: 'report.onPetrol', '&:hover': { bgcolor: 'rgba(255,255,255,0.08)' } }}>
              Switch learner
            </Button>
          )}
        </Box>
      )}
      <Box component="nav" aria-label="Main menu"
        sx={{ flex: 1, overflowY: 'auto', px: 1.5, py: 1.5,
              scrollbarWidth: 'thin', scrollbarColor: 'rgba(255,255,255,0.22) transparent' }}>
        {groups.map((g) => (
          <Box key={g.title || 'home'} sx={{ mb: 1.5 }}>
            {g.title && (
              <Typography component="h2" sx={{ px: 1.25, pt: 0.5, pb: 0.75, fontSize: 11, fontWeight: 600,
                                               letterSpacing: '0.8px', textTransform: 'uppercase',
                                               color: 'report.onPetrolFaint' }}>
                {g.title}
              </Typography>
            )}
            <List dense disablePadding>
              {g.items.map(({ to, label, Icon }) => (
                <ListItemButton key={to} component={NavLink} to={to} end={to === '/'}
                  onClick={() => setOpen(false)} sx={itemSx}>
                  <ListItemIcon><Icon /></ListItemIcon>
                  <ListItemText primary={label} />
                </ListItemButton>
              ))}
            </List>
          </Box>
        ))}
      </Box>
      <Divider sx={{ borderColor: 'rgba(255,255,255,0.12)' }} />
      {/* The person's own name opens their settings. */}
      <Box sx={{ p: 1, display: 'flex', alignItems: 'center', gap: 0.5, bgcolor: 'rgba(0,0,0,0.18)' }}>
        <Tooltip title="Settings">
          <ButtonBase component={NavLink} to="/settings" onClick={() => setOpen(false)}
            aria-label={`Settings for ${user?.full_name || 'your account'}`}
            sx={{ flex: 1, minWidth: 0, p: 1, gap: 1.25, borderRadius: '8px', justifyContent: 'flex-start', textAlign: 'left',
                  '&:hover, &.active': { bgcolor: 'rgba(255,255,255,0.10)' },
                  '&.Mui-focusVisible': { outline: '2px solid rgba(255,255,255,0.6)' } }}>
            <Avatar sx={{ width: 34, height: 34, fontSize: 13,
                          bgcolor: 'rgba(255,255,255,0.12)', color: 'report.onPetrol' }}>
              {user?.full_name?.split(' ').map((p) => p[0]).slice(0, 2).join('')}
            </Avatar>
            <Box sx={{ minWidth: 0, flex: 1 }}>
              <Typography variant="body2" noWrap fontWeight={600} sx={{ color: '#fff' }}>{user?.full_name}</Typography>
              <Typography variant="caption" noWrap sx={{ display: 'block', color: 'report.onPetrolFaint' }}>
                {ROLE_NAMES[user?.role] || user?.role}
              </Typography>
            </Box>
            <SettingsIcon sx={{ fontSize: 18, color: 'report.onPetrolMuted' }} />
          </ButtonBase>
        </Tooltip>
        <Tooltip title="Sign out">
          <IconButton aria-label="Sign out" sx={{ color: 'report.onPetrolMuted' }} onClick={() => { logout(); navigate('/login'); }}>
            <LogoutIcon fontSize="small" />
          </IconButton>
        </Tooltip>
      </Box>
    </Box>
  );

  return (
    <Box sx={{ display: 'flex', minHeight: '100dvh' }}>
      <AppBar position="fixed" color="inherit" sx={{ borderBottom: (t) => `1px solid ${t.palette.divider}`, boxShadow: 'none', zIndex: (t) => t.zIndex.drawer + 1, display: { md: 'none' } }}>
        <Toolbar>
          <IconButton edge="start" aria-label="Open menu" onClick={() => setOpen(true)}><MenuIcon /></IconButton>
          <Typography variant="h6" noWrap sx={{ ml: 1 }}>{branding?.name || 'School Manager'}</Typography>
        </Toolbar>
      </AppBar>

      <Drawer
        variant={isDesktop ? 'permanent' : 'temporary'}
        open={isDesktop || open}
        onClose={() => setOpen(false)}
        sx={{ width: drawerWidth, flexShrink: 0, '& .MuiDrawer-paper': { width: drawerWidth, border: 'none', background: (t) => `linear-gradient(180deg, ${t.palette.report.petrol} 0%, ${t.palette.report.petrolDeep} 100%)`, color: (t) => t.palette.report.onPetrol } }}
      >
        {drawer}
      </Drawer>

      <Box component="main" sx={{ flex: 1, p: { xs: 2, md: 3 }, mt: { xs: 7, sm: 8, md: 0 }, minWidth: 0 }}>
        {!gated ? <Outlet />
          : !loaded ? <LinearProgress />
            : enabled(gated) ? <Outlet />
              : <Navigate to="/" replace />}
      </Box>
    </Box>
  );
}
