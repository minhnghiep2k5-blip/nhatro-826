export const PlaceholderPage = ({ title }: { title: string }) => (
  <div className="mx-auto max-w-4xl px-4 py-12">
    <h1 className="text-2xl font-bold text-slate-900">{title}</h1>
    <p className="mt-2 text-sm text-slate-500">
      Tính năng sẽ được hoàn thiện ở các phase tiếp theo.
    </p>
  </div>
);
