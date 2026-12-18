import React, { useEffect, useState } from 'react';
import { MdSecurity, MdBusiness, MdSave, MdCheckBox, MdCheckBoxOutlineBlank, MdArrowBack, MdArrowForward } from 'react-icons/md';
import { useModal } from '../context/ModalContext';

const ALL_MODULES = [
  { key: 'DASHBOARD', label: 'Dashboard', desc: 'Main system overview & KPIs' },
  { key: 'NEW_TRIP', label: 'New Trip', desc: 'Trip planner & route calculator' },
  { key: 'DRIVER_APP', label: 'Driver App', desc: 'Mobile driver portal & updates' },
  { key: 'ORDERS', label: 'Orders', desc: 'Customer orders & booking requests' },
  { key: 'FLEET', label: 'Vehicles', desc: 'Vehicle master, bulk upload & maintenance' },
  { key: 'DRIVERS', label: 'Drivers', desc: 'Driver profiles, licenses & assignments' },
  { key: 'TRIPS', label: 'Trips', desc: 'Ongoing & completed freight trips' },
  { key: 'LR_BILTY', label: 'LR / Bilty', desc: 'Lorry receipts & bilty generation' },
  { key: 'TRACKING', label: 'Live Tracking', desc: 'Real-time GPS vehicle tracking' },
  { key: 'FASTAG', label: 'FASTag & Tolls', desc: 'Toll plaza tracking & wallet sync' },
  { key: 'WHATSAPP', label: 'WhatsApp Int.', desc: 'Automated trip & POD alerts' },
  { key: 'FINANCE', label: 'Billing / Invoices', desc: 'Customer billing, invoices & Tally export' },
  { key: 'EXPENSES', label: 'Expenses', desc: 'Trip, vehicle & office expenses' },
  { key: 'PROFIT_LOSS', label: 'Profit & Loss', desc: 'Revenue, cost & net profit analytics' },
  { key: 'GST', label: 'GST', desc: 'GST filing, RCM & E-Way bill' },
  { key: 'LOANS', label: 'Loans / EMI', desc: 'Vehicle loans & EMI schedules' },
  { key: 'CASH_BANK', label: 'Cash / Bank', desc: 'Bank accounts & cash ledger' },
  { key: 'FUEL', label: 'Fuel Management', desc: 'Fuel logs & pump payments' },
  { key: 'VENDORS', label: 'Vendors', desc: 'Transport, fuel & maintenance vendors' },
  { key: 'INVENTORY', label: 'Inventory', desc: 'Spare parts, tyres & stock levels' },
  { key: 'ATTENDANCE', label: 'Attendance', desc: 'Daily attendance & leave tracking' },
  { key: 'PAYROLL', label: 'Salary / Payroll', desc: 'Monthly payroll & salary slips' },
  { key: 'STAFF', label: 'Staff & Labor', desc: 'Office staff & labor management' },
  { key: 'DOCUMENTS', label: 'Documents', desc: 'POD, RC, Insurance & Permits' },
  { key: 'ANALYTICS', label: 'Reports', desc: 'KPI dashboards & Excel/PDF exports' },
  { key: 'CONTACT_INQUIRIES', label: 'Contact Inquiries', desc: 'Website demo & contact leads' },
  { key: 'USERS', label: 'Users Management', desc: 'Internal staff & role accounts' },
  { key: 'ACCESS_CONTROL', label: 'Access Control', desc: 'Role permissions & module access' },
  { key: 'AUDIT_LOGS', label: 'Audit Logs', desc: 'System activity & change history' },
  { key: 'API', label: 'Settings & API', desc: 'System settings, backups & webhooks' },
  { key: 'APPEARANCE', label: 'Appearance', desc: 'Theme, branding & sidebar customization' },
];

const SaasAccessControl = () => {
  const { showAlert } = useModal();
  const [tenants, setTenants] = useState([]);
  const [selectedTenant, setSelectedTenant] = useState(null);

  useEffect(() => {
    if (selectedTenant) {
      window.__saasAccessBack = () => setSelectedTenant(null);
    } else {
      delete window.__saasAccessBack;
    }
    return () => { delete window.__saasAccessBack; };
  }, [selectedTenant]);
  const [selectedModules, setSelectedModules] = useState([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const loadTenants = async () => {
      try {
        const res = await fetch('/api/v1/saas/tenants');
        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data)) setTenants(data);
        }
      } catch (err) {
        console.error('Failed to load tenants:', err);
      }
    };
    loadTenants();
  }, []);

  const openCompanyAccess = (tenant) => {
    setSelectedTenant(tenant);
    const mods = String(tenant.enabledModules || '')
      .split(',')
      .map((m) => m.trim().toUpperCase())
      .filter(Boolean);
    setSelectedModules(mods);
  };

  const toggleModule = (key) => {
    setSelectedModules((prev) =>
      prev.includes(key) ? prev.filter((m) => m !== key) : [...prev, key]
    );
  };

  const handleSave = async () => {
    if (!selectedTenant) return;
    setSaving(true);
    const enabledModules = selectedModules.join(',');
    try {
      const res = await fetch(`/api/v1/saas/tenants/${selectedTenant.id}/modules`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ enabledModules }),
      });
      if (res.ok) {
        const updated = await res.json();
        setTenants((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
        setSelectedTenant(updated);
        showAlert(`Module access updated for "${updated.companyName}"!`);
      } else {
        showAlert('Failed to update module access.');
      }
    } catch (err) {
      showAlert('Error saving module access.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h1 style={{ margin: 0, fontSize: '22px', fontWeight: 700, color: '#0f172a' }}>
            {selectedTenant ? `${selectedTenant.companyName} — Module Access` : 'Company Module Access'}
          </h1>
          <p style={{ margin: '4px 0 0', fontSize: '13px', color: '#64748b' }}>
            {selectedTenant
              ? 'Select the TMS modules this company can access'
              : 'Tap any company below to manage its module permissions'}
          </p>
        </div>

        {selectedTenant && (
          <button
            onClick={() => setSelectedTenant(null)}
            style={{
              background: '#fff',
              border: '1px solid #cbd5e1',
              color: '#334155',
              padding: '8px 14px',
              borderRadius: '8px',
              fontSize: '13px',
              fontWeight: 600,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
            }}
          >
            <MdArrowBack size={16} /> All Companies
          </button>
        )}
      </div>

      {/* Step 1: Full-Width Company Cards Grid */}
      {!selectedTenant && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '16px' }}>
          {tenants.map((t) => {
            const modCount = String(t.enabledModules || '').split(',').filter(Boolean).length;
            return (
              <div
                key={t.id}
                onClick={() => openCompanyAccess(t)}
                style={{
                  background: '#fff',
                  border: '1px solid #e2e8f0',
                  borderTop: '3px solid #2563eb',
                  borderRadius: '12px',
                  padding: '20px',
                  cursor: 'pointer',
                  transition: 'box-shadow 0.15s ease',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  gap: '14px',
                }}
              >
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                    <div style={{ width: 36, height: 36, borderRadius: '8px', background: '#eff6ff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <MdBusiness size={20} color="#2563eb" />
                    </div>
                    <span className={`status-badge ${String(t.status || '').toLowerCase()}`}>{t.status}</span>
                  </div>
                  <div style={{ fontSize: '16px', fontWeight: 700, color: '#0f172a' }}>{t.companyName}</div>
                  <div style={{ fontSize: '12px', color: '#64748b', marginTop: '4px' }}>
                    {t.ownerEmail || t.companyCode}
                  </div>
                </div>

                <div style={{ borderTop: '1px solid #f1f5f9', paddingTop: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '12px', fontWeight: 600, color: '#475569' }}>{modCount} Modules Enabled</span>
                  <span style={{ fontSize: '12.5px', fontWeight: 600, color: '#2563eb', display: 'flex', alignItems: 'center', gap: '4px' }}>
                    Manage Access <MdArrowForward size={15} />
                  </span>
                </div>
              </div>
            );
          })}
          {tenants.length === 0 && (
            <div style={{ gridColumn: '1 / -1', background: '#fff', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '40px', textAlign: 'center', color: '#64748b' }}>
              No companies found.
            </div>
          )}
        </div>
      )}

      {/* Step 2: Full-Width Module Checkboxes */}
      {selectedTenant && (
        <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '24px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '12px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <MdSecurity size={22} color="#2563eb" />
              <div>
                <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 700, color: '#0f172a' }}>
                  Enabled Modules ({selectedModules.length} / {ALL_MODULES.length})
                </h3>
                <div style={{ fontSize: '12px', color: '#64748b' }}>
                  Checked modules will be accessible to {selectedTenant.companyName} users
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              <button
                type="button"
                onClick={() => setSelectedModules(ALL_MODULES.map((m) => m.key))}
                style={{ background: '#f1f5f9', border: 'none', color: '#334155', padding: '8px 12px', borderRadius: '8px', fontSize: '12.5px', fontWeight: 600, cursor: 'pointer' }}
              >
                Select All
              </button>
              <button
                type="button"
                onClick={() => setSelectedModules([])}
                style={{ background: '#f1f5f9', border: 'none', color: '#334155', padding: '8px 12px', borderRadius: '8px', fontSize: '12.5px', fontWeight: 600, cursor: 'pointer' }}
              >
                Clear All
              </button>
              <button
                onClick={handleSave}
                disabled={saving}
                style={{
                  background: '#2563eb',
                  color: '#fff',
                  border: 'none',
                  padding: '9px 18px',
                  borderRadius: '8px',
                  fontWeight: 600,
                  fontSize: '13px',
                  cursor: saving ? 'not-allowed' : 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                }}
              >
                <MdSave size={16} /> {saving ? 'Saving...' : 'Save Access'}
              </button>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '12px' }}>
            {ALL_MODULES.map((mod) => {
              const checked = selectedModules.includes(mod.key);
              return (
                <div
                  key={mod.key}
                  onClick={() => toggleModule(mod.key)}
                  style={{
                    padding: '14px 16px',
                    borderRadius: '10px',
                    border: checked ? '1px solid #2563eb' : '1px solid #e2e8f0',
                    background: checked ? '#eff6ff' : '#fff',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: '12px',
                  }}
                >
                  {checked
                    ? <MdCheckBox size={22} color="#2563eb" style={{ flexShrink: 0, marginTop: '1px' }} />
                    : <MdCheckBoxOutlineBlank size={22} color="#94a3b8" style={{ flexShrink: 0, marginTop: '1px' }} />
                  }
                  <div>
                    <div style={{ fontSize: '14px', fontWeight: 600, color: '#0f172a' }}>{mod.label}</div>
                    <div style={{ fontSize: '12px', color: '#64748b', marginTop: '2px' }}>{mod.desc}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

export default SaasAccessControl;
