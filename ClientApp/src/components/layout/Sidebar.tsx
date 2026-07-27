import React, { useState } from 'react';
import {
  Box,
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Collapse,
  Typography,
  Divider,
  useMediaQuery,
  useTheme,
  Avatar,
  Stack,
} from '@mui/material';
import {
  Dashboard as DashboardIcon,
  People as PeopleIcon,
  Menu as MenuIcon,
  Security as SecurityIcon,
  Business as BusinessIcon,
  Work as WorkIcon,
  Person as PersonIcon,
  ExpandLess,
  ExpandMore,
  ChevronLeft,
  AdminPanelSettings as AdminPanelSettingsIcon,
  Tune as TuneIcon,
  BusinessCenter as BusinessCenterIcon,
  List as ListIcon,
  Settings as SettingsIcon,
  Lock as LockIcon,
} from '@mui/icons-material';
import { useNavigate, useLocation } from 'react-router-dom';
import { useSidebar } from '@/contexts/SidebarContext';
import { useMenuStore, useSidebarStore } from '@/store';
import type { SidebarMenu } from '@/types/menu';

const DRAWER_WIDTH = 280;
const COLLAPSED_WIDTH = 72;

const HIDDEN_URLS = ['/profile', '/change-password'];
const HIDDEN_RECRUITMENT_MENUS = ['candidate assignment', 'candidate assignments', 'candidateassignment', 'candidateassignments', 'interview', 'interviews', 'follow-up', 'follow-ups', 'followup', 'followups'];

const iconMap: Record<string, React.ReactNode> = {
  dashboard: <DashboardIcon />,
  settings: <SettingsIcon />,
  users: <PeopleIcon />,
  user: <PersonIcon />,
  menus: <ListIcon />,
  menu: <MenuIcon />,
  role: <AdminPanelSettingsIcon />,
  roles: <SecurityIcon />,
  'common master': <TuneIcon />,
  company: <BusinessCenterIcon />,
  companies: <BusinessIcon />,
  'job opening': <WorkIcon />,
  'job openings': <WorkIcon />,
  profile: <PersonIcon />,
  'change password': <LockIcon />,
  default: <DashboardIcon />,
};

const urlIconMap: Record<string, React.ReactNode> = {
  '/dashboard': <DashboardIcon />,
  '/configuration/users': <PeopleIcon />,
  '/configuration/menus': <ListIcon />,
  '/configuration/roles': <AdminPanelSettingsIcon />,
  '/configuration/common-master': <TuneIcon />,
  '/companies': <BusinessCenterIcon />,
  '/job-openings': <WorkIcon />,
  '/profile': <PersonIcon />,
  '/change-password': <LockIcon />,
};

function getIcon(iconName: string, url?: string) {
  if (url) {
    const normalizedUrl = url.startsWith('/') ? url : '/' + url;
    for (const [path, icon] of Object.entries(urlIconMap)) {
      if (normalizedUrl === path || normalizedUrl.startsWith(path + '/')) return icon;
    }
  }

  const lower = iconName?.toLowerCase().trim() || '';
  for (const [key, icon] of Object.entries(iconMap)) {
    if (key === 'default') continue;
    if (lower === key || lower.includes(key) || key.includes(lower)) return icon;
  }
  return iconMap.default;
}

interface SidebarContentProps {
  collapsed?: boolean;
}

function SidebarContent({ collapsed = false }: SidebarContentProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const { menus } = useMenuStore();
  const { closeMobile } = useSidebar();
  const [expandedIds, setExpandedIds] = useState<number[]>([]);

  const toggleExpand = (id: number) => {
    setExpandedIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id],
    );
  };

  const isActive = (url: string) => location.pathname === url || location.pathname.startsWith(url + '/');

  const isHiddenUrl = (url?: string) => {
    if (!url) return false;
    const normalizedUrl = url.startsWith('/') ? url : '/' + url;
    return HIDDEN_URLS.some((hidden) => normalizedUrl === hidden || normalizedUrl.startsWith(hidden + '/'));
  };

  const isHiddenMenu = (menu: SidebarMenu) => HIDDEN_RECRUITMENT_MENUS.includes(menu.name.toLowerCase().trim()) || isHiddenUrl(menu.url);

  const renderMenuItem = (menu: SidebarMenu, level = 0) => {
    if (isHiddenMenu(menu)) return null;

    const visibleChildren = menu.children?.filter((child) => !isHiddenMenu(child)) ?? [];
    const hasChildren = visibleChildren.length > 0;
    const expanded = expandedIds.includes(menu.id);
    const active = menu.url && isActive(menu.url);
    const parentActive = hasChildren && visibleChildren.some((c) => c.url && isActive(c.url));

    return (
      <React.Fragment key={menu.id}>
        <ListItem disablePadding sx={{ pl: level * 1.5 }}>
          <ListItemButton
            onClick={() => {
              if (hasChildren) {
                toggleExpand(menu.id);
              } else if (menu.url) {
                navigate(menu.url);
                closeMobile();
              }
            }}
            selected={active || parentActive}
            sx={{
              minHeight: 44,
              borderRadius: 0,
              mx: 1,
              mb: 0.5,
              px: 1.5,
              transition: 'all 0.2s ease',
              '&.Mui-selected': {
                bgcolor: 'primary.main',
                color: 'white',
                boxShadow: '0 4px 12px rgba(243, 107, 58, 0.3)',
                '&:hover': { bgcolor: 'primary.dark' },
                '& .MuiListItemIcon-root': { color: 'white' },
              },
              '&:hover': {
                bgcolor: 'rgba(243, 107, 58, 0.08)',
              },
            }}
          >
            <ListItemIcon sx={{ minWidth: 36 }}>
              {getIcon(menu.icon || menu.name, menu.url)}
            </ListItemIcon>
            {!collapsed && (
              <>
                <ListItemText
                  primary={menu.url === '/candidates' ? 'Candidate Recruitment' : menu.name}
                  primaryTypographyProps={{
                    fontSize: '0.875rem',
                    fontWeight: active || parentActive ? 600 : 400,
                  }}
                />
                {hasChildren && (expanded ? <ExpandLess /> : <ExpandMore />)}
              </>
            )}
          </ListItemButton>
        </ListItem>
        {hasChildren && !collapsed && (
          <Collapse in={expanded} timeout="auto" unmountOnExit>
            <List disablePadding>
              {visibleChildren.map((child) => renderMenuItem(child, level + 1))}
            </List>
          </Collapse>
        )}
      </React.Fragment>
    );
  };

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
      }}
    >
      <Box
        sx={{
          p: 2,
          display: 'flex',
          alignItems: 'center',
          gap: 1.5,
          minHeight: 64,
        }}
      >
        <Avatar
          src="/favicon.svg"
          alt="GenieBag Solutions"
          sx={{
            width: 36,
            height: 36,
          }}
        >
          G
        </Avatar>
        {!collapsed && (
          <Typography variant="h6" fontWeight={700} noWrap sx={{ color: 'primary.main' }}>
            GenieBag Solutions
          </Typography>
        )}
      </Box>

      <Divider sx={{ mx: 2 }} />

      <Box sx={{ flex: 1, overflow: 'auto', py: 1 }}>
        <List>
          <ListItem disablePadding>
            <ListItemButton
              onClick={() => { navigate('/dashboard'); closeMobile(); }}
              selected={location.pathname === '/dashboard'}
              sx={{
                minHeight: 44,
                borderRadius: 0,
                mx: 1,
                mb: 0.5,
                px: 1.5,
                transition: 'all 0.2s ease',
                '&.Mui-selected': {
                  bgcolor: 'primary.main',
                  color: 'white',
                  boxShadow: '0 4px 12px rgba(243, 107, 58, 0.3)',
                  '&:hover': { bgcolor: 'primary.dark' },
                  '& .MuiListItemIcon-root': { color: 'white' },
                },
                '&:hover': {
                  bgcolor: 'rgba(243, 107, 58, 0.08)',
                },
              }}
            >
              <ListItemIcon sx={{ minWidth: 36 }}>
                <DashboardIcon />
              </ListItemIcon>
              {!collapsed && <ListItemText primary="Dashboard" primaryTypographyProps={{ fontSize: '0.875rem', fontWeight: location.pathname === '/dashboard' ? 600 : 400 }} />}
            </ListItemButton>
          </ListItem>

          {menus.map((menu) => renderMenuItem(menu))}
        </List>
      </Box>
    </Box>
  );
}

export function Sidebar() {
  const theme = useTheme();
  const { isOpen, isMobileOpen, closeMobile } = useSidebar();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));

  const collapsed = !isOpen && !isMobile;

  if (isMobile) {
    return (
      <Drawer
        variant="temporary"
        open={isMobileOpen}
        onClose={closeMobile}
        ModalProps={{ keepMounted: true }}
        sx={{
          '& .MuiDrawer-paper': {
            width: DRAWER_WIDTH,
            boxSizing: 'border-box',
            borderRadius: 0,
          },
        }}
      >
        <SidebarContent />
      </Drawer>
    );
  }

  return (
    <Box
      component="nav"
      sx={{
        width: collapsed ? COLLAPSED_WIDTH : DRAWER_WIDTH,
        flexShrink: 0,
        transition: 'width 0.2s ease',
        overflow: 'hidden',
      }}
    >
      <Drawer
        variant="permanent"
        sx={{
          '& .MuiDrawer-paper': {
            width: collapsed ? COLLAPSED_WIDTH : DRAWER_WIDTH,
            boxSizing: 'border-box',
            borderRight: '1px solid',
            borderColor: 'divider',
            transition: 'width 0.2s ease',
            overflowX: 'hidden',
            borderRadius: 0,
          },
        }}
      >
        <SidebarContent collapsed={collapsed} />
      </Drawer>
    </Box>
  );
}

export { DRAWER_WIDTH, COLLAPSED_WIDTH };
