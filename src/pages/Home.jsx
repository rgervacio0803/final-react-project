import React, { useState } from "react";
import MovieCard from "../components/MovieCard";
import SkeletonMovies from "../components/SkeletonMovie";
import Popcorn from "../assets/popcorn-9288699_1280.jpg";

const apiKey = "40d2316d";

export default function Home() {
  const [title, setTitle] = useState("");
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showBanner, setShowBanner] = useState(true);

  async function searchMovies() {
    if (!title.trim()) {
      setError("Please enter a movie title.");
      setMovies([]);
      return;
    }

    setShowBanner(false);
    setLoading(true);
    setError("");
    setMovies([]);

    try {
      const res = await fetch(
        `https://www.omdbapi.com/?apikey=${apiKey}&s=${encodeURIComponent(
          title
        )}`
      );
      const data = await res.json();

      if (data.Response === "False") {
        setError(data.Error || "No results.");
      } else {
        const detailed = await Promise.all(
          data.Search.map(async (m) => {
            const r = await fetch(
              `https://www.omdbapi.com/?apikey=${apiKey}&i=${m.imdbID}&plot=short`
            );
            return r.json();
          })
        );
        setMovies(detailed);
      }
    } catch {
      setError("Something went wrong. Try again later.");
    } finally {
      setLoading(false);
    }
  }

  function clearSearch() {
    setTitle("");
    setMovies([]);
    setError("");
    setShowBanner(true);
  }

  return (
    <section id="landing__page">
      <h1 className="landing__title">Quick search of any movie title</h1>

      <input
        id="searchInput"
        type="text"
        placeholder="Search for a movie..."
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        onKeyDown={(e) => e.key === "Enter" && searchMovies()}
      />
      <button id="searchBtn" onClick={searchMovies}>
        Search
      </button>
      <button id="clearBtn" onClick={clearSearch}>
        Clear
      </button>

      {showBanner && (
        <figure className="landing__page--img">
          <img src={Popcorn} alt="" />
        </figure>
      )}

      {error && <p style={{ color: "red" }}>{error}</p>}

      {loading ? (
        <SkeletonMovies />
      ) : (
        <div className="movies" id="moviesContainer">
          {movies.map((movie) => (
            <MovieCard key={movie.imdbID} movie={movie} />
          ))}
        </div>
      )}
    </section>
  );
}
