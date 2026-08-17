import React, { useState } from 'react';
import { useWarehouse } from '../context/WarehouseContext';
import { PackageDetailModal } from './PackageDetailModal';
import { ConfirmationModal } from '../components/common/ConfirmationModal';
import { LoadingSkeleton, EmptyState, ErrorState } from '../components/common/StateViews';

export const PackageManagementView = () => {
  const { packages, locations, loading, error, refreshAllData, addToast, api } = useWarehouse();
  
  // Search & Filters
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [zoneFilter, setZoneFilter] = useState('');

  // Modals state
  const [selectedPackageId, setSelectedPackageId] = useState(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [targetPackage, setTargetPackage] = useState(null);

  // Form state
  const [formData, setFormData] = useState({
    package_id: '',
    product_name: '',
    category: 'Điện tử',
    quantity: 10,
    location_id: 'A-01-01',
    status: 'IN_STOCK'
  });
  const [formError, setFormError] = useState('');

  // Filter package data
  const filteredPackages = packages.filter(p => {
    const matchesSearch = !search || p.package_id.toLowerCase().includes(search.toLowerCase()) || p.product_name.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = !statusFilter || p.status === statusFilter;
    const matchesCategory = !categoryFilter || p.category === categoryFilter;
    const matchesZone = !zoneFilter || (p.location_id && p.location_id.startsWith(zoneFilter));
    return matchesSearch && matchesStatus && matchesCategory && matchesZone;
  });

  // Action handlers
  const handleOpenAdd = () => {
    setFormData({
      package_id: `PKG-${String(packages.length + 1).padStart(3, '0')}`,
      product_name: '',
      category: 'Điện tử',
      quantity: 50,
      location_id: locations.length > 0 ? locations[0].location_id : 'A-01-01',
      status: 'IN_STOCK'
    });
    setFormError('');
    setIsAddOpen(true);
  };

  const handleOpenEdit = (pkg) => {
    setTargetPackage(pkg);
    setFormData({
      package_id: pkg.package_id,
      product_name: pkg.product_name,
      category: pkg.category,
      quantity: pkg.quantity,
      location_id: pkg.location_id || '',
      status: pkg.status
    });
    setFormError('');
    setIsEditOpen(true);
  };

  const handleOpenDelete = (pkg) => {
    setTargetPackage(pkg);
    setIsDeleteOpen(true);
  };

  const handleOpenDetail = (pkgId) => {
    setSelectedPackageId(pkgId);
    setIsDetailOpen(true);
  };

  // Submit Add Package Form
  const handleSubmitAdd = async (e) => {
    e.preventDefault();
    setFormError('');

    if (!formData.package_id.trim()) {
      setFormError('Mã kiện không được để trống.');
      return;
    }
    if (!formData.product_name.trim()) {
      setFormError('Tên hàng không được để trống.');
      return;
    }
    if (Number(formData.quantity) <= 0) {
      setFormError('Số lượng phải lớn hơn 0.');
      return;
    }

    try {
      await api.createPackage(formData);
      addToast(`Đã thêm kiện hàng ${formData.package_id} thành công!`, 'success');
      setIsAddOpen(false);
      refreshAllData();
    } catch (err) {
      setFormError(err.message || 'Không thể thêm kiện hàng');
    }
  };

  // Submit Edit Package Form
  const handleSubmitEdit = async (e) => {
    e.preventDefault();
    setFormError('');

    if (!formData.product_name.trim()) {
      setFormError('Tên hàng không được để trống.');
      return;
    }
    if (Number(formData.quantity) < 0) {
      setFormError('Số lượng không được âm.');
      return;
    }

    try {
      await api.updatePackage(targetPackage.package_id, formData);
      addToast(`Đã cập nhật kiện hàng ${targetPackage.package_id}!`, 'success');
      setIsEditOpen(false);
      refreshAllData();
    } catch (err) {
      setFormError(err.message || 'Không thể cập nhật kiện hàng');
    }
  };

  // Confirm Delete Package
  const handleConfirmDelete = async () => {
    if (!targetPackage) return;
    try {
      await api.deletePackage(targetPackage.package_id);
      addToast(`Đã xóa kiện hàng ${targetPackage.package_id}`, 'success');
      setIsDeleteOpen(false);
      refreshAllData();
    } catch (err) {
      addToast(err.message || 'Không thể xóa kiện hàng', 'error');
      setIsDeleteOpen(false);
    }
  };

  if (loading && packages.length === 0) return <LoadingSkeleton rows={8} />;
  if (error && packages.length === 0) return <ErrorState message={error} onRetry={refreshAllData} />;

  return (
    <div className="flex flex-col gap-6 animate-fade-in">
      {/* Top Header & Actions */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="font-headline-lg text-2xl font-bold text-on-surface">Quản lý Hàng hóa</h2>
          <p className="text-sm text-outline">Quản lý danh sách, số lượng tồn kho và vị trí lưu trữ các kiện hàng</p>
        </div>
        <button
          onClick={handleOpenAdd}
          className="bg-primary hover:bg-primary-container text-white px-4 py-2 rounded-lg font-label-caps text-xs font-semibold flex items-center gap-2 shadow-sm transition-colors"
        >
          <span className="material-symbols-outlined text-lg">add_box</span>
          Thêm hàng hóa
        </button>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-surface-container-lowest border border-surface-border p-4 rounded-xl shadow-sm flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="relative w-full md:w-80">
          <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-outline text-lg">
            search
          </span>
          <input
            type="text"
            placeholder="Tìm theo mã kiện hoặc tên hàng..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-surface-container-low border border-surface-border rounded-lg pl-10 pr-4 py-2 text-sm text-on-surface focus:outline-none focus:border-primary"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
          {/* Status Filter */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-surface-container-low border border-surface-border text-on-surface text-xs rounded-lg px-3 py-2 focus:outline-none focus:border-primary"
          >
            <option value="">Tất cả Trạng thái</option>
            <option value="IN_STOCK">Trong kho (IN_STOCK)</option>
            <option value="LOW_STOCK">Tồn thấp (LOW_STOCK)</option>
            <option value="ALERT">Cảnh báo (ALERT)</option>
            <option value="SHIPPED">Đã xuất (SHIPPED)</option>
          </select>

          {/* Category Filter */}
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="bg-surface-container-low border border-surface-border text-on-surface text-xs rounded-lg px-3 py-2 focus:outline-none focus:border-primary"
          >
            <option value="">Tất cả Loại hàng</option>
            <option value="Điện tử">Điện tử</option>
            <option value="Công nghiệp">Công nghiệp</option>
            <option value="Cơ khí">Cơ khí</option>
            <option value="Đóng gói">Đóng gói</option>
          </select>

          {/* Zone Filter */}
          <select
            value={zoneFilter}
            onChange={(e) => setZoneFilter(e.target.value)}
            className="bg-surface-container-low border border-surface-border text-on-surface text-xs rounded-lg px-3 py-2 focus:outline-none focus:border-primary"
          >
            <option value="">Tất cả Khu vực Zone</option>
            <option value="A">Zone A</option>
            <option value="B">Zone B</option>
            <option value="C">Zone C</option>
          </select>

          {(search || statusFilter || categoryFilter || zoneFilter) && (
            <button
              onClick={() => { setSearch(''); setStatusFilter(''); setCategoryFilter(''); setZoneFilter(''); }}
              className="text-xs text-rose-600 hover:underline font-medium"
            >
              Xóa bộ lọc
            </button>
          )}
        </div>
      </div>

      {/* Main Data Table */}
      <div className="bg-surface-container-lowest border border-surface-border rounded-xl shadow-sm overflow-hidden">
        {filteredPackages.length === 0 ? (
          <EmptyState
            message="Không có dữ liệu kiện hàng"
            actionText="Thêm kiện hàng"
            onAction={handleOpenAdd}
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-surface-container-low text-outline font-label-caps text-xs uppercase border-b border-surface-border tracking-wider">
                <tr>
                  <th className="px-5 py-4 font-semibold">Mã kiện</th>
                  <th className="px-5 py-4 font-semibold">Tên hàng</th>
                  <th className="px-5 py-4 font-semibold">Loại hàng</th>
                  <th className="px-5 py-4 font-semibold">Số lượng</th>
                  <th className="px-5 py-4 font-semibold">Vị trí</th>
                  <th className="px-5 py-4 font-semibold">Trạng thái</th>
                  <th className="px-5 py-4 font-semibold text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-surface-border text-sm text-on-surface font-body-md">
                {filteredPackages.map((pkg) => (
                  <tr key={pkg.package_id} className="hover:bg-surface-container-low transition-colors">
                    <td className="px-5 py-4 font-mono text-xs font-bold text-primary">
                      <button onClick={() => handleOpenDetail(pkg.package_id)} className="hover:underline">
                        {pkg.package_id}
                      </button>
                    </td>
                    <td className="px-5 py-4 font-semibold text-on-surface">{pkg.product_name}</td>
                    <td className="px-5 py-4">
                      <span className="badge-info px-2.5 py-0.5 rounded text-xs font-medium">
                        {pkg.category}
                      </span>
                    </td>
                    <td className="px-5 py-4 font-mono font-bold text-slate-800 dark:text-slate-200">
                      {pkg.quantity.toLocaleString()}
                    </td>
                    <td className="px-5 py-4">
                      <span className="bg-surface border border-surface-border px-2 py-1 rounded text-xs font-mono font-semibold">
                        {pkg.location_id || 'Chưa gán'}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${
                          pkg.status === 'IN_STOCK'
                            ? 'badge-success'
                            : pkg.status === 'LOW_STOCK'
                            ? 'badge-warning'
                            : pkg.status === 'ALERT'
                            ? 'badge-danger'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        <span className="w-1.5 h-1.5 rounded-full bg-current"></span>
                        {pkg.status}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => handleOpenDetail(pkg.package_id)}
                          className="p-1.5 text-outline hover:text-primary hover:bg-surface-container rounded transition-colors"
                          title="Xem chi tiết"
                        >
                          <span className="material-symbols-outlined text-lg">visibility</span>
                        </button>
                        <button
                          onClick={() => handleOpenEdit(pkg)}
                          className="p-1.5 text-outline hover:text-amber-600 hover:bg-surface-container rounded transition-colors"
                          title="Sửa kiện hàng"
                        >
                          <span className="material-symbols-outlined text-lg">edit</span>
                        </button>
                        <button
                          onClick={() => handleOpenDelete(pkg)}
                          className="p-1.5 text-outline hover:text-rose-600 hover:bg-surface-container rounded transition-colors"
                          title="Xóa kiện hàng"
                        >
                          <span className="material-symbols-outlined text-lg">delete</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Detail Modal */}
      <PackageDetailModal
        isOpen={isDetailOpen}
        packageId={selectedPackageId}
        onClose={() => setIsDetailOpen(false)}
      />

      {/* Delete Confirmation Modal */}
      <ConfirmationModal
        isOpen={isDeleteOpen}
        title="Xóa Kiện Hàng"
        message={`Bạn có chắc chắn muốn xóa kiện hàng ${targetPackage?.package_id} (${targetPackage?.product_name}) khỏi kho?`}
        onConfirm={handleConfirmDelete}
        onCancel={() => setIsDeleteOpen(false)}
        confirmText="Xóa Kiện Hàng"
        isDanger={true}
      />

      {/* Add / Edit Form Modal */}
      {(isAddOpen || isEditOpen) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-fade-in">
          <div className="bg-surface-container-lowest border border-surface-border rounded-xl shadow-2xl max-w-lg w-full p-6 text-on-surface">
            <div className="flex items-center justify-between border-b border-surface-border pb-3 mb-4">
              <h3 className="font-headline-md text-lg font-bold">
                {isAddOpen ? 'Thêm Kiện Hàng Mới' : `Sửa Kiện Hàng ${targetPackage?.package_id}`}
              </h3>
              <button
                onClick={() => { setIsAddOpen(false); setIsEditOpen(false); }}
                className="text-outline hover:text-on-surface"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            {formError && (
              <div className="mb-4 p-3 bg-rose-50 border border-rose-200 text-rose-700 rounded text-xs font-semibold">
                {formError}
              </div>
            )}

            <form onSubmit={isAddOpen ? handleSubmitAdd : handleSubmitEdit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-outline uppercase mb-1">Mã Kiện (Package ID)</label>
                <input
                  type="text"
                  disabled={isEditOpen}
                  value={formData.package_id}
                  onChange={(e) => setFormData({ ...formData, package_id: e.target.value })}
                  placeholder="VD: PKG-008"
                  className="w-full bg-surface-container-low border border-surface-border rounded p-2.5 text-sm font-mono focus:border-primary disabled:opacity-60"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-outline uppercase mb-1">Tên Hàng Hóa</label>
                <input
                  type="text"
                  value={formData.product_name}
                  onChange={(e) => setFormData({ ...formData, product_name: e.target.value })}
                  placeholder="Nhập tên sản phẩm..."
                  className="w-full bg-surface-container-low border border-surface-border rounded p-2.5 text-sm focus:border-primary"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-outline uppercase mb-1">Loại Hàng</label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="w-full bg-surface-container-low border border-surface-border rounded p-2.5 text-sm focus:border-primary"
                  >
                    <option value="Điện tử">Điện tử</option>
                    <option value="Công nghiệp">Công nghiệp</option>
                    <option value="Cơ khí">Cơ khí</option>
                    <option value="Đóng gói">Đóng gói</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-outline uppercase mb-1">Số Lượng</label>
                  <input
                    type="number"
                    min="0"
                    value={formData.quantity}
                    onChange={(e) => setFormData({ ...formData, quantity: parseInt(e.target.value) || 0 })}
                    className="w-full bg-surface-container-low border border-surface-border rounded p-2.5 text-sm font-mono focus:border-primary"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-outline uppercase mb-1">Vị Trí Lưu Kho</label>
                  <select
                    value={formData.location_id}
                    onChange={(e) => setFormData({ ...formData, location_id: e.target.value })}
                    className="w-full bg-surface-container-low border border-surface-border rounded p-2.5 text-sm font-mono focus:border-primary"
                  >
                    {locations.map((loc) => (
                      <option key={loc.location_id} value={loc.location_id}>
                        {loc.location_id} ({loc.status})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-outline uppercase mb-1">Trạng Thái</label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                    className="w-full bg-surface-container-low border border-surface-border rounded p-2.5 text-sm focus:border-primary"
                  >
                    <option value="IN_STOCK">IN_STOCK</option>
                    <option value="LOW_STOCK">LOW_STOCK</option>
                    <option value="ALERT">ALERT</option>
                    <option value="SHIPPED">SHIPPED</option>
                  </select>
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-surface-border flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => { setIsAddOpen(false); setIsEditOpen(false); }}
                  className="px-4 py-2 border border-surface-border rounded text-sm font-medium hover:bg-surface-container"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-primary hover:bg-primary-container text-white rounded text-sm font-medium shadow-sm"
                >
                  {isAddOpen ? 'Thêm Kiện Hàng' : 'Lưu Thay Đổi'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
