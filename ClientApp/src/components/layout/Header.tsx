import React, { useState, useEffect } from 'react';
import {
  AppBar,
  Toolbar,
  Typography,
  IconButton,
  Box,
  Avatar,
  Menu,
  MenuItem,
  ListItemIcon,
  ListItemText,
  Divider,
  Tooltip,
  useMediaQuery,
  useTheme,
  Stack,
} from '@mui/material';
import {
  Menu as MenuIcon,
  Person as PersonIcon,
  Lock as LockIcon,
  Logout as LogoutIcon,
  KeyboardArrowDown as ArrowDownIcon,
} from '@mui/icons-material';
import { useNavigate, useLocation } from 'react-router-dom';
import { useSidebar } from '@/contexts/SidebarContext';
import { useAuthStore, useSidebarStore } from '@/store';
import { useAuth } from '@/contexts/AuthContext';

interface HeaderProps {
  drawerWidth: number;
}

export function Header({ drawerWidth }: HeaderProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const theme = useTheme();
  const { toggleSidebar, setMobileOpen } = useSidebar();
  const { user, logout: storeLogout } = useAuthStore();
  const { logout } = useAuth();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));

  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const open = Boolean(anchorEl);

  useEffect(() => {
    setAnchorEl(null);
  }, [location.pathname]);

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleLogout = () => {
    handleMenuClose();
    logout();
  };

  const getPageTitle = () => {
    const path = location.pathname;
    if (path.includes('/dashboard')) return 'Dashboard';
    if (path.includes('/configuration/users')) return 'Users';
    if (path.includes('/configuration/menus')) return 'Menus';
    if (path.includes('/configuration/roles')) return 'Roles';
    if (path.includes('/configuration/common-master')) return 'Common Master';
    if (path.includes('/companies')) return 'Client Companies';
    if (path.includes('/job-openings')) return 'Job Openings';
    if (path.includes('/profile')) return 'Profile';
    if (path.includes('/change-password')) return 'Change Password';
    return 'GenieBag Solutions';
  };

  const initials = user?.userName
    ?.split(' ')
    .map((w) => w.charAt(0))
    .join('')
    .toUpperCase()
    .slice(0, 2) || user?.userName?.charAt(0)?.toUpperCase() || 'U';

  return (
    <>
      <AppBar
        position="fixed"
        elevation={0}
        sx={{
          bgcolor: 'background.paper',
          color: 'text.primary',
          borderBottom: '1px solid',
          borderColor: 'divider',
          zIndex: theme.zIndex.drawer - 1,
          borderRadius: 0,
        }}
      >
        <Toolbar sx={{ px: { xs: 2, md: 3 } }}>
          <IconButton
            color="inherit"
            edge="start"
            onClick={() => {
              if (isMobile) {
                setMobileOpen(true);
              } else {
                toggleSidebar();
              }
            }}
            sx={{ mr: 2 }}
          >
            <MenuIcon />
          </IconButton>

          <Typography variant="h6" noWrap sx={{ fontWeight: 600 }}>
            {getPageTitle()}
          </Typography>

          <Box sx={{ flex: 1 }} />

          <Stack direction="row" alignItems="center" spacing={0.5}>
            <Box
              onClick={handleMenuOpen}
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 1,
                cursor: 'pointer',
                ml: 0.5,
                px: 1.5,
                py: 0.75,
                borderRadius: '12px',
                bgcolor: open ? 'rgba(243, 107, 58, 0.04)' : 'transparent',
                transition: 'all 0.2s ease',
                '&:hover': {
                  bgcolor: 'rgba(243, 107, 58, 0.04)',
                  boxShadow: '0 2px 8px rgba(243, 107, 58, 0.08)',
                },
              }}
            >
              <Avatar
                sx={{
                  width: 36,
                  height: 36,
                  bgcolor: 'primary.main',
                  color: 'white',
                  fontSize: '0.8rem',
                  fontWeight: 600,
                  fontFamily: '"Poppins", sans-serif',
                }}
              >
                {initials}
              </Avatar>
              <Box sx={{ display: { xs: 'none', sm: 'block' } }}>
                <Typography variant="body2" fontWeight={600} lineHeight={1.3} sx={{ maxWidth: 120 }} noWrap>
                  {user?.userName || 'User'}
                </Typography>
                <Typography variant="caption" color="text.secondary" lineHeight={1.2} sx={{ fontSize: '0.7rem' }}>
                  {user?.roleName || 'Role'}
                </Typography>
              </Box>
              <ArrowDownIcon
                fontSize="small"
                sx={{
                  color: 'text.secondary',
                  transition: 'transform 0.2s ease',
                  transform: open ? 'rotate(180deg)' : 'rotate(0)',
                  display: { xs: 'none', sm: 'block' },
                }}
              />
            </Box>
          </Stack>
        </Toolbar>
      </AppBar>

      {/* Menu rendered outside AppBar to avoid stacking context issues */}
      {open && anchorEl && (
      <Menu
        anchorEl={anchorEl}
        open={open}
        onClose={handleMenuClose}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        disableScrollLock
        transitionDuration={0}
        MenuListProps={{ onMouseLeave: handleMenuClose }}
        PaperProps={{
          sx: {
            width: 250,
            mt: 1,
            borderRadius: '16px',
            boxShadow: '0 12px 48px rgba(0,0,0,0.12), 0 0 0 1px rgba(0,0,0,0.04)',
            border: 'none',
            overflow: 'hidden',
            p: 0,
            zIndex: theme.zIndex.modal + 1,
          },
        }}
      >
        {/* User Info Header */}
        <Box
          sx={{
            px: 2.5,
            py: 2,
            background: 'linear-gradient(135deg, rgba(243, 107, 58, 0.06) 0%, rgba(228, 88, 38, 0.03) 100%)',
            borderBottom: '1px solid',
            borderColor: 'divider',
          }}
        >
          <Stack direction="row" alignItems="center" spacing={1.5}>
            <Avatar
              sx={{
                width: 42,
                height: 42,
                bgcolor: 'primary.main',
                color: 'white',
                fontSize: '0.95rem',
                fontWeight: 600,
                fontFamily: '"Poppins", sans-serif',
              }}
            >
              {initials}
            </Avatar>
            <Box sx={{ minWidth: 0 }}>
              <Typography variant="body2" fontWeight={600} noWrap sx={{ lineHeight: 1.3 }}>
                {user?.userName || 'User'}
              </Typography>
              <Typography variant="caption" color="text.secondary" noWrap sx={{ fontSize: '0.7rem' }}>
                {user?.roleName || 'Role'}
              </Typography>
            </Box>
          </Stack>
        </Box>

        {/* Menu Items */}
        <Box sx={{ py: 0.75 }}>
          <MenuItem
            onClick={() => {
              handleMenuClose();
              navigate('/profile');
            }}
            sx={{
              mx: 0.75,
              my: 0.25,
              borderRadius: '10px',
              py: 1.25,
              px: 1.5,
              transition: 'all 0.15s ease',
              '&:hover': {
                bgcolor: 'rgba(243, 107, 58, 0.06)',
                '& .MuiListItemIcon-root': { color: 'primary.main' },
              },
            }}
          >
            <ListItemIcon sx={{ minWidth: 36 }}>
              <PersonIcon fontSize="small" sx={{ color: 'text.secondary', transition: 'color 0.15s ease' }} />
            </ListItemIcon>
            <ListItemText
              primary="My Profile"
              primaryTypographyProps={{ fontSize: '0.875rem', fontWeight: 500 }}
            />
          </MenuItem>
          <MenuItem
            onClick={() => {
              handleMenuClose();
              navigate('/change-password');
            }}
            sx={{
              mx: 0.75,
              my: 0.25,
              borderRadius: '10px',
              py: 1.25,
              px: 1.5,
              transition: 'all 0.15s ease',
              '&:hover': {
                bgcolor: 'rgba(243, 107, 58, 0.06)',
                '& .MuiListItemIcon-root': { color: 'primary.main' },
              },
            }}
          >
            <ListItemIcon sx={{ minWidth: 36 }}>
              <LockIcon fontSize="small" sx={{ color: 'text.secondary', transition: 'color 0.15s ease' }} />
            </ListItemIcon>
            <ListItemText
              primary="Change Password"
              primaryTypographyProps={{ fontSize: '0.875rem', fontWeight: 500 }}
            />
          </MenuItem>
        </Box>

        <Divider sx={{ mx: 1.5 }} />

        {/* Logout */}
        <Box sx={{ py: 0.75 }}>
          <MenuItem
            onClick={handleLogout}
            sx={{
              mx: 0.75,
              my: 0.25,
              borderRadius: '10px',
              py: 1.25,
              px: 1.5,
              color: 'error.main',
              transition: 'all 0.15s ease',
              '&:hover': {
                bgcolor: 'rgba(244, 67, 54, 0.06)',
              },
            }}
          >
            <ListItemIcon sx={{ minWidth: 36 }}>
              <LogoutIcon fontSize="small" color="error" />
            </ListItemIcon>
            <ListItemText
              primary="Sign Out"
              primaryTypographyProps={{ fontSize: '0.875rem', fontWeight: 500, color: 'error.main' }}
            />
          </MenuItem>
        </Box>
      </Menu>
      )}
    </>
  );
}
