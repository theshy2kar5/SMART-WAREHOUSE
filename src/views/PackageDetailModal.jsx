import React, { useEffect, useState } from 'react';
import { api } from '../services/api';

export const PackageDetailModal = ({ isOpen, packageId, onClose }) => {
  const [pkg, setPkg] = useState(null);
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isOpen && packageId) {
      setLoading(true);
      Promise.all([
        api.getPackageById(packageId).catch(() => null),
        api.getActivities({ package_id: packageId }).catch(() => [])
      ]).then(([p, acts]) => {
        setPkg(p);
        setActivities(acts || []);
        setLoading(false);
      });
    }
  }, [isOpen, packageId]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-fade-in">
      <div className="bg-surface-container-lowest border border-surface-border rounded-xl shadow-2xl max-w-2xl w-full p-6 text-on-surface overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-surface-border pb-4 mb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-status-info/10 text-status-info flex items-center justify-center font-bold">
              <span className="material-symbols-outlined">inventory_2</span>
            </div>
            <div>
              <h3 className="font-headline-md text-lg font-bold">Chi tiết Kiện hàng</h3>
              <p className="text-xs text-outline font-mono">Mã kiện: {packageId}</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1 rounded text-outline hover:text-on-surface hover:bg-surface-container transition-colors">
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>

        {/* Content */}
        {loading ? (
          <div className="p-8 text-center text-outline">Đang tải chi tiết kiện hàng...</div>
        ) : !pkg ? (
          <div className="p-8 text-center text-rose-600 font-medium">Không tìm thấy dữ liệu kiện hàng.</div>
        ) : (
          <div className="overflow-y-auto space-y-6 pr-1">
            {/* Grid Information */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 bg-surface-container-low p-4 rounded-lg border border-surface-border text-xs">
              <div>
                <span className="text-outline uppercase tracking-wider block font-semibold mb-1">Mã kiện</span>
                <span className="font-mono text-sm font-bold text-primary">{pkg.package_id}</span>
              </div>
              <div>
                <span className="text-outline uppercase tracking-wider block font-semibold mb-1">Tên sản phẩm</span>
                <span className="font-bold text-on-surface text-sm">{pkg.product_name}</span>
              </div>
              <div>
                <span className="text-outline uppercase tracking-wider block font-semibold mb-1">Loại hàng</span>
                <span className="badge-info px-2 py-0.5 rounded font-medium inline-block">{pkg.category}</span>
              </div>
              <div>
                <span className="text-outline uppercase tracking-wider block font-semibold mb-1">Số lượng tồn</span>
                <span className="font-mono text-sm font-bold text-emerald-600">{pkg.quantity.toLocaleString()}</span>
              </div>
              <div>
                <span className="text-outline uppercase tracking-wider block font-semibold mb-1">Vị trí hiện tại</span>
                <span className="font-mono text-sm font-bold text-on-surface bg-surface border px-2 py-0.5 rounded">
                  {pkg.location_id || 'Chưa gán'}
                </span>
              </div>
              <div>
                <span className="text-outline uppercase tracking-wider block font-semibold mb-1">Trạng thái</span>
                <span className={`px-2.5 py-0.5 rounded-full font-bold text-[11px] ${pkg.status === 'IN_STOCK' ? 'badge-success' : 'badge-warning'}`}>
                  {pkg.status}
                </span>
              </div>
            </div>

            {/* Location History Timeline */}
            <div>
              <h4 className="font-bold text-sm text-on-surface mb-3 flex items-center gap-2">
                <span className="material-symbols-outlined text-primary text-base">history</span>
                Lịch sử di chuyển & Thao tác
              </h4>
              {activities.length === 0 ? (
                <div className="text-xs text-outline p-4 border border-dashed rounded text-center">Chưa có lịch sử lưu vết cho kiện này.</div>
              ) : (
                <div className="relative border-l-2 border-surface-border ml-3 pl-4 space-y-4 text-xs">
                  {activities.map((act, i) => (
                    <div key={i} className="relative">
                      <div className="absolute -left-[23px] top-0.5 w-3 h-3 rounded-full bg-status-info border-2 border-white"></div>
                      <div className="font-mono text-[11px] text-outline">
                        {new Date(act.created_at || Date.now()).toLocaleString('vi-VN')}
                      </div>
                      <div className="font-semibold text-on-surface mt-0.5">
                        Thao tác: <span className="text-primary">{act.action}</span>
                      </div>
                      <div className="text-outline mt-0.5 font-mono">
                        Vị trí cũ: <span className="text-slate-700 dark:text-slate-300">{act.previous_location || 'None'}</span> → Vị trí mới: <span className="text-emerald-600 font-bold">{act.new_location || 'None'}</span>
                      </div>
                      <div className="text-[11px] text-outline mt-0.5">Thực hiện bởi: {act.user || 'Hệ thống kho'}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="mt-6 pt-4 border-t border-surface-border flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-surface-container hover:bg-surface-container-high border border-surface-border rounded text-sm font-medium transition-colors"
          >
            Đóng
          </button>
        </div>
      </div>
    </div>
  );
};
