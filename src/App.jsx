'use client';

import React, { useEffect, useRef, useState } from 'react';
import { supabase, supabaseConfigured, CRM_ROW_ID } from './supabaseClient.js';
import { seedData, migrateState, uid, buildICS, downloadICS } from './utils.js';

import Sidebar from './components/Sidebar.jsx';
import TopBar from './components/TopBar.jsx';
import StatsBar from './components/StatsBar.jsx';
import ContragentsTab from './components/ContragentsTab.jsx';
import DealsTab from './components/DealsTab.jsx';
import GrainFertTab from './components/GrainFertTab.jsx';
import CallsTab from './components/CallsTab.jsx';
import WarehouseTab from './components/WarehouseTab.jsx';
import SettingsTab from './components/SettingsTab.jsx';
import Modal from './components/Modal.jsx';
import Drawer from './components/Drawer.jsx';

import ContragentForm from './components/forms/ContragentForm.jsx';
import DealForm from './components/forms/DealForm.jsx';
import CallForm from './components/forms/CallForm.jsx';
import ProductManager from './components/forms/ProductManager.jsx';
import WarehouseConfigForm from './components/forms/WarehouseConfigForm.jsx';
import AdjustmentForm from './components/forms/AdjustmentForm.jsx';

function pad2(n) { return String(n).padStart(2, '0'); }
function nowLabel() { const d = new Date(); return pad2(d.getHours()) + ':' + pad2(d.getMinutes()); }

export default function App() {
  const [data, setData] = useState(null);
  const [tab, setTab] = useState('contragents');
  const [modal, setModal] = useState(null);
  const [drawerId, setDrawerId] = useState(null);
  const [syncStatus, setSyncStatus] = useState({ kind: 'connecting', time: '' });

  const channelRef = useRef(null);
  const lastWrittenJson = useRef(null);

  async function commit(newData) {
    setData(newData);
    if (!supabaseConfigured) {
      setSyncStatus({ kind: 'offline', time: nowLabel() });
      return;
    }
    const json = JSON.stringify(newData);
    lastWrittenJson.current = json;
    try {
      const { error } = await supabase
        .from('crm_state')
        .upsert({ id: CRM_ROW_ID, data: newData, updated_at: new Date().toISOString() });
      if (error) throw error;
      setSyncStatus({ kind: 'ok', time: nowLabel() });
    } catch (e) {
      console.error('Supabase write failed:', e);
      setSyncStatus({ kind: 'error', time: nowLabel() });
    }
  }

  useEffect(() => {
    let mounted = true;

    (async () => {
      if (!supabaseConfigured) {
        if (mounted) {
          setData(migrateState(seedData()));
          setSyncStatus({ kind: 'offline', time: nowLabel() });
        }
        return;
      }
      try {
        const { data: row, error } = await supabase
          .from('crm_state')
          .select('data')
          .eq('id', CRM_ROW_ID)
          .maybeSingle();
        if (error) throw error;

        if (row && row.data) {
          if (mounted) setData(migrateState(row.data));
        } else {
          const seeded = migrateState(seedData());
          await commit(seeded);
        }
        if (mounted) setSyncStatus({ kind: 'ok', time: nowLabel() });
      } catch (e) {
        console.error('Supabase read failed:', e);
        if (mounted) {
          setData(migrateState(seedData()));
          setSyncStatus({ kind: 'error', time: nowLabel() });
        }
      }

      // Realtime: push updates from other users the instant they save,
      // instead of polling on a timer.
      const channel = supabase
        .channel('crm_state_changes')
        .on(
          'postgres_changes',
          { event: '*', schema: 'public', table: 'crm_state', filter: `id=eq.${CRM_ROW_ID}` },
          (payload) => {
            const incoming = payload.new && payload.new.data;
            if (!incoming) return;
            const json = JSON.stringify(incoming);
            if (json === lastWrittenJson.current) return; // ignore our own write echoing back
            setData(migrateState(incoming));
            setSyncStatus({ kind: 'ok', time: nowLabel() });
          }
        )
        .subscribe();
      channelRef.current = channel;
    })();

    return () => {
      mounted = false;
      if (channelRef.current) supabase.removeChannel(channelRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!data) {
    return <div className="loading-screen">Завантаження CRM...</div>;
  }

  function closeModal() { setModal(null); }

  /* ---------- Contragents ---------- */
  function saveContragent(payload) {
    const next = { ...data };
    if (modal.payload?.editing) {
      next.contragents = next.contragents.map((c) => (c.id === modal.payload.editing.id ? { ...c, ...payload } : c));
    } else {
      next.contragents = [...next.contragents, { id: uid('c'), ...payload }];
    }
    commit(next);
    closeModal();
  }
  function deleteContragent(id) {
    if (!confirm('Видалити контрагента? Пов’язані угоди, платежі та дзвінки залишаться в історії без прив’язки.')) return;
    commit({ ...data, contragents: data.contragents.filter((c) => c.id !== id) });
  }
  function addPayment(contragentId, payment) {
    commit({ ...data, payments: [...data.payments, { id: uid('p'), contragentId, ...payment }] });
  }

  /* ---------- Deals ---------- */
  function saveDeal(payload) {
    const next = { ...data };
    if (modal.payload?.editing) {
      next.deals = next.deals.map((d) => (d.id === modal.payload.editing.id ? { ...d, ...payload } : d));
    } else {
      next.deals = [...next.deals, { id: uid('d'), ...payload }];
    }
    commit(next);
    closeModal();
  }
  function deleteDeal(id) {
    if (!confirm('Видалити угоду?')) return;
    commit({ ...data, deals: data.deals.filter((d) => d.id !== id) });
  }

  /* ---------- Products ---------- */
  function addProduct(category, name) {
    commit({ ...data, products: { ...data.products, [category]: [...new Set([...(data.products[category] || []), name])] } });
  }
  function removeProduct(category, name) {
    if (!confirm('Видалити товар "' + name + '"? Існуючі угоди з ним залишаться в історії.')) return;
    commit({ ...data, products: { ...data.products, [category]: (data.products[category] || []).filter((p) => p !== name) } });
  }

  /* ---------- Calls ---------- */
  function saveCall(payload) {
    const next = { ...data };
    if (modal.payload?.editing) {
      next.calls = next.calls.map((c) => (c.id === modal.payload.editing.id ? { ...c, ...payload } : c));
    } else {
      next.calls = [...next.calls, { id: uid('cl'), ...payload }];
    }
    commit(next);
    closeModal();
  }
  function markCallStatus(id, status) {
    commit({ ...data, calls: data.calls.map((c) => (c.id === id ? { ...c, status } : c)) });
  }
  function deleteCall(id) {
    if (!confirm('Видалити дзвінок?')) return;
    commit({ ...data, calls: data.calls.filter((c) => c.id !== id) });
  }
  function exportCallICS(id) {
    const call = data.calls.find((c) => c.id === id);
    if (call) downloadICS('dzvinok-' + call.date + '.ics', buildICS(data, [call]));
  }
  function exportAllCallsICS() {
    const upcoming = data.calls.filter((c) => c.status === 'Заплановано');
    if (!upcoming.length) { alert('Немає запланованих дзвінків для синхронізації'); return; }
    downloadICS('crm-dzvinky.ics', buildICS(data, upcoming));
  }

  /* ---------- Warehouse config / adjustments ---------- */
  function saveWarehouseConfig(product, cfg) {
    commit({ ...data, warehouseConfig: { ...data.warehouseConfig, [product]: cfg } });
    closeModal();
  }
  function saveAdjustment(payload) {
    commit({ ...data, adjustments: [...data.adjustments, { id: uid('a'), date: new Date().toISOString().slice(0, 10), ...payload }] });
    closeModal();
  }

  /* ---------- Settings: warehouses ---------- */
  function addWarehouse({ name, address }) {
    commit({ ...data, warehouses: [...(data.warehouses || []), { id: uid('w'), name, address }] });
  }
  function editWarehouse(id, { name, address }) {
    commit({ ...data, warehouses: (data.warehouses || []).map((w) => (w.id === id ? { ...w, name, address } : w)) });
  }
  function deleteWarehouse(id) {
    if (!confirm('Видалити цей склад? Товари, призначені на нього, стануть непризначеними.')) return;
    const nextConfig = { ...data.warehouseConfig };
    Object.keys(nextConfig).forEach((p) => {
      if (nextConfig[p].warehouseId === id) nextConfig[p] = { ...nextConfig[p], warehouseId: null };
    });
    commit({ ...data, warehouses: (data.warehouses || []).filter((w) => w.id !== id), warehouseConfig: nextConfig });
  }

  function resetData() {
    if (!confirm('Скинути всі дані та завантажити демонстраційні приклади? Це вплине на всіх, хто користується цим CRM.')) return;
    commit(migrateState(seedData()));
  }

  function renderModal() {
    if (!modal) return null;
    switch (modal.type) {
      case 'contragent':
        return <ContragentForm editing={modal.payload?.editing} presetType={modal.payload?.presetType} onSave={saveContragent} onCancel={closeModal} />;
      case 'deal':
        return <DealForm data={data} editing={modal.payload?.editing} presetCategory={modal.payload?.presetCategory} onSave={saveDeal} onCancel={closeModal} />;
      case 'call':
        return <CallForm data={data} editing={modal.payload?.editing} presetContragentId={modal.payload?.presetContragentId} onSave={saveCall} onCancel={closeModal} />;
      case 'products':
        return <ProductManager data={data} onAdd={addProduct} onRemove={removeProduct} onClose={closeModal} />;
      case 'warehouseConfig':
        return <WarehouseConfigForm data={data} product={modal.payload.product} onSave={saveWarehouseConfig} onCancel={closeModal} />;
      case 'adjustment':
        return <AdjustmentForm data={data} onSave={saveAdjustment} onCancel={closeModal} />;
      default:
        return null;
    }
  }

  return (
    <div className="app">
      <Sidebar tab={tab} setTab={setTab} data={data} onReset={resetData} />
      <div className="main">
        <TopBar tab={tab} syncStatus={syncStatus} />
        <StatsBar data={data} />

        {tab === 'contragents' && (
          <ContragentsTab
            data={data}
            onNewContragent={(presetType) => setModal({ type: 'contragent', payload: { presetType } })}
            onOpenDetail={(id) => setDrawerId(id)}
            onEdit={(id) => setModal({ type: 'contragent', payload: { editing: data.contragents.find((c) => c.id === id) } })}
            onDelete={deleteContragent}
          />
        )}

        {tab === 'deals' && (
          <DealsTab
            data={data}
            onNewDeal={(presetCategory) => setModal({ type: 'deal', payload: { presetCategory } })}
            onEdit={(id) => setModal({ type: 'deal', payload: { editing: data.deals.find((d) => d.id === id) } })}
            onDelete={deleteDeal}
          />
        )}

        {(tab === 'grain' || tab === 'fert') && (
          <GrainFertTab
            data={data}
            category={tab === 'grain' ? 'Зерно' : 'Добрива'}
            onNewDeal={(presetCategory) => setModal({ type: 'deal', payload: { presetCategory } })}
            onEdit={(id) => setModal({ type: 'deal', payload: { editing: data.deals.find((d) => d.id === id) } })}
            onDelete={deleteDeal}
            onManageProducts={() => setModal({ type: 'products' })}
          />
        )}

        {tab === 'calls' && (
          <CallsTab
            data={data}
            onNewCall={(presetContragentId) => setModal({ type: 'call', payload: { presetContragentId } })}
            onEdit={(id) => setModal({ type: 'call', payload: { editing: data.calls.find((c) => c.id === id) } })}
            onDelete={deleteCall}
            onMarkStatus={markCallStatus}
            onExportIcs={exportCallICS}
            onExportAllIcs={exportAllCallsICS}
          />
        )}

        {tab === 'warehouse' && (
          <WarehouseTab
            data={data}
            onManageProducts={() => setModal({ type: 'products' })}
            onAdjust={() => setModal({ type: 'adjustment' })}
            onConfigureProduct={(product) => setModal({ type: 'warehouseConfig', payload: { product } })}
          />
        )}

        {tab === 'settings' && (
          <SettingsTab data={data} onAddWarehouse={addWarehouse} onEditWarehouse={editWarehouse} onDeleteWarehouse={deleteWarehouse} />
        )}
      </div>

      {modal && <Modal onClose={closeModal}>{renderModal()}</Modal>}
      {drawerId && (
        <Drawer
          data={data}
          contragentId={drawerId}
          onClose={() => setDrawerId(null)}
          onAddPayment={addPayment}
          onOpenCallForm={(contragentId) => setModal({ type: 'call', payload: { presetContragentId: contragentId } })}
        />
      )}
    </div>
  );
}
