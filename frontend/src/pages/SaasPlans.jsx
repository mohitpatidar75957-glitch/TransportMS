import React, { useEffect, useState } from 'react';
import { MdCardMembership, MdCheckCircle, MdAdd, MdEdit, MdDeleteOutline, MdClose } from 'react-icons/md';
import { useModal } from '../context/ModalContext';
import './Vehicles.css';

const DEFAULT_PLANS = [
  { id: 1, code: 'ESSENTIAL', name: 'Essential', monthlyPrice: 12000, annualPrice: 9600, maxVehicles: 25, maxUsers: 10, enabledModules: 'FLEET,TRIPS,TRACKING,DOCUMENTS,FINANCE' },
  { id: 2, code: 'OPERATIONS', name: 'Operations', monthlyPrice: 28000, annualPrice: 22400, maxVehicles: 100, maxUsers: 50, enabledModules: 'FLEET,TRIPS,TRACKING,DOCUMENTS,FINANCE,ANALYTICS,FASTAG,WHATSAPP,GST' },
  { id: 3, code: 'ENTERPRISE', name: 'Enterprise', monthlyPrice: 0, annualPrice: 0, maxVehicles: -1, maxUsers: -1, enabledModules: 'FLEET,TRIPS,TRACKING,DOCUMENTS,FINANCE,ANALYTICS,FASTAG,WHATSAPP,GST,API' },
];

const SaasPlans = () => {
  const { showAlert, showConfirm } = useModal();
  const [plans, setPlans] = useState(DEFAULT_PLANS);
  const [showModal, setShowModal] = useState(false);
  const [editingPlan, setEditingPlan] = useState(null);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    code: '',
    monthlyPrice: '',
    annualPrice: '',
    maxVehicles: '25',
    maxUsers: '10',
    enabledModules: 'FLEET,TRIPS,TRACKING,DOCUMENTS,FINANCE',
  });

  const loadPlans = async () => {
    try {
      const res = await fetch('/api/v1/saas/plans');
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data) && data.length > 0) setPlans(data);
      }
    } catch (err) {
      console.error('Failed to load plans:', err);
    }
  };

  useEffect(() => {
    loadPlans();
  }, []);

  const openAddModal = () => {
    setEditingPlan(null);
    setFormData({
      name: '',
      code: '',
      monthlyPrice: '',
      annualPrice: '',
      maxVehicles: '25',
      maxUsers: '10',
      enabledModules: 'FLEET,TRIPS,TRACKING,DOCUMENTS,FINANCE',
    });
    setShowModal(true);
  };

  const openEditModal = (plan) => {
    setEditingPlan(plan);
    setFormData({
      name: plan.name || '',
      code: plan.code || '',
      monthlyPrice: String(plan.monthlyPrice ?? ''),
      annualPrice: String(plan.annualPrice ?? ''),
      maxVehicles: String(plan.maxVehicles ?? 25),
      maxUsers: String(plan.maxUsers ?? 10),
      enabledModules: plan.enabledModules || '',
    });
    setShowModal(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    const payload = {
      name: formData.name.trim(),
      code: formData.code.trim().toUpperCase(),
      monthlyPrice: Number(formData.monthlyPrice || 0),
      annualPrice: Number(formData.annualPrice || (Number(formData.monthlyPrice || 0) * 0.8)),
      maxVehicles: Number(formData.maxVehicles || 25),
      maxUsers: Number(formData.maxUsers || 10),
      enabledModules: formData.enabledModules.trim(),
    };

    try {
      const url = editingPlan ? `/api/v1/saas/plans/${editingPlan.id}` : '/api/v1/saas/plans';
      const method = editingPlan ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        showAlert(editingPlan ? 'Plan updated successfully!' : 'New plan created successfully!');
        setShowModal(false);
        loadPlans();
      } else {
        const err = await res.json().catch(() => ({}));
        showAlert(err.message || 'Failed to save plan.');
      }
    } catch (err) {
      showAlert('Error saving plan.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (plan) => {
    const confirmed = await showConfirm(`Are you sure you want to delete the "${plan.name}" plan?`);
    if (!confirmed) return;

    try {
      const res = await fetch(`/api/v1/saas/plans/${plan.id}`, { method: 'DELETE' });
      if (res.ok) {
        setPlans((prev) => prev.filter((p) => p.id !== plan.id));
        showAlert('Plan deleted successfully.');
      } else {
        showAlert('Failed to delete plan.');
      }
    } catch (err) {
      showAlert('Error deleting plan.');
    }
  };

  return (
    <div className="vehicles-container">
      {/* Top Bar matching exact TMS SaaS layout */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h1 style={{ margin: 0, fontSize: '22px', fontWeight: 700, color: '#0f172a' }}>Subscription Plans & Limits</h1>
          <p style={{ margin: '4px 0 0', fontSize: '13px', color: '#64748b' }}>
            Configure pricing tiers, vehicle/user limits, and included modules
          </p>
        </div>
        <button
          onClick={openAddModal}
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
          <MdAdd size={18} /> Add New Plan
        </button>
      </div>

      <div className="panel" style={{ padding: '20px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
          <MdCardMembership size={20} color="#2563eb" />
          <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 600, color: '#0f172a' }}>
            Active Pricing Tiers
          </h3>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px' }}>
          {plans.map((p) => (
            <div
              key={p.id}
              style={{
                border: p.code === 'OPERATIONS' ? '1.5px solid #2563eb' : '1px solid #e2e8f0',
                borderTop: p.code === 'OPERATIONS' ? '4px solid #2563eb' : '4px solid #94a3b8',
                borderRadius: '14px',
                padding: '22px',
                background: p.code === 'OPERATIONS' ? 'linear-gradient(180deg, #f8fbff 0%, #ffffff 35%)' : '#ffffff',
                boxShadow: p.code === 'OPERATIONS' ? '0 10px 25px rgba(37, 99, 235, 0.08)' : '0 4px 14px rgba(15, 23, 42, 0.04)',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
              }}
            >
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px', gap: '8px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <span style={{
                      fontSize: '11px', fontWeight: 700, color: '#1d4ed8', textTransform: 'uppercase',
                      background: '#dbeafe', padding: '3px 9px', borderRadius: '999px', letterSpacing: '0.04em'
                    }}>
                      {p.code}
                    </span>
                    {p.code === 'OPERATIONS' && (
                      <span style={{
                        fontSize: '10px', fontWeight: 700, color: '#fff', background: '#2563eb',
                        padding: '3px 8px', borderRadius: '999px', letterSpacing: '0.04em'
                      }}>
                        POPULAR
                      </span>
                    )}
                  </div>
                  <div style={{ display: 'flex', gap: '6px' }}>
                    <button
                      onClick={() => openEditModal(p)}
                      title="Edit Plan"
                      style={{
                        background: '#eff6ff', border: '1px solid #bfdbfe', color: '#2563eb',
                        borderRadius: '6px', padding: '5px 8px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', fontWeight: 600
                      }}
                    >
                      <MdEdit size={14} /> Edit
                    </button>
                    <button
                      onClick={() => handleDelete(p)}
                      title="Delete Plan"
                      style={{
                        background: '#fef2f2', border: '1px solid #fecaca', color: '#dc2626',
                        borderRadius: '6px', padding: '5px 7px', cursor: 'pointer', display: 'flex', alignItems: 'center'
                      }}
                    >
                      <MdDeleteOutline size={15} />
                    </button>
                  </div>
                </div>

                <h4 style={{ margin: '0 0 8px', fontSize: '20px', fontWeight: 700, color: 'var(--text-primary)' }}>{p.name}</h4>
                <div style={{ marginBottom: '12px' }}>
                  <div style={{ fontSize: '24px', fontWeight: 700, color: 'var(--text-primary)' }}>
                    {p.monthlyPrice > 0 ? `₹${Number(p.monthlyPrice).toLocaleString('en-IN')}/month` : 'Custom Pricing'}
                  </div>
                  {p.monthlyPrice > 0 && (
                    <div style={{ fontSize: '12.5px', color: '#2563eb', fontWeight: 600, marginTop: '2px' }}>
                      Annual: ₹{Number(p.annualPrice || Math.round(p.monthlyPrice * 0.8)).toLocaleString('en-IN')}/month (20% off)
                    </div>
                  )}
                </div>

                <div style={{ fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '12px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <MdCheckCircle color="#10b981" size={16} />
                    <span>Max Vehicles: <strong>{p.maxVehicles === -1 ? 'Unlimited' : p.maxVehicles}</strong></span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <MdCheckCircle color="#10b981" size={16} />
                    <span>Max Users: <strong>{p.maxUsers === -1 ? 'Unlimited' : p.maxUsers}</strong></span>
                  </div>
                </div>
              </div>

              <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '12px', marginTop: '8px' }}>
                <div style={{ fontSize: '11px', fontWeight: 600, color: '#64748b', marginBottom: '6px' }}>INCLUDED MODULES</div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                  {String(p.enabledModules || '').split(',').filter(Boolean).map((mod) => (
                    <span
                      key={mod}
                      style={{
                        fontSize: '11px',
                        fontWeight: 600,
                        padding: '2px 8px',
                        borderRadius: '6px',
                        background: '#f1f5f9',
                        color: '#334155',
                      }}
                    >
                      {mod.trim()}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Add / Edit Plan Modal */}
      {showModal && (
        <div style={{
          position: 'fixed', inset: 0, background: 'rgba(15, 23, 42, 0.5)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '16px'
        }}>
          <div style={{ background: '#fff', borderRadius: '12px', width: '100%', maxWidth: '480px', padding: '24px', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.1)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <h3 style={{ margin: 0, fontSize: '18px', fontWeight: 700, color: '#0f172a' }}>
                {editingPlan ? `Edit Plan: ${editingPlan.name}` : 'Add New Subscription Plan'}
              </h3>
              <button onClick={() => setShowModal(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748b' }}>
                <MdClose size={22} />
              </button>
            </div>

            <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <input
                  type="text"
                  placeholder="Plan Name (e.g. Starter) *"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                  style={{ padding: '10px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '14px' }}
                />
                <input
                  type="text"
                  placeholder="Code (e.g. STARTER)"
                  value={formData.code}
                  onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                  style={{ padding: '10px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '14px' }}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <input
                  type="number"
                  placeholder="Monthly Price (₹)"
                  value={formData.monthlyPrice}
                  onChange={(e) => setFormData({ ...formData, monthlyPrice: e.target.value })}
                  required
                  style={{ padding: '10px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '14px' }}
                />
                <input
                  type="number"
                  placeholder="Annual Price (₹)"
                  value={formData.annualPrice}
                  onChange={(e) => setFormData({ ...formData, annualPrice: e.target.value })}
                  style={{ padding: '10px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '14px' }}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <input
                  type="number"
                  placeholder="Max Vehicles (-1 = Unlimited)"
                  value={formData.maxVehicles}
                  onChange={(e) => setFormData({ ...formData, maxVehicles: e.target.value })}
                  required
                  style={{ padding: '10px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '14px' }}
                />
                <input
                  type="number"
                  placeholder="Max Users (-1 = Unlimited)"
                  value={formData.maxUsers}
                  onChange={(e) => setFormData({ ...formData, maxUsers: e.target.value })}
                  required
                  style={{ padding: '10px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '14px' }}
                />
              </div>

              <input
                type="text"
                placeholder="Modules (comma separated: FLEET,TRIPS,FINANCE)"
                value={formData.enabledModules}
                onChange={(e) => setFormData({ ...formData, enabledModules: e.target.value })}
                style={{ padding: '10px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13px' }}
              />

              <button
                type="submit"
                disabled={saving}
                style={{
                  marginTop: '6px',
                  background: '#2563eb',
                  color: '#fff',
                  border: 'none',
                  padding: '12px',
                  borderRadius: '8px',
                  fontWeight: 600,
                  fontSize: '14px',
                  cursor: saving ? 'not-allowed' : 'pointer',
                }}
              >
                {saving ? 'Saving...' : editingPlan ? 'Update Plan' : 'Create Plan'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default SaasPlans;
