import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MdAddBusiness } from 'react-icons/md';
import { useModal } from '../context/ModalContext';

const DEFAULT_PLANS = [
  { id: 1, code: 'ESSENTIAL', name: 'Essential', monthlyPrice: 12000, maxVehicles: 25, maxUsers: 10 },
  { id: 2, code: 'OPERATIONS', name: 'Operations', monthlyPrice: 28000, maxVehicles: 100, maxUsers: 50 },
  { id: 3, code: 'ENTERPRISE', name: 'Enterprise', monthlyPrice: 0, maxVehicles: -1, maxUsers: -1 },
];

const SaasOnboard = () => {
  const navigate = useNavigate();
  const { showAlert } = useModal();
  const [plans, setPlans] = useState(DEFAULT_PLANS);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    companyName: '',
    ownerName: '',
    ownerEmail: '',
    ownerPhone: '',
    planId: 1,
    billingCycle: 'MONTHLY',
    maxVehicles: '25',
    maxUsers: '10',
    ownerPassword: '',
    status: 'ACTIVE',
  });

  useEffect(() => {
    const loadPlans = async () => {
      try {
        const res = await fetch('/api/v1/saas/plans');
        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data) && data.length > 0) {
            setPlans(data);
            setFormData((prev) => ({
              ...prev,
              planId: data[0].id,
              maxVehicles: String(data[0].maxVehicles ?? 25),
              maxUsers: String(data[0].maxUsers ?? 10),
            }));
          }
        }
      } catch (err) {
        console.error('Failed to load plans:', err);
      }
    };
    loadPlans();
  }, []);

  const handlePlanChange = (planId) => {
    const selected = plans.find((p) => String(p.id) === String(planId));
    setFormData((prev) => ({
      ...prev,
      planId,
      maxVehicles: selected ? String(selected.maxVehicles) : prev.maxVehicles,
      maxUsers: selected ? String(selected.maxUsers) : prev.maxUsers,
    }));
  };

  const handleSubmit = async (e) => {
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
        showAlert(data.message || 'Failed to onboard company.');
      } else {
        showAlert(`Fresh workspace created for "${data.companyName}"!`);
        navigate('/saas-admin/tenants');
      }
    } catch (err) {
      showAlert('Error onboarding company.');
    } finally {
      setSubmitting(false);
    }
  };

  const inputStyle = {
    width: '100%',
    padding: '10px 12px',
    borderRadius: '8px',
    border: '1px solid #cbd5e1',
    fontSize: '13.5px',
    color: '#0f172a',
    background: '#fff',
  };

  const labelStyle = {
    display: 'block',
    fontSize: '12px',
    fontWeight: 600,
    color: '#334155',
    marginBottom: '6px',
  };

  return (
    <div>
      <div style={{ marginBottom: '20px' }}>
        <h1 style={{ margin: 0, fontSize: '22px', fontWeight: 700, color: '#0f172a' }}>Onboard New Company</h1>
        <p style={{ margin: '4px 0 0', fontSize: '13px', color: '#64748b' }}>
          Create a fresh client company workspace with subscription plan & owner login
        </p>
      </div>

      <form onSubmit={handleSubmit}>
        <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '20px' }}>
            <MdAddBusiness size={20} color="#2563eb" />
            <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 600, color: '#0f172a' }}>
              Onboard New Transport Company
            </h3>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '16px' }}>
            <div>
              <label style={labelStyle}>Company Name *</label>
              <input
                type="text"
                placeholder="e.g. Sharma Logistics Pvt Ltd"
                value={formData.companyName}
                onChange={(e) => setFormData({ ...formData, companyName: e.target.value })}
                required
                style={inputStyle}
              />
            </div>

            <div>
              <label style={labelStyle}>Owner Name *</label>
              <input
                type="text"
                placeholder="e.g. Rajesh Sharma"
                value={formData.ownerName}
                onChange={(e) => setFormData({ ...formData, ownerName: e.target.value })}
                required
                style={inputStyle}
              />
            </div>

            <div>
              <label style={labelStyle}>Owner Email *</label>
              <input
                type="email"
                placeholder="owner@company.com"
                value={formData.ownerEmail}
                onChange={(e) => setFormData({ ...formData, ownerEmail: e.target.value })}
                required
                style={inputStyle}
              />
            </div>

            <div>
              <label style={labelStyle}>Phone</label>
              <input
                type="tel"
                placeholder="+91 98260 00000"
                value={formData.ownerPhone}
                onChange={(e) => setFormData({ ...formData, ownerPhone: e.target.value })}
                style={inputStyle}
              />
            </div>

            <div>
              <label style={labelStyle}>Subscription Plan</label>
              <select
                value={formData.planId}
                onChange={(e) => handlePlanChange(e.target.value)}
                style={inputStyle}
              >
                {plans.map((p) => {
                  const price = formData.billingCycle === 'ANNUAL'
                    ? (p.annualPrice || Math.round((p.monthlyPrice || 0) * 0.8))
                    : p.monthlyPrice;
                  return (
                    <option key={p.id} value={p.id}>
                      {p.name} ({price > 0 ? `₹${Number(price).toLocaleString('en-IN')}/month` : 'Custom'})
                    </option>
                  );
                })}
              </select>
            </div>
            {(() => {
              const selectedPlan = plans.find((p) => String(p.id) === String(formData.planId));
              if (selectedPlan && (selectedPlan.code === 'ENTERPRISE' || Number(selectedPlan.monthlyPrice) === 0)) {
                return (
                  <div>
                    <label style={labelStyle}>Custom Price (₹)</label>
                    <input
                      type="number"
                      min="0"
                      placeholder="Enter custom price"
                      value={formData.customPrice || ''}
                      onChange={(e) => setFormData({ ...formData, customPrice: e.target.value })}
                      style={inputStyle}
                    />
                  </div>
                );
              }
              return null;
            })()}

            <div>
              <label style={labelStyle}>Billing Cycle</label>
              <select
                value={formData.billingCycle}
                onChange={(e) => setFormData({ ...formData, billingCycle: e.target.value })}
                style={inputStyle}
              >
                <option value="MONTHLY">Monthly</option>
                <option value="ANNUAL">Annual — 20% off</option>
              </select>
            </div>
            {(() => {
              const selectedPlan = plans.find((p) => String(p.id) === String(formData.planId));
              if (selectedPlan && (selectedPlan.code === 'ENTERPRISE' || Number(selectedPlan.monthlyPrice) === 0)) {
                return (
                  <div>
                    <label style={labelStyle}>Custom Price (₹)</label>
                    <input
                      type="number"
                      min="0"
                      placeholder="Enter custom price"
                      value={formData.customPrice || ''}
                      onChange={(e) => setFormData({ ...formData, customPrice: e.target.value })}
                      style={inputStyle}
                    />
                  </div>
                );
              }
              return null;
            })()}

            <div>
              <label style={labelStyle}>Max Vehicles</label>
              <input
                type="number"
                value={formData.maxVehicles}
                onChange={(e) => setFormData({ ...formData, maxVehicles: e.target.value })}
                style={inputStyle}
              />
            </div>

            <div>
              <label style={labelStyle}>Max Users</label>
              <input
                type="number"
                value={formData.maxUsers}
                onChange={(e) => setFormData({ ...formData, maxUsers: e.target.value })}
                style={inputStyle}
              />
            </div>

            <div>
              <label style={labelStyle}>Owner Password *</label>
              <input
                type="password"
                placeholder="Set login password"
                value={formData.ownerPassword}
                onChange={(e) => setFormData({ ...formData, ownerPassword: e.target.value })}
                required
                style={inputStyle}
              />
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '12px', marginTop: '16px' }}>
          <button
            type="button"
            onClick={() => navigate('/saas-admin/tenants')}
            style={{
              padding: '12px 20px',
              borderRadius: '8px',
              border: '1px solid #cbd5e1',
              background: '#fff',
              color: '#334155',
              fontWeight: 600,
              fontSize: '13.5px',
              cursor: 'pointer',
            }}
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting}
            style={{
              flex: 1,
              padding: '12px 20px',
              borderRadius: '8px',
              border: 'none',
              background: '#2563eb',
              color: '#fff',
              fontWeight: 600,
              fontSize: '14px',
              cursor: submitting ? 'not-allowed' : 'pointer',
            }}
          >
            {submitting ? 'Creating Workspace...' : '+ Create Company & Activate'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default SaasOnboard;
