import React from 'react';

export const ConfirmationModal = ({ isOpen, title, message, onConfirm, onCancel, confirmText = 'Xóa', cancelText = 'Hủy', isDanger = true }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-fade-in">
      <div className="bg-surface-container-lowest border border-surface-border rounded-lg shadow-2xl max-w-md w-full p-6 text-on-surface">
        <div className="flex items-center gap-3 mb-4">
          <div className={`w-10 h-10 rounded-full flex items-center justify-center ${isDanger ? 'bg-rose-100 text-rose-600' : 'bg-blue-100 text-blue-600'}`}>
            <span className="material-symbols-outlined">{isDanger ? 'warning' : 'help_outline'}</span>
          </div>
          <div>
            <h3 className="font-headline-md text-lg font-bold">{title || 'Xác nhận'}</h3>
            <p className="text-sm text-outline font-body-md">Hành động này không thể hoàn tác.</p>
          </div>
        </div>

        <p className="text-body-md text-on-surface mb-6 font-medium leading-relaxed">
          {message || 'Bạn có chắc chắn muốn thực hiện thao tác này?'}
        </p>

        <div className="flex justify-end items-center gap-3">
          <button
            onClick={onCancel}
            className="px-4 py-2 rounded border border-surface-border hover:bg-surface-container text-on-surface font-medium transition-colors"
          >
            {cancelText}
          </button>
          <button
            onClick={onConfirm}
            className={`px-4 py-2 rounded text-white font-medium transition-colors ${
              isDanger
                ? 'bg-status-danger hover:bg-rose-700'
                : 'bg-primary hover:bg-primary-container'
            }`}
          >
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
};
