import React from "react";

import { Link } from "react-router-dom";


export default function TvCard({ show }) {
  const poster = show?.poster_path
    ? `https://image.tmdb.org/t/p/w500/${show.poster_path}`
    : "https://via.placeholder.com/400x600?text=No+Image";

  const title  = show?.name || show?.original_name || "";
  const rating = show?.vote_average != null ? show.vote_average.toFixed(1) : "N/A";
  const year   = (show?.first_air_date || "").slice(0, 4) || "—";

  return (
    <div className="card mb-4 shadow-sm card-hover card-dark w-100 h-100">
      <div className="poster-frame">
        <img src={poster} alt={title} className="poster-img" />
      </div>
      <div className="card-body d-flex flex-column">
        <h6 className="card-title text-truncate" title={title}>{title}</h6>
        <div className="small text-muted mb-2 d-flex align-items-center gap-2 flex-wrap">
          <span>⭐ {rating}</span>
          <span className="badge-soft">TV</span>
          <span className="badge-soft">{year}</span>
        </div>
        <Link to={`/tv/${show.id}`} className="btn btn-primary btn-sm mt-auto">
          Details
        </Link>
      </div>
    </div>
  );
}
