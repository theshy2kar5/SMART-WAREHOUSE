import React from 'react';

// Loading State Skeleton
export const LoadingSkeleton = ({ rows = 5 }) => {
  return (
    <div className="w-full space-y-4 p-4 animate-pulse">
      <div className="h-8 bg-surface-container rounded w-1/4"></div>
      <div className="space-y-2">
        {Array.from({ length: rows }).map((_, i) => (
          <div key={i} className="h-12 bg-surface-container rounded w-full flex items-center px-4 gap-4">
            <div className="h-4 bg-surface-variant rounded w-1/6"></div>
            <div className="h-4 bg-surface-variant rounded w-1/3"></div>
            <div className="h-4 bg-surface-variant rounded w-1/6"></div>
            <div className="h-4 bg-surface-variant rounded w-1/6"></div>
          </div>
        ))}
      </div>
    </div>
  );
};

// Empty State View
export const EmptyState = ({ message = 'Không có dữ liệu', icon = 'inbox', actionText, onAction }) => {
  return (
    <div className="flex flex-col items-center justify-center p-12 text-center my-6 border border-dashed border-surface-border rounded-lg bg-surface-container-low">
      <div className="w-16 h-16 rounded-full bg-surface-container flex items-center justify-center text-outline mb-4">
        <span className="material-symbols-outlined text-3xl">{icon}</span>
      </div>
      <h4 className="font-headline-md text-base font-medium text-on-surface mb-1">{message}</h4>
      <p className="text-sm text-outline mb-4">Hiện không tìm thấy bản ghi nào khớp với điều kiện lọc.</p>
      {actionText && onAction && (
        <button
          onClick={onAction}
          className="px-4 py-2 bg-primary hover:bg-primary-container text-white rounded font-medium text-sm transition-colors flex items-center gap-2"
        >
          <span className="material-symbols-outlined text-base">add</span>
          {actionText}
        </button>
      )}
    </div>
  );
};

// Error State View with Retry button
export const ErrorState = ({ message = 'Không thể tải dữ liệu.', onRetry }) => {
  return (
    <div className="flex flex-col items-center justify-center p-10 text-center my-6 border border-rose-200 bg-rose-50/50 rounded-lg dark:bg-rose-950/20 dark:border-rose-900">
      <div className="w-14 h-14 rounded-full bg-rose-100 dark:bg-rose-900/50 text-status-danger flex items-center justify-center mb-3">
        <span className="material-symbols-outlined text-3xl">error_outline</span>
      </div>
      <h4 className="font-headline-md text-lg font-semibold text-rose-900 dark:text-rose-200 mb-1">{message}</h4>
      <p className="text-sm text-rose-700 dark:text-rose-300 mb-4 max-w-md">
        Đã xảy ra lỗi khi giao tiếp với hệ thống. Vui lòng kiểm tra kết nối mạng hoặc máy chủ API.
      </p>
      {onRetry && (
        <button
          onClick={onRetry}
          className="px-5 py-2.5 bg-status-danger hover:bg-rose-700 text-white rounded font-medium text-sm transition-colors flex items-center gap-2 shadow-sm"
        >
          <span className="material-symbols-outlined text-base">refresh</span>
          Thử lại
        </button>
      )}
    </div>
  );
};
