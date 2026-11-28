export const Spinner = ({ className = 'h-6 w-6' }: { className?: string }) => (
  <div
    className={`animate-spin rounded-full border-2 border-blue-600 border-t-transparent ${className}`}
    role="status"
    aria-label="Đang tải"
  />
);

export const FullPageSpinner = () => (
  <div className="flex min-h-screen items-center justify-center">
    <Spinner className="h-8 w-8" />
  </div>
);
