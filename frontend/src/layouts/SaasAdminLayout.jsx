import React, { useState, useEffect } from 'react';
import { Outlet, NavLink, useNavigate, useLocation } from 'react-router-dom';
import {
  MdDashboard,
  MdBusiness,
  MdCardMembership,
  MdCheckCircleOutline,
  MdErrorOutline,
  MdCurrencyRupee,
  MdAddCircleOutline,
  MdEmail,
  MdArrowBack,
  MdLogout,
  MdMenu,
  MdAdminPanelSettings,
  MdArrowDropDown,
  MdPerson,
  MdSettings,
  MdSecurity,
  MdNotificationsNone
} from 'react-icons/md';

const SaasAdminLayout = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [expiringTenants, setExpiringTenants] = useState([]);

  const isAuthenticated = localStorage.getItem('isAuthenticated') === 'true';
  const storedUser = (() => {
    try {
      return JSON.parse(localStorage.getItem('userData') || '{}');
    } catch {
      return {};
    }
  })();
  const isSuperAdmin = isAuthenticated && String(storedUser.role || '').toUpperCase() === 'SUPER_ADMIN';

  useEffect(() => {
    if (!isSuperAdmin) {
      navigate('/login', { replace: true });
    }
  }, [isSuperAdmin, navigate]);

  useEffect(() => {
    fetch('/api/v1/saas/tenants')
      .then((r) => (r.ok ? r.json() : []))
      .then((list) => {
        if (!Array.isArray(list)) return;
        const now = Date.now();
        const soon = list
          .filter((t) => t.expiryDate)
          .map((t) => {
            const daysLeft = Math.ceil((new Date(t.expiryDate).getTime() - now) / (1000 * 60 * 60 * 24));
            return { ...t, daysLeft };
          })
          .filter((t) => t.daysLeft <= 7);
        setExpiringTenants(soon);
      })
      .catch(() => {});
  }, [location.pathname]);

  const getHeaderMeta = (pathname) => {
    if (pathname === '/saas-admin' || pathname === '/saas-admin/') {
      return { title: 'SaaS Overview', breadcrumb: 'Home / SaaS Admin', showBack: false };
    }
    if (pathname.startsWith('/saas-admin/tenants')) {
      return { title: 'Tenants / Companies', breadcrumb: 'Home / Tenants / Back', showBack: true };
    }
    if (pathname.startsWith('/saas-admin/subscriptions')) {
      return { title: 'Active Subscriptions', breadcrumb: 'Home / Active Subscriptions / Back', showBack: true };
    }
    if (pathname.startsWith('/saas-admin/expired')) {
      return { title: 'Expired & Suspended', breadcrumb: 'Home / Expired & Suspended / Back', showBack: true };
    }
    if (pathname.startsWith('/saas-admin/billing')) {
      return { title: 'Revenue & Billing', breadcrumb: 'Home / Revenue & Billing / Back', showBack: true };
    }
    if (pathname.startsWith('/saas-admin/onboard')) {
      return { title: 'Onboard New Company', breadcrumb: 'Home / Onboard Company / Back', showBack: true };
    }
    if (pathname.startsWith('/saas-admin/profile')) {
      return { title: 'SaaS Admin Profile', breadcrumb: 'Home / Profile / Back', showBack: true };
    }
    if (pathname.startsWith('/saas-admin/settings')) {
      return { title: 'SaaS Settings', breadcrumb: 'Home / Settings / Back', showBack: true };
    }
    if (pathname.startsWith('/saas-admin/access')) {
      return { title: 'Module Access', breadcrumb: 'Home / Module Access / Back', showBack: true };
    }
    if (pathname.startsWith('/saas-admin/plans')) {
      return { title: 'Subscription Plans', breadcrumb: 'Home / SaaS Admin / Subscription Plans / Back', showBack: true };
    }
    if (pathname.startsWith('/saas-admin/leads/')) {
      return { title: 'Lead Details', breadcrumb: 'Home / SaaS Admin / Demo Leads / Details / Back', showBack: true };
    }
    if (pathname.startsWith('/saas-admin/leads')) {
      return { title: 'Demo Leads', breadcrumb: 'Home / SaaS Admin / Demo Leads / Back', showBack: true };
    }
    return { title: 'SaaS Master Administration', breadcrumb: 'Home / SaaS Admin', showBack: false };
  };

  const headerMeta = getHeaderMeta(location.pathname);

  const userData = (() => {
    try {
      const saasProfile = JSON.parse(localStorage.getItem('saasAdminProfile') || 'null');
      if (saasProfile && saasProfile.name) return saasProfile;
      return { name: 'Super Admin', email: 'saasadmin@codervu.com', role: 'SUPER_ADMIN' };
    } catch {
      return { name: 'Super Admin', email: 'saasadmin@codervu.com', role: 'SUPER_ADMIN' };
    }
  })();

  const handleLogout = () => {
    localStorage.removeItem('isAuthenticated');
    localStorage.removeItem('token');
    localStorage.removeItem('userData');
    navigate('/login');
  };

  const navItems = [
    { path: '/saas-admin', label: 'SaaS Overview', icon: <MdDashboard size={18} />, end: true },
    { path: '/saas-admin/tenants', label: 'Tenants / Companies', icon: <MdBusiness size={18} /> },
    { path: '/saas-admin/subscriptions', label: 'Active Subscriptions', icon: <MdCheckCircleOutline size={18} /> },
    { path: '/saas-admin/expired', label: 'Expired & Suspended', icon: <MdErrorOutline size={18} /> },
    { path: '/saas-admin/billing', label: 'Revenue & Billing', icon: <MdCurrencyRupee size={18} /> },
    { path: '/saas-admin/plans', label: 'Subscription Plans', icon: <MdCardMembership size={18} />, badge: '3' },
    { path: '/saas-admin/access', label: 'Module Access', icon: <MdSecurity size={18} /> },
    { path: '/saas-admin/leads', label: 'Demo Leads', icon: <MdEmail size={18} /> },
    { path: '/saas-admin/onboard', label: 'Onboard Company', icon: <MdAddCircleOutline size={18} /> },
  ];

  const navLinkStyle = ({ isActive }) => ({
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    padding: '10px 14px',
    borderRadius: '8px',
    textDecoration: 'none',
    fontSize: '13.5px',
    fontWeight: isActive ? 600 : 500,
    color: isActive ? '#ffffff' : '#334155',
    background: isActive ? '#2563eb' : 'transparent',
    transition: 'all 0.15s ease',
    marginBottom: '4px',
  });

  if (!isSuperAdmin) {
    return null;
  }

  return (
    <div style={{ display: 'flex', height: '100vh', width: '100%', maxWidth: '100vw', overflow: 'hidden', background: '#f8fafc', color: '#0f172a', fontFamily: 'Inter, sans-serif' }}>
      <style>{`
        .saas-mobile-menu-btn { display: none; }
        .saas-sidebar-backdrop { display: none; }
        .saas-main-content { flex: 1; padding: 28px 32px; overflow-y: auto; }
        @media (max-width: 768px) {
          .saas-mobile-menu-btn { display: flex !important; }
          .saas-sidebar {
            position: fixed !important;
            left: 0;
            top: 0;
            bottom: 0;
            z-index: 200;
            transform: translateX(-100%);
            transition: transform 0.25s ease;
          }
          .saas-sidebar.open {
            transform: translateX(0);
          }
          .saas-sidebar-backdrop.open {
            display: block;
            position: fixed;
            inset: 0;
            background: rgba(15, 23, 42, 0.45);
            z-index: 150;
          }
          .saas-main-content {
            padding: 14px !important;
            overflow-x: hidden !important;
            width: 100% !important;
            box-sizing: border-box !important;
          }
          .saas-topbar {
            padding: 0 12px !important;
          }
          .saas-profile-text {
            display: none !important;
          }
          .saas-breadcrumb {
            display: none !important;
          }
        }
      `}</style>
      <div
        className={`saas-sidebar-backdrop ${sidebarOpen ? 'open' : ''}`}
        onClick={() => setSidebarOpen(false)}
      />
      {/* Sidebar */}
      <aside className={`saas-sidebar ${sidebarOpen ? 'open' : ''}`} style={{
        width: '240px',
        flexShrink: 0,
        background: '#ffffff',
        borderRight: '1px solid #e2e8f0',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: '16px 12px',
        position: 'sticky',
        top: 0,
        height: '100vh',
        overflowY: 'auto',
      }}>
        <div>
          {/* Brand */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '4px 8px 20px', borderBottom: '1px solid #f1f5f9', marginBottom: '16px' }}>
            <div style={{
              width: 34, height: 34, borderRadius: '8px',
              background: '#2563eb', color: '#fff',
              display: 'flex', alignItems: 'center', justifyContent: 'center'
            }}>
              <MdAdminPanelSettings size={20} />
            </div>
            <div>
              <div style={{ fontWeight: 700, fontSize: '15px', color: '#0f172a', lineHeight: 1.2 }}>TMS SaaS</div>
              <div style={{ fontSize: '11px', color: '#64748b' }}>Master Admin</div>
            </div>
          </div>

          <div style={{ fontSize: '11px', fontWeight: 700, color: '#94a3b8', letterSpacing: '0.05em', padding: '0 10px 8px' }}>
            SAAS MANAGEMENT
          </div>
          {navItems.map((item) => (
            <NavLink key={item.path} to={item.path} end={item.end} style={navLinkStyle} onClick={() => setSidebarOpen(false)}>
              {item.icon}
              <span style={{ flex: 1 }}>{item.label}</span>
              {item.badge && (
                <span style={{
                  fontSize: '10px',
                  fontWeight: 700,
                  padding: '2px 7px',
                  borderRadius: '999px',
                  background: '#dbeafe',
                  color: '#1d4ed8',
                }}>
                  {item.badge}
                </span>
              )}
            </NavLink>
          ))}
        </div>

        <div style={{ borderTop: '1px solid #f1f5f9', paddingTop: '12px' }}>
          <button
            onClick={handleLogout}
            style={{
              display: 'flex', alignItems: 'center', gap: '10px', width: '100%',
              padding: '10px 14px', borderRadius: '8px', border: 'none',
              background: 'transparent', color: '#ef4444', fontSize: '13.5px',
              fontWeight: 500, cursor: 'pointer'
            }}
          >
            <MdLogout size={18} />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0, height: '100vh', overflowY: 'auto' }}>
        {/* Top Header */}
        <header style={{
          height: '64px',
          background: '#ffffff',
          borderBottom: '1px solid #e2e8f0',
          padding: '0 24px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <button
              className="saas-mobile-menu-btn"
              onClick={() => setSidebarOpen(!sidebarOpen)}
              style={{
                display: 'none', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '8px',
                width: 36, height: 36, alignItems: 'center', justifyContent: 'center',
                cursor: 'pointer', color: '#334155'
              }}
            >
              <MdMenu size={22} />
            </button>
            {headerMeta.showBack && (
              <button
                onClick={() => {
                  if (typeof window.__saasAccessBack === 'function') {
                    window.__saasAccessBack();
                  } else if (location.pathname.startsWith('/saas-admin/leads/')) {
                    navigate('/saas-admin/leads');
                  } else {
                    navigate('/saas-admin');
                  }
                }}
                title="Go Back"
                style={{
                  width: 34, height: 34, borderRadius: '8px',
                  background: '#f1f5f9', border: '1px solid #e2e8f0',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  cursor: 'pointer', color: '#334155'
                }}
              >
                <MdArrowBack size={18} />
              </button>
            )}
            <div>
              <div style={{ fontSize: '15px', fontWeight: 600, color: '#0f172a' }}>{headerMeta.title}</div>
              <div className="saas-breadcrumb" style={{ fontSize: '12px', color: '#64748b', display: 'flex', alignItems: 'center', gap: '4px', flexWrap: 'wrap' }}>
                <span onClick={() => navigate('/saas-admin')} style={{ cursor: 'pointer', color: '#2563eb' }}>Home</span>
                {location.pathname !== '/saas-admin' && location.pathname !== '/saas-admin/' && (
                  <>
                    <span>/</span>
                    <span
                      onClick={() => location.pathname.startsWith('/saas-admin/leads/') && navigate('/saas-admin/leads')}
                      style={{ cursor: location.pathname.startsWith('/saas-admin/leads/') ? 'pointer' : 'default', color: location.pathname.startsWith('/saas-admin/leads/') ? '#2563eb' : '#64748b' }}
                    >
                      {location.pathname.startsWith('/saas-admin/leads/') ? 'Demo Leads' : headerMeta.title}
                    </span>
                    {location.pathname.startsWith('/saas-admin/leads/') && (
                      <>
                        <span>/</span>
                        <span>Details</span>
                      </>
                    )}
                    <span>/</span>
                    <span
                      onClick={() => {
                        if (typeof window.__saasAccessBack === 'function') {
                          window.__saasAccessBack();
                        } else if (location.pathname.startsWith('/saas-admin/leads/')) {
                          navigate('/saas-admin/leads');
                        } else {
                          navigate('/saas-admin');
                        }
                      }}
                      style={{ cursor: 'pointer', color: '#2563eb', fontWeight: 500 }}
                    >Back</span>
                  </>
                )}
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', position: 'relative' }}>
            {/* Notification Bell */}
            <div style={{ position: 'relative' }}>
              <button
                onClick={() => {
                  setNotifOpen((o) => !o);
                  setProfileMenuOpen(false);
                }}
                title="Expiring Plan Notifications"
                style={{
                  position: 'relative', background: '#f8fafc', border: '1px solid #e2e8f0',
                  borderRadius: '8px', width: 36, height: 36, display: 'flex',
                  alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: '#334155'
                }}
              >
                <MdNotificationsNone size={20} />
                {expiringTenants.length > 0 && (
                  <span style={{
                    position: 'absolute', top: '-4px', right: '-4px',
                    background: '#ef4444', color: '#fff', fontSize: '10px', fontWeight: 700,
                    minWidth: '17px', height: '17px', borderRadius: '999px',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '0 4px'
                  }}>
                    {expiringTenants.length}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div style={{
                  position: 'absolute', right: 0, top: '44px', width: '300px',
                  background: '#fff', border: '1px solid #e2e8f0', borderRadius: '10px',
                  boxShadow: '0 10px 25px rgba(15,23,42,0.12)', zIndex: 100, overflow: 'hidden'
                }}>
                  <div style={{ padding: '10px 14px', borderBottom: '1px solid #f1f5f9', fontWeight: 700, fontSize: '13px', color: '#0f172a' }}>
                    Plan Expiry Alerts (≤ 7 Days)
                  </div>
                  {expiringTenants.length === 0 ? (
                    <div style={{ padding: '16px 14px', fontSize: '12.5px', color: '#64748b', textAlign: 'center' }}>
                      No plans expiring within 7 days.
                    </div>
                  ) : (
                    <div style={{ maxHeight: '260px', overflowY: 'auto' }}>
                      {expiringTenants.map((t) => (
                        <div
                          key={t.id}
                          onClick={() => {
                            setNotifOpen(false);
                            navigate('/saas-admin/tenants');
                          }}
                          style={{
                            padding: '10px 14px', borderBottom: '1px solid #f8fafc',
                            cursor: 'pointer', fontSize: '12.5px'
                          }}
                        >
                          <div style={{ fontWeight: 600, color: '#0f172a' }}>{t.companyName}</div>
                          <div style={{ color: t.daysLeft <= 0 ? '#dc2626' : '#d97706', fontWeight: 600, marginTop: '2px' }}>
                            {t.daysLeft <= 0
                              ? 'Plan Expired! Renew immediately.'
                              : `Plan expiring in ${t.daysLeft} day${t.daysLeft === 1 ? '' : 's'}`}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            <div
              onClick={() => {
                setProfileMenuOpen((o) => !o);
                setNotifOpen(false);
              }}
              style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer', padding: '4px 8px', borderRadius: '8px' }}
            >
              <div style={{
                width: 34, height: 34, borderRadius: '50%',
                background: '#7c3aed', color: '#fff',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontWeight: 700, fontSize: '14px'
              }}>
                {(userData.name || 'S').charAt(0).toUpperCase()}
              </div>
              <div className="saas-profile-text">
                <div style={{ fontSize: '13px', fontWeight: 600, color: '#0f172a', lineHeight: 1.2 }}>{userData.name || 'Super Admin'}</div>
                <div style={{ fontSize: '11px', color: '#7c3aed', fontWeight: 500 }}>{userData.role || 'SUPER_ADMIN'}</div>
              </div>
              <MdArrowDropDown size={20} color="#64748b" />
            </div>

            {profileMenuOpen && (
              <div style={{
                position: 'absolute', right: 0, top: '48px', width: '220px',
                background: '#fff', border: '1px solid #e2e8f0', borderRadius: '10px',
                boxShadow: '0 10px 25px -5px rgba(0,0,0,0.1)', zIndex: 200, overflow: 'hidden'
              }}>
                <div style={{ padding: '12px 14px', borderBottom: '1px solid #f1f5f9' }}>
                  <div style={{ fontSize: '13.5px', fontWeight: 600, color: '#0f172a' }}>{userData.name || 'Super Admin'}</div>
                  <div style={{ fontSize: '12px', color: '#64748b', marginTop: '2px' }}>{userData.email || 'superadmin@tms.com'}</div>
                </div>
                <div style={{ padding: '6px 0' }}>
                  <div
                    onClick={() => { setProfileMenuOpen(false); navigate('/saas-admin/profile'); }}
                    style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '9px 14px', fontSize: '13px', color: '#334155', cursor: 'pointer' }}
                  >
                    <MdPerson size={17} color="#2563eb" /> My Profile
                  </div>
                </div>
                <div style={{ borderTop: '1px solid #f1f5f9', padding: '6px 0' }}>
                  <div
                    onClick={handleLogout}
                    style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '9px 14px', fontSize: '13px', color: '#ef4444', cursor: 'pointer', fontWeight: 500 }}
                  >
                    <MdLogout size={17} /> Logout
                  </div>
                </div>
              </div>
            )}
          </div>
        </header>

        {/* Page Body */}
        <main style={{ flex: 1, padding: '24px', overflowY: 'auto' }}>
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default SaasAdminLayout;
