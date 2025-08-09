import React, { useState } from "react";
import Logo from "../assets/clapperboard-1085692_1280.png";
import Popcorn from "../assets/popcorn-9288699_1280.jpg";

const apiKey = "40d2316d";

export default function Search() {
  const [title, setTitle] = useState("");
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function searchMovies() {
    setError("");
    setMovies([]);
    setLoading(true);

    if (!title.trim()) {
      setError("Please enter a movie title.");
      setLoading(false);
      return;
    }

    try {
      const res = await fetch(
        `https://www.omdbapi.com/?apikey=${apiKey}&s=${encodeURIComponent(
          title
        )}`
      );
      const data = await res.json();

      if (data.Response === "False") {
        setError(data.Error || "No results.");
        setLoading(false);
        return;
      }

      const detailedResults = await Promise.all(
        data.Search.map(async (movie) => {
          const detailRes = await fetch(
            `https://www.omdbapi.com/?apikey=${apiKey}&i=${movie.imdbID}&plot=short`
          );
          return await detailRes.json();
        })
      );

      setMovies(detailedResults);
    } catch (e) {
      console.error(e);
      setError("Something went wrong. Try again later.");
    } finally {
      setLoading(false);
    }
  }

  function clearSearch() {
    setTitle("");
    setMovies([]);
    setError("");
  }

  const hideBanner = loading || movies.length > 0 || !!error;

  return (
    <>
      <header className="navbar">
        <div className="nav__content--wrapper">
          <div className="logo">
            <img className="movie__logo" src={Logo} alt="" />
          </div>
          <div className="nav__title">
            <span className="blue">Movie Database</span>
          </div>
          <ul className="nav__link--list">
            <li className="nav__link">
              <a
                href="#"
                className="nav__link--anchor link__hover-effect link__hover-effect--black"
              >
                <span className="blue">Home</span>
              </a>
            </li>
            <li className="nav__link">
              <a
                href="#"
                className="nav__link--anchor link__hover-effect link__hover-effect--black"
              >
                <span className="blue">Find your movie</span>
              </a>
            </li>
          </ul>
        </div>
      </header>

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

        <figure className={`landing__page--img ${hideBanner ? "hidden" : ""}`}>
          <img src={Popcorn} alt="" />
        </figure>

        {error && <p style={{ color: "red" }}>{error}</p>}

        <div id="spinner" style={{ display: loading ? "block" : "none" }}>
          <div className="spinner"></div>
        </div>

        <div className="movies" id="moviesContainer">
          {movies.map((movie) => (
            <div className="movie" key={movie.imdbID}>
              <img
                src={
                  movie.Poster !== "N/A"
                    ? movie.Poster
                    : "https://via.placeholder.com/200x300"
                }
                alt={movie.Title}
              />
              <h3>{movie.Title}</h3>
              <p>
                <b>Year:</b> {movie.Year}
              </p>
              <p>
                <b>Genre:</b> {movie.Genre}
              </p>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
