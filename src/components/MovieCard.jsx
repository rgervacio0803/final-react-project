import React from "react";
import { Link } from "react-router-dom";

export default function MovieCard({ movie }) {
  return (
    <Link to={`/details/${movie.imdbID}`} className="movie" style={{ textDecoration: "none", color: "inherit" }}>
      <img
        src={movie.Poster !== "N/A" ? movie.Poster : "https://via.placeholder.com/200x300"}
        alt={movie.Title}
      />
      <h3>{movie.Title}</h3>
      <p><b>Year:</b> {movie.Year}</p>
      <p><b>Genre:</b> {movie.Genre}</p>
    </Link>
  );
}
