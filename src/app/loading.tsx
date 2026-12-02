export default function Loading() {
  return (
    <div className="container-page py-10" aria-busy="true" aria-label="Loading">
      <div className="skeleton h-10 w-64 rounded" />
      <div className="mt-10 grid grid-cols-2 gap-6 md:grid-cols-4">
        {Array.from({ length: 8 }, (_, i) => (
          <div key={i}>
            <div className="skeleton aspect-[4/5] rounded-sm" />
            <div className="skeleton mt-3 h-3 w-3/4 rounded" />
          </div>
        ))}
      </div>
    </div>
  );
}
