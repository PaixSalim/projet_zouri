/* import React from 'react';
import { Outlet } from 'react-router-dom';
import SideNav from '../components/layout/SideNav';
import TopBar from '../components/layout/TopBar';
import AnimationManager from '../components/AnimationManager';

const MainLayout = ({ children }) => {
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
 */