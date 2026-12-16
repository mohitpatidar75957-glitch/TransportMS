import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MdBusiness, MdAdd, MdArrowForward } from 'react-icons/md';

const SaasDashboard = () => {
  const navigate = useNavigate();
  const [overview, setOverview] = useState({
    totalTenants: 0,
    activeTenants: 0,
    trialTenants: 0,
    suspendedTenants: 0,
    totalVehicles: 0,
    mrr: 0,
    plansCount: 3,
  });
  const [tenants, setTenants] = useState([]);
  const [liveTime, setLiveTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setLiveTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const loadData = async () => {
      try {
        const [ovRes, tRes] = await Promise.all([
          fetch('/api/v1/saas/overview'),
          fetch('/api/v1/saas/tenants'),
        ]);
        if (ovRes.ok) setOverview(await ovRes.json());
        if (tRes.ok) setTenants(await tRes.json());
      } catch (err) {
        console.error('Failed to load SaaS overview:', err);
      }
    };
    loadData();
    const interval = setInterval(loadData, 10000);
    return () => clearInterval(interval);
  }, []);

  const cardStyle = (topColor) => ({
    background: '#ffffff',
    border: '1px solid #e2e8f0',
    borderTop: `3px solid ${topColor}`,
    borderRadius: '10px',
    padding: '18px 20px',
    boxShadow: '0 1px 2px rgba(0,0,0,0.03)',
  });

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h1 style={{ fontSize: '24px', fontWeight: 700, color: '#0f172a', margin: 0 }}>SaaS Overview</h1>
          <p style={{ fontSize: '13px', color: '#64748b', margin: '4px 0 0' }}>
            Multi-tenant companies, subscriptions, and platform metrics
          </p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
          <div style={{
            padding: '8px 14px',
            borderRadius: '8px',
            background: '#ffffff',
            border: '1px solid #e2e8f0',
            fontSize: '12.5px',
            fontWeight: 600,
            color: '#334155',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
          }}>
            <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#10b981', display: 'inline-block' }} />
            <span>
              {liveTime.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })} •{' '}
              {liveTime.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true })}
            </span>
          </div>
          <button
            onClick={() => navigate('/saas-admin/tenants')}
            style={{
              background: '#2563eb',
              color: '#fff',
              border: 'none',
              padding: '10px 16px',
              borderRadius: '8px',
              fontWeight: 600,
              fontSize: '13px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
            }}
          >
            <MdAdd size={18} /> Create New Company
          </button>
        </div>
      </div>

      {/* 4 Top-Bordered KPI Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px' }}>
        <div style={cardStyle('#2563eb')}>
          <div style={{ fontSize: '11px', fontWeight: 700, color: '#64748b', letterSpacing: '0.04em', marginBottom: '8px' }}>TOTAL COMPANIES</div>
          <div style={{ fontSize: '28px', fontWeight: 700, color: '#0f172a', lineHeight: 1.1 }}>{overview.totalTenants}</div>
          <div style={{ fontSize: '12px', color: '#64748b', marginTop: '6px' }}>{overview.activeTenants} Active • {overview.suspendedTenants} Suspended</div>
        </div>

        <div style={cardStyle('#0284c7')}>
          <div style={{ fontSize: '11px', fontWeight: 700, color: '#64748b', letterSpacing: '0.04em', marginBottom: '8px' }}>MONTHLY REVENUE (MRR)</div>
          <div style={{ fontSize: '28px', fontWeight: 700, color: '#0f172a', lineHeight: 1.1 }}>₹{Number(overview.mrr || 0).toLocaleString('en-IN')}</div>
          <div style={{ fontSize: '12px', color: '#64748b', marginTop: '6px' }}>Monthly plan revenue</div>
        </div>

        <div style={cardStyle('#10b981')}>
          <div style={{ fontSize: '11px', fontWeight: 700, color: '#64748b', letterSpacing: '0.04em', marginBottom: '8px' }}>ANNUAL REVENUE (ARR)</div>
          <div style={{ fontSize: '28px', fontWeight: 700, color: '#0f172a', lineHeight: 1.1 }}>₹{Number(overview.arr || 0).toLocaleString('en-IN')}</div>
          <div style={{ fontSize: '12px', color: '#64748b', marginTop: '6px' }}>Annual plan revenue</div>
        </div>

        <div style={cardStyle('#7c3aed')}>
          <div style={{ fontSize: '11px', fontWeight: 700, color: '#64748b', letterSpacing: '0.04em', marginBottom: '8px' }}>TOTAL REVENUE</div>
          <div style={{ fontSize: '28px', fontWeight: 700, color: '#0f172a', lineHeight: 1.1 }}>₹{Number((overview.mrr || 0) + (overview.arr || 0)).toLocaleString('en-IN')}</div>
          <div style={{ fontSize: '12px', color: '#64748b', marginTop: '6px' }}>Monthly + Annual combined</div>
        </div>
      </div>

      {/* Recent Tenants Table */}
      <div style={{ marginTop: '24px', padding: '20px', background: '#ffffff', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 600, color: '#0f172a', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <MdBusiness size={18} color="#2563eb" /> Registered Companies
          </h3>
          <button
            onClick={() => navigate('/saas-admin/tenants')}
            style={{ background: 'transparent', border: 'none', color: '#2563eb', fontWeight: 600, fontSize: '13px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}
          >
            Manage All <MdArrowForward size={15} />
          </button>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid #e2e8f0', textAlign: 'left', color: '#64748b' }}>
                <th style={{ padding: '10px 12px' }}>Company</th>
                <th style={{ padding: '10px 12px' }}>Code</th>
                <th style={{ padding: '10px 12px' }}>Owner</th>
                <th style={{ padding: '10px 12px' }}>Status</th>
                <th style={{ padding: '10px 12px' }}>Max Vehicles</th>
              </tr>
            </thead>
            <tbody>
              {tenants.slice(0, 6).map((t) => (
                <tr key={t.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                  <td style={{ padding: '12px', fontWeight: 600, color: '#0f172a' }}>{t.companyName}</td>
                  <td style={{ padding: '12px', fontFamily: 'monospace', color: '#475569' }}>{t.companyCode}</td>
                  <td style={{ padding: '12px', color: '#475569' }}>{t.ownerEmail || '—'}</td>
                  <td style={{ padding: '12px' }}>
                    <span className={`status-badge ${String(t.status || '').toLowerCase()}`}>
                      {t.status}
                    </span>
                  </td>
                  <td style={{ padding: '12px', color: '#0f172a' }}>
                    {t.maxVehicles === -1 ? 'Unlimited' : t.maxVehicles}
                  </td>
                </tr>
              ))}
              {tenants.length === 0 && (
                <tr>
                  <td colSpan="5" style={{ padding: '24px', textAlign: 'center', color: '#64748b' }}>
                    No companies found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default SaasDashboard;
