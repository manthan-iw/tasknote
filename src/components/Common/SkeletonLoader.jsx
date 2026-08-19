import React from "react";

export function SkeletonCard() {
  return (
    <div className="card skeleton-card skeleton-pulse" style={{ display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
      <div className="skeleton-text skeleton-pulse" style={{ width: "40%", height: 14 }} />
      <div className="skeleton-text skeleton-pulse" style={{ width: "85%", height: 18 }} />
      <div className="skeleton-text skeleton-pulse" style={{ width: "60%", height: 12 }} />
    </div>
  );
}

export function SkeletonGrid({ count = 4 }) {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 16 }}>
      {Array.from({ length: count }).map((_, i) => (
        <SkeletonCard key={i} />
      ))}
    </div>
  );
}
