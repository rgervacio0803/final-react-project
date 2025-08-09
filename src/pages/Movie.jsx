import React, { useMemo, useState } from "react";
import MovieCard from "../components/MovieCard";
import SkeletonMovies from "../components/SkeletonMovie";
import "./Search.css";
import Film from "../assets/film-162028_1280.png";

const apiKey = "40d2316d";

export default function Movie() {
  const [title, setTitle] = useState("");
  const [year, setYear] = useState("");
  const [genre, setGenre] = useState("");
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showBanner, setShowBanner] = useState(true);

  const years = useMemo(() => {
    const list = [];
    const current = new Date().getFullYear();
    for (let y = current; y >= 1920; y--) list.push(y);
    return list;
  }, []);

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
        )}${year ? `&y=${year}` : ""}`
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

        const filtered = genre
          ? detailed.filter((m) => {
              if (!m.Genre) return false;
              const arr = m.Genre.split(",").map((g) => g.trim().toLowerCase());
              return arr.includes(genre.toLowerCase());
            })
          : detailed;

        setMovies(filtered);
      }
    } catch {
      setError("Something went wrong. Please try again later.");
    } finally {
      setLoading(false);
    }
  }

  function clearSearch() {
    setTitle("");
    setYear("");
    setGenre("");
    setMovies([]);
    setError("");
    setShowBanner(true);
  }

  return (
    <section id="landing__page">
      <h1 className="landing__title">Browse any movie title</h1>

      <input
        id="searchInput"
        type="text"
        placeholder="Search for a movie..."
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        onKeyDown={(e) => e.key === "Enter" && searchMovies()}
      />

      <select
        id="yearFilter"
        value={year}
        onChange={(e) => setYear(e.target.value)}
      >
        <option value="">All Years</option>
        {years.map((y) => (
          <option key={y} value={y}>
            {y}
          </option>
        ))}
      </select>

      <select
        id="genreFilter"
        value={genre}
        onChange={(e) => setGenre(e.target.value)}
      >
        <option value="">All Genres</option>
        {[
          "action",
          "adventure",
          "animation",
          "comedy",
          "crime",
          "drama",
          "fantasy",
          "horror",
          "mystery",
          "romance",
          "sci-fi",
          "thriller",
          "war",
        ].map((g) => (
          <option key={g} value={g}>
            {g.replace(/\b\w/g, (c) => c.toUpperCase())}
          </option>
        ))}
      </select>

      <button id="searchBtn" onClick={searchMovies}>
        Search
      </button>
      <button id="clearBtn" onClick={clearSearch}>
        Clear
      </button>

      {showBanner && (
        <figure className="landing__page--img">
          <img src={Film} alt="" />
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
