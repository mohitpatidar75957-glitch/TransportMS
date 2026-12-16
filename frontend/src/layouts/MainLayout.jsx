import React, { useState, useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import Header from '../components/Header';
import './MainLayout.css';

const MainLayout = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [planWarning, setPlanWarning] = useState(null);

  useEffect(() => {
    const checkTenantStatus = () => {
      try {
        const userData = JSON.parse(localStorage.getItem('userData') || '{}');
        const tenantId = userData.tenantId;
        const isSuperAdmin = String(userData.role || '').toUpperCase() === 'SUPER_ADMIN';
        if (!tenantId) return;
        fetch('/api/v1/saas/tenants')
          .then((r) => (r.ok ? r.json() : []))
          .then((list) => {
            if (!Array.isArray(list)) return;
            const myTenant = list.find((t) => Number(t.id) === Number(tenantId));
            if (!myTenant) return;
            if (!isSuperAdmin && String(myTenant.status || '').toUpperCase() === 'SUSPENDED') {
              localStorage.removeItem('isAuthenticated');
              localStorage.removeItem('token');
              localStorage.removeItem('userData');
              window.location.href = '/login';
              return;
            }
            if (myTenant.expiryDate) {
              const daysLeft = Math.ceil((new Date(myTenant.expiryDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
              if (daysLeft <= 7) {
                setPlanWarning({ companyName: myTenant.companyName, daysLeft });
              }
            }
          })
          .catch(() => {});
      } catch {
        // ignore
      }
    };
    checkTenantStatus();
    const interval = setInterval(checkTenantStatus, 15000);
    return () => clearInterval(interval);
  }, []);

  const toggleSidebar = () => {
    setIsSidebarOpen(!isSidebarOpen);
  };

  return (
    <div className="main-layout">
      <Sidebar isOpen={isSidebarOpen} toggleSidebar={toggleSidebar} />
      <div className="content-area">
        <Header toggleSidebar={toggleSidebar} />
        <main className="main-content">
          {planWarning && (
            <div style={{
              marginBottom: '16px',
              padding: '12px 16px',
              borderRadius: '10px',
              background: planWarning.daysLeft <= 0 ? '#fef2f2' : '#fffbeb',
              border: `1px solid ${planWarning.daysLeft <= 0 ? '#fecaca' : '#fde68a'}`,
              color: planWarning.daysLeft <= 0 ? '#991b1b' : '#92400e',
              fontSize: '13.5px',
              fontWeight: 600,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '12px'
            }}>
              <span>
                {planWarning.daysLeft <= 0
                  ? `⚠️ ${planWarning.companyName}: Your subscription plan has expired! Please contact SaaS Admin immediately to renew.`
                  : `⚠️ ${planWarning.companyName}: Your subscription plan will expire in ${planWarning.daysLeft} day${planWarning.daysLeft === 1 ? '' : 's'}. Please contact SaaS Admin to renew.`}
              </span>
            </div>
          )}
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default MainLayout;
