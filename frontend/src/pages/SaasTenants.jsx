import React, { useEffect, useState } from 'react';
import { MdAdd, MdBusiness, MdClose, MdSearch, MdDeleteOutline, MdEdit } from 'react-icons/md';
import { useModal } from '../context/ModalContext';
import './Vehicles.css';

const SaasTenants = ({ filterStatus = null }) => {
  const { showAlert, showConfirm } = useModal();
  const [tenants, setTenants] = useState([]);
  const [plans, setPlans] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editTenant, setEditTenant] = useState(null);
  const [renewTenant, setRenewTenant] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    companyName: '',
    companyCode: '',
    ownerName: '',
    ownerEmail: '',
    ownerPhone: '',
    ownerPassword: '',
    planId: '',
    status: 'TRIAL',
  });

  const fetchAll = async () => {
    try {
      const [tRes, pRes] = await Promise.all([
        fetch('/api/v1/saas/tenants'),
        fetch('/api/v1/saas/plans'),
      ]);
      if (tRes.ok) setTenants(await tRes.json());
      if (pRes.ok) {
        const pData = await pRes.json();
        setPlans(pData);
        if (pData.length > 0 && !formData.planId) {
          setFormData((prev) => ({ ...prev, planId: pData[0].id }));
        }
      }
    } catch (err) {
      console.error('Failed to load tenants:', err);
    }
  };

  useEffect(() => {
    fetchAll();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch('/api/v1/saas/tenants', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      if (!res.ok) {
        showAlert(data.message || 'Failed to create company.');
      } else {
        showAlert(`Fresh workspace created for "${data.companyName}"! Owner can now login.`);
        setShowModal(false);
        setFormData({
          companyName: '',
          companyCode: '',
          ownerName: '',
          ownerEmail: '',
          ownerPhone: '',
          ownerPassword: '',
          planId: plans[0]?.id || '',
          status: 'TRIAL',
        });
        fetchAll();
      }
    } catch (err) {
      showAlert('Error creating company.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleStatusChange = async (id, newStatus) => {
    try {
      const res = await fetch(`/api/v1/saas/tenants/${id}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });
      if (res.ok) {
        setTenants((prev) => prev.map((t) => (t.id === id ? { ...t, status: newStatus } : t)));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleRenew = async (tenant, cycle = 'MONTHLY') => {
    try {
      const res = await fetch(`/api/v1/saas/tenants/${tenant.id}/renew`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ cycle }),
      });
      if (res.ok) {
        const updated = await res.json();
        setTenants((prev) => prev.map((t) => (t.id === tenant.id ? updated : t)));
        setRenewTenant(null);
        showAlert(`Renewed "${tenant.companyName}" (${cycle === 'ANNUAL' ? '+1 Year' : '+30 Days'})!`);
      }
    } catch (err) {
      showAlert('Failed to renew subscription.');
    }
  };

  const handleDelete = async (tenant) => {
    const confirmed = await showConfirm(`Are you sure you want to delete "${tenant.companyName}"?`);
    if (!confirmed) return;
    try {
      const res = await fetch(`/api/v1/saas/tenants/${tenant.id}`, { method: 'DELETE' });
      if (res.ok) {
        setTenants((prev) => prev.filter((t) => t.id !== tenant.id));
        showAlert('Company deleted successfully.');
      }
    } catch (err) {
      showAlert('Error deleting company.');
    }
  };

  const getPlanInfo = (planId) => plans.find((p) => p.id === planId);

  const getValidityInfo = (createdAt, expiryDate) => {
    const start = createdAt ? String(createdAt).slice(0, 10) : '—';
    const end = expiryDate ? String(expiryDate).slice(0, 10) : '—';
    let daysLeft = null;
    if (expiryDate) {
      const diff = Math.ceil((new Date(expiryDate) - new Date()) / (1000 * 60 * 60 * 24));
      daysLeft = diff;
    }
    return { start, end, daysLeft };
  };

  const filteredTenants = tenants.filter((t) => {
    if (filterStatus && String(t.status || '').toUpperCase() !== filterStatus) return false;
    const q = searchTerm.toLowerCase();
    return (
      !q ||
      (t.companyName || '').toLowerCase().includes(q) ||
      (t.ownerName || '').toLowerCase().includes(q) ||
      (t.ownerEmail || '').toLowerCase().includes(q) ||
      (t.companyCode || '').toLowerCase().includes(q)
    );
  });

  return (
    <div className="vehicles-container">
      {/* Top Bar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h1 style={{ margin: 0, fontSize: '22px', fontWeight: 700, color: '#0f172a' }}>
            {filterStatus === 'ACTIVE' ? 'Active Subscriptions' : 'All Registered Companies'}
          </h1>
          <p style={{ margin: '4px 0 0', fontSize: '13px', color: '#64748b' }}>
            {filterStatus === 'ACTIVE'
              ? 'Currently active client subscriptions and renewal controls'
              : 'View and manage all transport companies using your platform'}
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
          <div style={{ position: 'relative' }}>
            <MdSearch size={18} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
            <input
              type="text"
              placeholder="Search company or owner..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{
                padding: '9px 12px 9px 34px',
                borderRadius: '8px',
                border: '1px solid #cbd5e1',
                fontSize: '13px',
                width: '230px',
                background: '#fff',
              }}
            />
          </div>
          {filterStatus !== 'ACTIVE' && (
            <button
              onClick={() => setShowModal(true)}
              style={{
                background: '#2563eb',
                color: '#fff',
                border: 'none',
                padding: '9px 16px',
                borderRadius: '8px',
                fontWeight: 600,
                fontSize: '13px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
              }}
            >
              <MdAdd size={18} /> Add Company
            </button>
          )}
        </div>
      </div>

      <div className="panel" style={{ padding: '20px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
          <MdBusiness size={20} color="#2563eb" />
          <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 600, color: '#0f172a' }}>
            Registered Client Companies
          </h3>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', minWidth: '720px', borderCollapse: 'collapse', fontSize: '13px' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid #e2e8f0', textAlign: 'left', color: '#64748b', fontSize: '11px', letterSpacing: '0.04em' }}>
                <th style={{ padding: '12px' }}>COMPANY & OWNER</th>
                <th style={{ padding: '12px' }}>PLAN</th>
                <th style={{ padding: '12px' }}>LIMITS</th>
                <th style={{ padding: '12px' }}>VALIDITY</th>
                <th style={{ padding: '12px' }}>STATUS</th>
                {filterStatus !== 'ACTIVE' && <th style={{ padding: '12px' }}>ACTIONS</th>}
              </tr>
            </thead>
            <tbody>
              {filteredTenants.map((t) => {
                const plan = getPlanInfo(t.planId);
                const val = getValidityInfo(t.createdAt, t.expiryDate);
                const isSuspended = String(t.status || '').toUpperCase() === 'SUSPENDED';

                return (
                  <tr key={t.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                    <td style={{ padding: '14px 12px' }}>
                      <div style={{ fontWeight: 600, color: '#0f172a', fontSize: '14px' }}>{t.companyName}</div>
                      <div style={{ color: '#64748b', fontSize: '12px', marginTop: '2px' }}>
                        {t.ownerName || 'Owner'} • {t.ownerEmail || '—'}
                      </div>
                    </td>
                    <td style={{ padding: '14px 12px' }}>
                      <div style={{ fontWeight: 700, color: '#2563eb', fontSize: '12px' }}>
                        {plan ? plan.name.toUpperCase() : 'CUSTOM'}
                      </div>
                      <div style={{ color: '#64748b', fontSize: '12px' }}>
                        {plan && plan.monthlyPrice > 0 ? `₹${Number(plan.monthlyPrice).toLocaleString('en-IN')}/month` : 'Custom'}
                      </div>
                    </td>
                    <td style={{ padding: '14px 12px', color: '#334155', fontWeight: 500 }}>
                      {t.maxVehicles === -1 ? 'Unlimited' : `${t.maxVehicles} Vehicles`} • {t.maxUsers === -1 ? 'Unlimited' : `${t.maxUsers} Users`}
                    </td>
                    <td style={{ padding: '14px 12px' }}>
                      <div style={{ color: '#0f172a', fontSize: '12.5px', fontWeight: 500 }}>
                        {val.start} → {val.end}
                      </div>
                      {val.daysLeft !== null && (
                        <div style={{ fontSize: '11.5px', color: val.daysLeft <= 5 ? '#dc2626' : '#16a34a', fontWeight: 600 }}>
                          {val.daysLeft > 0 ? `${val.daysLeft} days left` : 'Expired'}
                        </div>
                      )}
                    </td>
                    <td style={{ padding: '14px 12px' }}>
                      <span className={`status-badge ${String(t.status || '').toLowerCase()}`}>{t.status}</span>
                    </td>
                    {filterStatus !== 'ACTIVE' && (
                    <td style={{ padding: '14px 12px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <button
                          onClick={() => setEditTenant({
                            id: t.id,
                            companyName: t.companyName || '',
                            ownerName: t.ownerName || '',
                            planId: t.planId || '',
                            maxVehicles: t.maxVehicles ?? 25,
                            expiryDate: t.expiryDate ? String(t.expiryDate).slice(0, 10) : ''
                          })}
                          title="Edit Company"
                          style={{
                            background: '#f8fafc', border: '1px solid #cbd5e1', color: '#334155',
                            borderRadius: '6px', padding: '5px 8px', fontSize: '12px', fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px'
                          }}
                        >
                          <MdEdit size={14} /> Edit
                        </button>
                        <button
                          onClick={() => setRenewTenant(t)}
                          style={{
                            background: '#eff6ff', border: '1px solid #bfdbfe', color: '#2563eb',
                            borderRadius: '6px', padding: '5px 10px', fontSize: '12px', fontWeight: 600, cursor: 'pointer'
                          }}
                        >
                          Renew
                        </button>
                        <button
                          onClick={() => handleStatusChange(t.id, isSuspended ? 'ACTIVE' : 'SUSPENDED')}
                          style={{
                            background: isSuspended ? '#10b981' : '#ef4444', border: 'none', color: '#fff',
                            borderRadius: '6px', padding: '5px 10px', fontSize: '12px', fontWeight: 600, cursor: 'pointer'
                          }}
                        >
                          {isSuspended ? 'Activate' : 'Suspend'}
                        </button>
                        <button
                          onClick={() => handleDelete(t)}
                          title="Delete Company"
                          style={{
                            background: '#fef2f2', border: '1px solid #fecaca', color: '#dc2626',
                            borderRadius: '6px', padding: '5px 7px', cursor: 'pointer', display: 'flex', alignItems: 'center'
                          }}
                        >
                          <MdDeleteOutline size={15} />
                        </button>
                      </div>
                    </td>
                    )}
                  </tr>
                );
              })}
              {filteredTenants.length === 0 && (
                <tr>
                  <td colSpan="6" style={{ padding: '24px', textAlign: 'center', color: '#64748b' }}>
                    No companies found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create Fresh Company Modal */}
      {showModal && (
        <div style={{
          position: 'fixed', inset: 0, background: 'rgba(15, 23, 42, 0.5)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '16px'
        }}>
          <div style={{ background: '#fff', borderRadius: '12px', width: '100%', maxWidth: '500px', padding: '24px', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.1)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <h3 style={{ margin: 0, fontSize: '18px', fontWeight: 700, color: '#0f172a' }}>
                Create Fresh Company Workspace
              </h3>
              <button onClick={() => setShowModal(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748b' }}>
                <MdClose size={22} />
              </button>
            </div>

            <form onSubmit={handleCreate} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <input
                type="text"
                placeholder="Company Name *"
                value={formData.companyName}
                onChange={(e) => setFormData({ ...formData, companyName: e.target.value })}
                required
                style={{ padding: '10px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '14px' }}
              />
              <input
                type="text"
                placeholder="Company Code (e.g. SHARMA-01)"
                value={formData.companyCode}
                onChange={(e) => setFormData({ ...formData, companyCode: e.target.value })}
                style={{ padding: '10px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '14px' }}
              />
              <input
                type="text"
                placeholder="Owner Full Name"
                value={formData.ownerName}
                onChange={(e) => setFormData({ ...formData, ownerName: e.target.value })}
                style={{ padding: '10px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '14px' }}
              />
              <input
                type="email"
                placeholder="Owner Login Email *"
                value={formData.ownerEmail}
                onChange={(e) => setFormData({ ...formData, ownerEmail: e.target.value })}
                required
                style={{ padding: '10px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '14px' }}
              />
              <input
                type="password"
                placeholder="Owner Login Password *"
                value={formData.ownerPassword}
                onChange={(e) => setFormData({ ...formData, ownerPassword: e.target.value })}
                required
                style={{ padding: '10px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '14px' }}
              />
              <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '10px' }}>
                <select
                  value={formData.planId}
                  onChange={(e) => setFormData({ ...formData, planId: e.target.value })}
                  style={{ width: '100%', minWidth: 0, padding: '10px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                >
                  {plans.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} ({p.monthlyPrice > 0 ? `₹${Number(p.monthlyPrice).toLocaleString('en-IN')}/month • ₹${Number(p.annualPrice || p.monthlyPrice).toLocaleString('en-IN')}/mo Annual` : 'Custom'})
                    </option>
                  ))}
                </select>
                {(() => {
                  const selectedPlan = plans.find((p) => String(p.id) === String(formData.planId));
                  if (selectedPlan && (selectedPlan.code === 'ENTERPRISE' || Number(selectedPlan.monthlyPrice) === 0)) {
                    return (
                      <input
                        type="number"
                        min="0"
                        placeholder="Custom Price (₹)"
                        value={formData.customPrice || ''}
                        onChange={(e) => setFormData({ ...formData, customPrice: e.target.value })}
                        style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '14px', boxSizing: 'border-box' }}
                      />
                    );
                  }
                  return null;
                })()}
                <select
                  value={formData.status === 'ACTIVE' ? (formData.billingCycle === 'ANNUAL' ? 'ACTIVE_ANNUAL' : 'ACTIVE_MONTHLY') : 'TRIAL'}
                  onChange={(e) => {
                    const v = e.target.value;
                    if (v === 'ACTIVE_ANNUAL') {
                      setFormData({ ...formData, status: 'ACTIVE', billingCycle: 'ANNUAL' });
                    } else if (v === 'ACTIVE_MONTHLY') {
                      setFormData({ ...formData, status: 'ACTIVE', billingCycle: 'MONTHLY' });
                    } else {
                      setFormData({ ...formData, status: 'TRIAL', billingCycle: 'MONTHLY' });
                    }
                  }}
                  style={{ width: '100%', minWidth: 0, padding: '10px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                >
                  <option value="TRIAL">14-Day Trial</option>
                  <option value="ACTIVE_MONTHLY">Active (Monthly - 30 Days)</option>
                  <option value="ACTIVE_ANNUAL">Active (Annual - 1 Year)</option>
                </select>
              </div>
              <button
                type="submit"
                disabled={submitting}
                style={{
                  marginTop: '16px',
                  background: '#2563eb',
                  color: '#fff',
                  border: 'none',
                  padding: '12px',
                  borderRadius: '8px',
                  fontWeight: 600,
                  fontSize: '14px',
                  cursor: submitting ? 'not-allowed' : 'pointer',
                }}
              >
                {submitting ? 'Creating...' : 'Create Fresh Company & Owner Login'}
              </button>
            </form>
          </div>
        </div>
      )}
      {editTenant && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(15,23,42,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '16px' }}>
          <div style={{ background: '#fff', borderRadius: '12px', width: '100%', maxWidth: '460px', padding: '24px', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.1)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <h3 style={{ margin: 0, fontSize: '18px', fontWeight: 700, color: '#0f172a' }}>Edit Company</h3>
              <button onClick={() => setEditTenant(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748b' }}>
                <MdClose size={20} />
              </button>
            </div>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                try {
                  const res = await fetch(`/api/v1/saas/tenants/${editTenant.id}`, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(editTenant),
                  });
                  if (res.ok) {
                    setEditTenant(null);
                    fetchAll();
                    showAlert('Company updated successfully!');
                  } else {
                    showAlert('Failed to update company.');
                  }
                } catch {
                  showAlert('Failed to update company.');
                }
              }}
              style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}
            >
              <div>
                <label style={{ fontSize: '12px', fontWeight: 600, color: '#475569', display: 'block', marginBottom: '4px' }}>Company Name</label>
                <input
                  type="text"
                  required
                  value={editTenant.companyName}
                  onChange={(e) => setEditTenant({ ...editTenant, companyName: e.target.value })}
                  style={{ width: '100%', padding: '9px 12px', border: '1px solid #cbd5e1', borderRadius: '8px', fontSize: '13px' }}
                />
              </div>
              <div>
                <label style={{ fontSize: '12px', fontWeight: 600, color: '#475569', display: 'block', marginBottom: '4px' }}>Owner Name</label>
                <input
                  type="text"
                  required
                  value={editTenant.ownerName}
                  onChange={(e) => setEditTenant({ ...editTenant, ownerName: e.target.value })}
                  style={{ width: '100%', padding: '9px 12px', border: '1px solid #cbd5e1', borderRadius: '8px', fontSize: '13px' }}
                />
              </div>
              <div>
                <label style={{ fontSize: '12px', fontWeight: 600, color: '#475569', display: 'block', marginBottom: '4px' }}>Subscription Plan</label>
                <select
                  value={editTenant.planId}
                  onChange={(e) => setEditTenant({ ...editTenant, planId: e.target.value })}
                  style={{ width: '100%', padding: '9px 12px', border: '1px solid #cbd5e1', borderRadius: '8px', fontSize: '13px', background: '#fff' }}
                >
                  {plans.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} ({p.monthlyPrice > 0 ? `₹${p.monthlyPrice.toLocaleString('en-IN')}/month` : 'Custom'})
                    </option>
                  ))}
                </select>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '10px' }}>
                <div>
                  <label style={{ fontSize: '12px', fontWeight: 600, color: '#475569', display: 'block', marginBottom: '4px' }}>Max Vehicles</label>
                  <input
                    type="number"
                    value={editTenant.maxVehicles}
                    onChange={(e) => setEditTenant({ ...editTenant, maxVehicles: e.target.value })}
                    style={{ width: '100%', padding: '9px 12px', border: '1px solid #cbd5e1', borderRadius: '8px', fontSize: '13px' }}
                  />
                </div>
                <div>
                  <label style={{ fontSize: '12px', fontWeight: 600, color: '#475569', display: 'block', marginBottom: '4px' }}>Expiry Date</label>
                  <input
                    type="date"
                    value={editTenant.expiryDate}
                    onChange={(e) => setEditTenant({ ...editTenant, expiryDate: e.target.value })}
                    style={{ width: '100%', padding: '9px 12px', border: '1px solid #cbd5e1', borderRadius: '8px', fontSize: '13px' }}
                  />
                </div>
              </div>
              <button
                type="submit"
                style={{
                  marginTop: '8px', background: '#2563eb', color: '#fff', border: 'none',
                  borderRadius: '8px', padding: '10px', fontSize: '14px', fontWeight: 600, cursor: 'pointer'
                }}
              >
                Save Changes
              </button>
            </form>
          </div>
        </div>
      )}
      {renewTenant && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(15,23,42,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '16px' }}>
          <div style={{ background: '#fff', borderRadius: '12px', width: '100%', maxWidth: '420px', padding: '24px', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.1)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
              <h3 style={{ margin: 0, fontSize: '18px', fontWeight: 700, color: '#0f172a' }}>Renew Subscription</h3>
              <button onClick={() => setRenewTenant(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748b' }}>
                <MdClose size={20} />
              </button>
            </div>
            <p style={{ margin: '0 0 18px', fontSize: '13px', color: '#64748b' }}>
              Select billing cycle for <strong style={{ color: '#0f172a' }}>{renewTenant.companyName}</strong>:
            </p>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <button
                onClick={() => handleRenew(renewTenant, 'MONTHLY')}
                style={{
                  padding: '16px 12px', borderRadius: '10px', border: '1px solid #bfdbfe',
                  background: '#eff6ff', cursor: 'pointer', textAlign: 'left'
                }}
              >
                <div style={{ fontSize: '14px', fontWeight: 700, color: '#1d4ed8' }}>Monthly</div>
                <div style={{ fontSize: '12px', color: '#475569', marginTop: '4px' }}>+30 Days validity</div>
              </button>
              <button
                onClick={() => handleRenew(renewTenant, 'ANNUAL')}
                style={{
                  padding: '16px 12px', borderRadius: '10px', border: '1px solid #c4b5fd',
                  background: '#f5f3ff', cursor: 'pointer', textAlign: 'left'
                }}
              >
                <div style={{ fontSize: '14px', fontWeight: 700, color: '#6d28d9' }}>Annual</div>
                <div style={{ fontSize: '12px', color: '#475569', marginTop: '4px' }}>+1 Year (365 Days)</div>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SaasTenants;
