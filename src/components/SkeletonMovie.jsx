import React from "react";

export default function SkeletonMovies({ count = 8 }) {
  return (
    <div className="movies">
      {Array.from({ length: count }).map((_, i) => (
        <div className="movie" key={i} aria-hidden="true">
          <div className="skel skel-poster" />
          <div className="skel skel-title" />
          <div className="skel skel-line" />
          <div className="skel skel-line short" />
        </div>
      ))}
    </div>
  );
}
