import React, { type ReactNode } from 'react';
import { Outlet } from 'react-router-dom';
import SideNav from '../components/layout/SideNav.tsx';
import TopBar from '../components/layout/TopBar.tsx';
import AnimationManager from '../components/AnimationManager.tsx';

interface MainLayoutProps {
  children?: ReactNode;
}

const MainLayout = ({
  children,
}: MainLayoutProps): React.ReactElement => {
  return (
    <div className="app">
      <AnimationManager />

      <SideNav />

      <div className="content">
        <TopBar />

        {children || <Outlet />}
      </div>
    </div>
  );
};

export default MainLayout;