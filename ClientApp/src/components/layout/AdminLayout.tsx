import React from 'react';
import { Box, Toolbar, Typography } from '@mui/material';
import { Sidebar, DRAWER_WIDTH, COLLAPSED_WIDTH } from './Sidebar';
import { Header } from './Header';
import { useSidebar } from '@/contexts/SidebarContext';

interface AdminLayoutProps {
  children: React.ReactNode;
}

export function AdminLayout({ children }: AdminLayoutProps) {
  const { isOpen } = useSidebar();
  const drawerWidth = isOpen ? DRAWER_WIDTH : COLLAPSED_WIDTH;

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh' }}>
      <Header drawerWidth={drawerWidth} />
      <Sidebar />
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          minWidth: 0,
          width: { md: `calc(100% - ${drawerWidth}px)` },
          transition: 'width 0.2s ease',
          minHeight: '100vh',
          bgcolor: 'background.default',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        <Toolbar />
        <Box sx={{ p: { xs: 2, md: 3 }, flex: 1, minWidth: 0, maxWidth: '100%' }}>
          {children}
        </Box>
        <Box
          sx={{
            py: 2,
            px: 3,
            borderTop: '1px solid',
            borderColor: 'divider',
            bgcolor: 'background.paper',
          }}
        >
          <Typography variant="body2" color="text.secondary" align="center">
            Copyright &copy; {new Date().getFullYear()} GenieBag HR &amp; Outsourcing Solutions. All rights reserved.
          </Typography>
        </Box>
      </Box>
    </Box>
  );
}
