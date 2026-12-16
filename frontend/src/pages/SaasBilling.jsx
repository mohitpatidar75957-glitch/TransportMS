import React, { useEffect, useState } from 'react';
import { MdCurrencyRupee, MdReceipt, MdClose, MdPrint } from 'react-icons/md';

const SaasBilling = () => {
  const [tenants, setTenants] = useState([]);
  const [plans, setPlans] = useState([]);
  const [selectedReceipt, setSelectedReceipt] = useState(null);

  useEffect(() => {
    const loadData = async () => {
      try {
        const [tRes, pRes] = await Promise.all([
          fetch('/api/v1/saas/tenants'),
          fetch('/api/v1/saas/plans'),
        ]);
        if (tRes.ok) setTenants(await tRes.json());
        if (pRes.ok) setPlans(await pRes.json());
      } catch (err) {
        console.error('Failed to load billing data:', err);
      }
    };
    loadData();
  }, []);

  const getPlan = (planId) => plans.find((p) => p.id === planId);

  const activePaid = tenants.filter((t) => String(t.status || '').toUpperCase() === 'ACTIVE');
  const totalMrr = activePaid.reduce((sum, t) => {
    const p = getPlan(t.planId);
    return sum + (p && p.monthlyPrice ? Number(p.monthlyPrice) : 0);
  }, 0);

  const openReceipt = (tenant, plan) => {
    const total = plan && plan.monthlyPrice ? Number(plan.monthlyPrice) : 12000;
    const baseAmount = Math.round(total / 1.18);
    const gstAmount = total - baseAmount;
    setSelectedReceipt({
      invoiceNo: `#FL-INV-${10000 + Number(tenant.id || 1)}`,
      date: tenant.createdAt ? String(tenant.createdAt).slice(0, 10) : new Date().toISOString().slice(0, 10),
      companyName: tenant.companyName,
      planName: plan ? plan.name.toUpperCase() : 'ESSENTIAL',
      type: 'ONBOARDING',
      mode: 'UPI',
      total,
      baseAmount,
      gstAmount,
    });
  };

  return (
    <div>
      <div style={{ marginBottom: '20px' }}>
        <h1 style={{ margin: 0, fontSize: '22px', fontWeight: 700, color: '#0f172a' }}>Billing & Payment History</h1>
        <p style={{ margin: '4px 0 0', fontSize: '13px', color: '#64748b' }}>
          All onboarding and subscription renewal payment records (18% GST included)
        </p>
      </div>

      {/* KPI Row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px', marginBottom: '24px' }}>
        <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderTop: '3px solid #2563eb', borderRadius: '10px', padding: '18px 20px' }}>
          <div style={{ fontSize: '11px', fontWeight: 700, color: '#64748b', marginBottom: '8px' }}>MONTHLY RECURRING REVENUE (MRR)</div>
          <div style={{ fontSize: '28px', fontWeight: 700, color: '#0f172a' }}>₹{totalMrr.toLocaleString('en-IN')}</div>
          <div style={{ fontSize: '12px', color: '#64748b', marginTop: '6px' }}>From {activePaid.length} active companies</div>
        </div>

        <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderTop: '3px solid #10b981', borderRadius: '10px', padding: '18px 20px' }}>
          <div style={{ fontSize: '11px', fontWeight: 700, color: '#64748b', marginBottom: '8px' }}>ANNUAL RUN RATE (ARR)</div>
          <div style={{ fontSize: '28px', fontWeight: 700, color: '#0f172a' }}>₹{(totalMrr * 12).toLocaleString('en-IN')}</div>
          <div style={{ fontSize: '12px', color: '#64748b', marginTop: '6px' }}>Projected yearly SaaS revenue</div>
        </div>
      </div>

      {/* Subscription Payment History Table */}
      <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '20px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
          <MdCurrencyRupee size={20} color="#2563eb" />
          <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 600, color: '#0f172a' }}>Subscription Payment History</h3>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid #e2e8f0', textAlign: 'left', color: '#64748b', fontSize: '11px', letterSpacing: '0.04em' }}>
                <th style={{ padding: '12px' }}>DATE</th>
                <th style={{ padding: '12px' }}>COMPANY</th>
                <th style={{ padding: '12px' }}>TYPE</th>
                <th style={{ padding: '12px' }}>PLAN</th>
                <th style={{ padding: '12px' }}>MODE / UTR</th>
                <th style={{ padding: '12px' }}>AMOUNT</th>
                <th style={{ padding: '12px' }}>STATUS</th>
                <th style={{ padding: '12px' }}>RECEIPT</th>
              </tr>
            </thead>
            <tbody>
              {tenants.map((t) => {
                const plan = getPlan(t.planId);
                const amount = plan && plan.monthlyPrice ? Number(plan.monthlyPrice) : 12000;
                return (
                  <tr key={t.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                    <td style={{ padding: '12px', color: '#475569' }}>
                      {t.createdAt ? String(t.createdAt).slice(0, 10) : '—'}
                    </td>
                    <td style={{ padding: '12px', fontWeight: 600, color: '#0f172a' }}>{t.companyName}</td>
                    <td style={{ padding: '12px', color: '#64748b', fontSize: '12px' }}>ONBOARDING</td>
                    <td style={{ padding: '12px', color: '#2563eb', fontWeight: 700, fontSize: '12px' }}>
                      {plan ? plan.name.toUpperCase() : 'ESSENTIAL'}
                    </td>
                    <td style={{ padding: '12px', color: '#475569' }}>UPI</td>
                    <td style={{ padding: '12px', fontWeight: 700, color: '#0f172a' }}>
                      ₹{amount.toLocaleString('en-IN')}
                    </td>
                    <td style={{ padding: '12px' }}>
                      <span style={{
                        background: '#dcfce7', color: '#15803d', padding: '3px 10px',
                        borderRadius: '999px', fontSize: '11px', fontWeight: 700
                      }}>
                        PAID
                      </span>
                    </td>
                    <td style={{ padding: '12px' }}>
                      <button
                        onClick={() => openReceipt(t, plan)}
                        style={{
                          background: '#f8fafc', border: '1px solid #cbd5e1', color: '#0f172a',
                          borderRadius: '6px', padding: '5px 10px', fontSize: '12px', fontWeight: 600,
                          cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '4px'
                        }}
                      >
                        <MdReceipt size={14} color="#2563eb" /> View Receipt
                      </button>
                    </td>
                  </tr>
                );
              })}
              {tenants.length === 0 && (
                <tr>
                  <td colSpan="8" style={{ padding: '24px', textAlign: 'center', color: '#64748b' }}>No payment records found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Paid Invoice / GST Receipt Modal */}
      {selectedReceipt && (
        <div style={{
          position: 'fixed', inset: 0, background: 'rgba(15, 23, 42, 0.55)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '16px'
        }}>
          <div style={{ background: '#fff', borderRadius: '14px', width: '100%', maxWidth: '580px', padding: '28px', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.25)' }}>
            {/* Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '20px' }}>
              <div>
                <h2 style={{ margin: 0, fontSize: '20px', fontWeight: 700, color: '#0f172a' }}>Freightlane TMS (CoderVu)</h2>
                <div style={{ fontSize: '12px', color: '#64748b', marginTop: '4px' }}>SaaS Subscription & Cloud Platform Billing</div>
                <div style={{ fontSize: '11.5px', color: '#64748b', marginTop: '2px' }}>
                  Indore, Madhya Pradesh • info@codervu.com • GSTIN: 23AAACS1234F1Z5
                </div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <span style={{
                  background: '#dcfce7', color: '#15803d', padding: '4px 10px',
                  borderRadius: '999px', fontSize: '11px', fontWeight: 700
                }}>
                  PAID INVOICE
                </span>
                <div style={{ fontWeight: 700, fontSize: '14px', color: '#0f172a', marginTop: '6px' }}>{selectedReceipt.invoiceNo}</div>
                <div style={{ fontSize: '12px', color: '#64748b' }}>Date: {selectedReceipt.date}</div>
              </div>
            </div>

            {/* Billed To */}
            <div style={{
              background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '10px',
              padding: '14px 16px', display: 'flex', justifyContent: 'space-between', marginBottom: '20px'
            }}>
              <div>
                <div style={{ fontSize: '10.5px', fontWeight: 700, color: '#64748b', letterSpacing: '0.04em' }}>BILLED TO</div>
                <div style={{ fontSize: '15px', fontWeight: 700, color: '#0f172a', marginTop: '2px' }}>{selectedReceipt.companyName}</div>
                <div style={{ fontSize: '12px', color: '#64748b' }}>Client Tenant Account</div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: '10.5px', fontWeight: 700, color: '#64748b', letterSpacing: '0.04em' }}>PAYMENT INFO</div>
                <div style={{ fontSize: '13px', fontWeight: 600, color: '#0f172a', marginTop: '2px' }}>Mode: {selectedReceipt.mode}</div>
              </div>
            </div>

            {/* Line Item */}
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px', marginBottom: '20px' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid #e2e8f0', textAlign: 'left', color: '#64748b', fontSize: '11px' }}>
                  <th style={{ padding: '8px 4px' }}>DESCRIPTION</th>
                  <th style={{ padding: '8px 4px' }}>TYPE</th>
                  <th style={{ padding: '8px 4px' }}>PLAN</th>
                  <th style={{ padding: '8px 4px', textAlign: 'right' }}>AMOUNT</th>
                </tr>
              </thead>
              <tbody>
                <tr style={{ borderBottom: '1px solid #f1f5f9' }}>
                  <td style={{ padding: '12px 4px', fontWeight: 600, color: '#0f172a' }}>Freightlane TMS SaaS License</td>
                  <td style={{ padding: '12px 4px', color: '#64748b' }}>{selectedReceipt.type}</td>
                  <td style={{ padding: '12px 4px', color: '#475569' }}>{selectedReceipt.planName}</td>
                  <td style={{ padding: '12px 4px', textAlign: 'right', fontWeight: 700, color: '#0f172a' }}>
                    ₹{selectedReceipt.total.toLocaleString('en-IN')}
                  </td>
                </tr>
              </tbody>
            </table>

            {/* GST Breakdown */}
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '20px' }}>
              <div style={{ width: '240px', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '10px', padding: '12px 16px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12.5px', color: '#64748b', marginBottom: '6px' }}>
                  <span>Base Amount</span>
                  <span>₹{selectedReceipt.baseAmount.toLocaleString('en-IN')}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12.5px', color: '#64748b', marginBottom: '8px' }}>
                  <span>GST (18% incl.)</span>
                  <span>₹{selectedReceipt.gstAmount.toLocaleString('en-IN')}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '15px', fontWeight: 700, color: '#16a34a', borderTop: '1px solid #e2e8f0', paddingTop: '8px' }}>
                  <span>Total Paid</span>
                  <span>₹{selectedReceipt.total.toLocaleString('en-IN')}</span>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid #f1f5f9', paddingTop: '14px' }}>
              <div style={{ fontSize: '11.5px', color: '#94a3b8' }}>Computer-generated SaaS tax receipt • No signature required</div>
              <div style={{ display: 'flex', gap: '8px' }}>
                <button
                  onClick={() => window.print()}
                  style={{
                    background: '#fff', border: '1px solid #cbd5e1', color: '#0f172a',
                    padding: '8px 14px', borderRadius: '8px', fontSize: '12.5px', fontWeight: 600,
                    cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px'
                  }}
                >
                  <MdPrint size={15} /> Print / Save PDF
                </button>
                <button
                  onClick={() => setSelectedReceipt(null)}
                  style={{
                    background: '#0f172a', border: 'none', color: '#fff',
                    padding: '8px 16px', borderRadius: '8px', fontSize: '12.5px', fontWeight: 600, cursor: 'pointer'
                  }}
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SaasBilling;
