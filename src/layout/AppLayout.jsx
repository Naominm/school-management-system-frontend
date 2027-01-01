import { useState } from 'react';
import { Outlet, NavLink, Navigate, useNavigate, useLocation } from 'react-router-dom';
import {
  AppBar, Toolbar, LinearProgress, Typography, Drawer, List, ListItemButton, ListItemIcon,
  ListItemText, Box, IconButton, Divider, Avatar, Tooltip, Button, useMediaQuery,
} from '@mui/material';
import SwapIcon from '@mui/icons-material/SwapHoriz';
import MenuIcon from '@mui/icons-material/Menu';
import LogoutIcon from '@mui/icons-material/Logout';
import DashboardIcon from '@mui/icons-material/SpaceDashboard';
import GradeIcon from '@mui/icons-material/Grading';
import ChecklistIcon from '@mui/icons-material/Checklist';
import EmojiEventsIcon from '@mui/icons-material/EmojiEvents';
import DescriptionIcon from '@mui/icons-material/Description';
import PaidIcon from '@mui/icons-material/Paid';
import GroupsIcon from '@mui/icons-material/Groups';
import FamilyIcon from '@mui/icons-material/FamilyRestroom';
import TimelineIcon from '@mui/icons-material/Timeline';
import MailIcon from '@mui/icons-material/Mail';
import CampaignIcon from '@mui/icons-material/Campaign';
import SettingsIcon from '@mui/icons-material/Settings';
import TableRowsIcon from '@mui/icons-material/TableRows';
import ApartmentIcon from '@mui/icons-material/Apartment';
import PaletteIcon from '@mui/icons-material/Palette';
import { useAuth } from '../auth';
import { useBranding } from '../branding';
import RESOURCES from '../resources';
import { useFeatures, featureForPath, PAGE_FEATURES, RESOURCE_FEATURES } from '../features';

const drawerWidth = 264;

/* Sidebar tabs: file-divider shape (rounded top, square bottom), muted on the
 * petrol drawer, and lifting to white when active — the same cyan-on-white
 * the report cards use. Navigation items and role visibility are unchanged. */
const tabSx = {
  borderRadius: '10px 10px 4px 4px',
  color: 'report.onPetrolMuted',
  mb: '2px',
  minHeight: 44,
  '& .MuiListItemIcon-root': { color: 'report.onPetrolMuted', minWidth: 34 },
  '& .MuiListItemText-primary': { fontSize: 13.5, fontWeight: 500 },
  '&:hover': { bgcolor: 'rgba(255,255,255,0.08)', color: 'report.onPetrol' },
  '&.active': {
    bgcolor: 'background.default',
    color: 'report.ink',
    boxShadow: '0 4px 10px rgba(0,0,0,0.18)',
    '& .MuiListItemIcon-root': { color: 'primary.main' },
    '& .MuiListItemText-primary': { fontWeight: 600 },
  },
};

export default function AppLayout() {
  const { user, logout } = useAuth();
  const { branding, logoUrl } = useBranding();
  const navigate = useNavigate();
  const isDesktop = useMediaQuery((t) => t.breakpoints.up('md'));
  const [open, setOpen] = useState(false);

  const specials = [
    { to: '/platform', label: 'Platform console', icon: <ApartmentIcon fontSize="small" />, roles: ['super_admin'] },
    { to: '/', label: 'Dashboard', icon: <DashboardIcon fontSize="small" />, roles: ['admin', 'teacher', 'staff', 'parent', 'learner'] },
    { to: '/markbook', label: 'Markbook', icon: <GradeIcon fontSize="small" />, roles: ['admin', 'teacher'] },
    { to: '/attendance', label: 'Attendance', icon: <ChecklistIcon fontSize="small" />, roles: ['admin', 'teacher'] },
    { to: '/merit-list', label: 'Merit list', icon: <EmojiEventsIcon fontSize="small" />, roles: ['admin', 'teacher'] },
    { to: '/report-cards', label: 'Report cards', icon: <DescriptionIcon fontSize="small" />, roles: ['admin', 'teacher', 'parent', 'learner'] },
    { to: '/fees', label: 'Fees', icon: <PaidIcon fontSize="small" />, roles: ['admin', 'staff'] },
    { to: '/teachers', label: 'Teachers', icon: <GroupsIcon fontSize="small" />, roles: ['admin', 'teacher', 'staff'] },
    { to: '/parents', label: 'Parents', icon: <FamilyIcon fontSize="small" />, roles: ['admin', 'teacher', 'staff'] },
    { to: '/progress', label: user?.role === 'parent' ? 'Progress' : 'My progress', icon: <TimelineIcon fontSize="small" />, roles: ['parent', 'learner'] },
    { to: '/messages', label: 'Messages', icon: <MailIcon fontSize="small" />, roles: ['admin', 'teacher', 'staff', 'parent', 'learner'] },
    { to: '/notices', label: 'Notices', icon: <CampaignIcon fontSize="small" />, roles: ['admin'] },
    { to: '/branding', label: 'School branding', icon: <PaletteIcon fontSize="small" />, roles: ['admin'] },
    { to: '/settings', label: 'Settings', icon: <SettingsIcon fontSize="small" />, roles: ['super_admin', 'admin', 'teacher', 'staff', 'parent', 'learner'] },
  ];

  const { enabled, loaded } = useFeatures();
  const { pathname } = useLocation();
  const visible = (roles) => roles.includes(user?.role);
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
      <List dense sx={{ flex: 1, overflowY: 'auto', px: 1 }}>
        {specials.filter((s) => visible(s.roles) && enabled(PAGE_FEATURES[s.to])).map((s) => (
          <ListItemButton
            key={s.to} component={NavLink} to={s.to} end={s.to === '/'}
            onClick={() => setOpen(false)}
            sx={tabSx}
          >
            <ListItemIcon sx={{ minWidth: 34 }}>{s.icon}</ListItemIcon>
            <ListItemText primary={s.label} />
          </ListItemButton>
        ))}
        <Divider sx={{ my: 1, borderColor: 'rgba(255,255,255,0.10)' }} />
        {RESOURCES.filter((r) => visible(r.roles) && enabled(RESOURCE_FEATURES[r.key])).map((r) => (
          <ListItemButton
            key={r.key} component={NavLink} to={`/r/${r.key}`}
            onClick={() => setOpen(false)}
            sx={tabSx}
          >
            <ListItemIcon sx={{ minWidth: 34 }}><TableRowsIcon fontSize="small" /></ListItemIcon>
            <ListItemText primary={r.label} />
          </ListItemButton>
        ))}
      </List>
      <Divider sx={{ borderColor: 'rgba(255,255,255,0.12)' }} />
      <Box sx={{ p: 2, display: 'flex', alignItems: 'center', gap: 1.5,
                 bgcolor: 'rgba(0,0,0,0.18)' }}>
        <Avatar sx={{ width: 32, height: 32, fontSize: 13,
                      bgcolor: 'rgba(255,255,255,0.12)', color: 'report.onPetrol' }}>
          {user?.full_name?.split(' ').map((p) => p[0]).slice(0, 2).join('')}
        </Avatar>
        <Box sx={{ minWidth: 0, flex: 1 }}>
          <Typography variant="body2" noWrap fontWeight={600} sx={{ color: '#fff' }}>{user?.full_name}</Typography>
          <Typography variant="caption" sx={{ textTransform: 'capitalize', color: 'report.onPetrolFaint' }}>{user?.role}</Typography>
        </Box>
        <Tooltip title="Sign out">
          <IconButton size="small" sx={{ color: 'report.onPetrolMuted' }} onClick={() => { logout(); navigate('/login'); }}>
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
          <IconButton edge="start" onClick={() => setOpen(true)}><MenuIcon /></IconButton>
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
