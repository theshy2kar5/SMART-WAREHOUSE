import React, { useState } from 'react';
import { useWarehouse } from '../context/WarehouseContext';
import { LoadingSkeleton, EmptyState, ErrorState } from '../components/common/StateViews';

export const OutboundView = () => {
  const { outboundOrders, packages, loading, error, refreshAllData, addToast, api } = useWarehouse();
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    package_id: '',
    quantity: 10
  });
  const [formError, setFormError] = useState('');

  const availablePackages = packages.filter(p => p.quantity > 0 && p.status !== 'SHIPPED');

  const handleOpenModal = () => {
    const firstPkg = availablePackages.length > 0 ? availablePackages[0] : null;
    setFormData({
      package_id: firstPkg ? firstPkg.package_id : '',
      quantity: 10
    });
    setFormError('');
    setIsModalOpen(true);
  };

  const handleCreateOutbound = async (e) => {
    e.preventDefault();
    setFormError('');

    if (!formData.package_id) {
      setFormError('Vui lòng chọn kiện hàng cần xuất.');
      return;
    }
    if (Number(formData.quantity) <= 0) {
      setFormError('Số lượng xuất phải lớn hơn 0.');
      return;
    }

    // Strict Inventory Validation
    const selectedPkg = packages.find(p => p.package_id === formData.package_id);
    if (!selectedPkg) {
      setFormError('Kiện hàng không tồn tại.');
      return;
    }

    if (selectedPkg.quantity < formData.quantity) {
      const errMsg = `Không đủ số lượng trong kho. (Tồn kho hiện có: ${selectedPkg.quantity}, Yêu cầu xuất: ${formData.quantity})`;
      setFormError(errMsg);
      addToast(errMsg, 'error');
      return;
    }

    try {
      await api.createOutbound({ package_id: formData.package_id, quantity: formData.quantity, status: 'PENDING' });
      addToast(`Đã tạo phiếu xuất kho cho ${formData.package_id} (PENDING)!`, 'warning');
      setIsModalOpen(false);
      refreshAllData();
    } catch (err) {
      setFormError(err.message || 'Không thể tạo phiếu xuất kho');
      addToast(err.message || 'Không thể tạo phiếu xuất kho', 'error');
    }
  };

  const handleAdvanceStatus = async (orderId, currentStatus) => {
    const nextStatus = currentStatus === 'PENDING' ? 'PICKING' : 'SHIPPED';
    try {
      await api.updateOutboundStatus(orderId, nextStatus);
      if (nextStatus === 'SHIPPED') {
        addToast(`Xuất kho hoàn tất (SHIPPED)! Số lượng tồn kho & vị trí đã được giải phóng.`, 'success');
      } else {
        addToast(`Chuyển trạng thái phiếu xuất sang ${nextStatus}!`, 'warning');
      }
      refreshAllData();
    } catch (err) {
      addToast(err.message || 'Lỗi cập nhật trạng thái xuất kho', 'error');
    }
  };

  if (loading && outboundOrders.length === 0) return <LoadingSkeleton rows={6} />;
  if (error && outboundOrders.length === 0) return <ErrorState message={error} onRetry={refreshAllData} />;

  return (
    <div className="flex flex-col gap-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="font-headline-lg text-2xl font-bold text-on-surface">Quản lý Xuất kho (Outbound)</h2>
          <p className="text-sm text-outline">Kiểm soát quy trình lấy hàng (Picking), xuất kho và cập nhật tồn kho chính xác</p>
        </div>
        <button
          onClick={handleOpenModal}
          className="bg-status-info hover:bg-primary text-white px-4 py-2 rounded-lg font-label-caps text-xs font-semibold flex items-center gap-2 shadow-sm transition-colors"
        >
          <span className="material-symbols-outlined text-lg">local_shipping</span>
          Tạo phiếu xuất kho
        </button>
      </div>

      {/* Orders Table */}
      <div className="bg-surface-container-lowest border border-surface-border rounded-xl shadow-sm overflow-hidden">
        <div className="p-4 border-b border-surface-border bg-surface-container-low flex items-center justify-between">
          <h3 className="font-bold text-sm text-on-surface uppercase tracking-wider">Danh sách Phiếu Xuất Kho</h3>
          <span className="text-xs text-outline font-mono">Tổng: {outboundOrders.length} phiếu</span>
        </div>

        {outboundOrders.length === 0 ? (
          <EmptyState
            message="Chưa có phiếu xuất kho nào"
            actionText="Tạo phiếu xuất"
            onAction={handleOpenModal}
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-surface text-outline font-label-caps text-xs uppercase border-b border-surface-border tracking-wider">
                <tr>
                  <th className="px-5 py-3.5 font-semibold">Mã phiếu</th>
                  <th className="px-5 py-3.5 font-semibold">Mã kiện</th>
                  <th className="px-5 py-3.5 font-semibold">Tên sản phẩm</th>
                  <th className="px-5 py-3.5 font-semibold">Số lượng xuất</th>
                  <th className="px-5 py-3.5 font-semibold">Trạng thái</th>
                  <th className="px-5 py-3.5 font-semibold text-right">Hành động</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-surface-border text-sm text-on-surface font-body-md">
                {outboundOrders.map((order) => {
                  const isPending = order.status === 'PENDING';
                  const isPicking = order.status === 'PICKING';
                  const isShipped = order.status === 'SHIPPED';

                  return (
                    <tr key={order.id} className="hover:bg-surface-container-low transition-colors">
                      <td className="px-5 py-4 font-mono text-xs font-bold text-on-surface">{order.outbound_code}</td>
                      <td className="px-5 py-4 font-mono text-xs font-bold text-primary">{order.package_id}</td>
                      <td className="px-5 py-4 font-medium text-on-surface">{order.product_name}</td>
                      <td className="px-5 py-4 font-mono font-bold text-rose-600">-{order.quantity.toLocaleString()}</td>
                      <td className="px-5 py-4">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${
                            isPending
                              ? 'badge-warning'
                              : isPicking
                              ? 'badge-info'
                              : 'badge-success'
                          }`}
                        >
                          <span className={`w-1.5 h-1.5 rounded-full ${isPending ? 'bg-amber-500' : isPicking ? 'bg-blue-500' : 'bg-emerald-500'}`}></span>
                          {order.status}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-right">
                        {isPending && (
                          <button
                            onClick={() => handleAdvanceStatus(order.id, 'PENDING')}
                            className="px-3 py-1 bg-status-info hover:bg-primary text-white rounded text-xs font-medium shadow-sm transition-colors"
                          >
                            Bắt đầu Picking
                          </button>
                        )}
                        {isPicking && (
                          <button
                            onClick={() => handleAdvanceStatus(order.id, 'PICKING')}
                            className="px-3 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded text-xs font-medium shadow-sm transition-colors"
                          >
                            Xác nhận Xuất (Ship)
                          </button>
                        )}
                        {isShipped && (
                          <span className="text-xs text-outline font-medium flex items-center justify-end gap-1">
                            <span className="material-symbols-outlined text-emerald-600 text-base">task_alt</span>
                            Đã Xuất Kho
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Create Outbound Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-fade-in">
          <div className="bg-surface-container-lowest border border-surface-border rounded-xl shadow-2xl max-w-lg w-full p-6 text-on-surface">
            <div className="flex items-center justify-between border-b border-surface-border pb-3 mb-4">
              <h3 className="font-headline-md text-lg font-bold">Lập Phiếu Xuất Kho</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-outline hover:text-on-surface">
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            {formError && (
              <div className="mb-4 p-3 bg-rose-50 border border-rose-200 text-rose-700 rounded text-xs font-semibold flex items-center gap-2">
                <span className="material-symbols-outlined text-base">error</span>
                <span>{formError}</span>
              </div>
            )}

            <form onSubmit={handleCreateOutbound} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-outline uppercase mb-1">Chọn Kiện Hàng Cần Xuất</label>
                <select
                  value={formData.package_id}
                  onChange={(e) => setFormData({ ...formData, package_id: e.target.value })}
                  className="w-full bg-surface-container-low border border-surface-border rounded p-2.5 text-sm font-mono focus:border-primary"
                >
                  {availablePackages.length === 0 ? (
                    <option value="">Không có kiện hàng nào trong kho để xuất</option>
                  ) : (
                    availablePackages.map(p => (
                      <option key={p.package_id} value={p.package_id}>
                        {p.package_id} - {p.product_name} (Tồn hiện có: {p.quantity} | Vị trí: {p.location_id || 'N/A'})
                      </option>
                    ))
                  )}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-outline uppercase mb-1">Số Lượng Xuất Kho</label>
                <input
                  type="number"
                  min="1"
                  value={formData.quantity}
                  onChange={(e) => setFormData({ ...formData, quantity: parseInt(e.target.value) || 0 })}
                  className="w-full bg-surface-container-low border border-surface-border rounded p-2.5 text-sm font-mono focus:border-primary"
                />
                <p className="text-[11px] text-outline mt-1">* Lưu ý: Hệ thống sẽ tự động từ chối nếu số lượng xuất lớn hơn tồn kho.</p>
              </div>

              <div className="mt-6 pt-4 border-t border-surface-border flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 border border-surface-border rounded text-sm font-medium hover:bg-surface-container"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={availablePackages.length === 0}
                  className="px-5 py-2 bg-status-info hover:bg-primary text-white rounded text-sm font-medium shadow-sm disabled:opacity-50"
                >
                  Tạo Phiếu Xuất Kho
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
