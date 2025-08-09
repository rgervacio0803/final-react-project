import React, { useEffect, useMemo, useState } from "react";
import { useParams, Link } from "react-router-dom";

const apiKey = "40d2316d";

function keywordFromTitle(title = "") {
  const stop = new Set([
    "the",
    "a",
    "an",
    "and",
    "of",
    "to",
    "in",
    "on",
    "for",
    "with",
    "at",
    "by",
    "from",
  ]);
  const words = title
    .split(/\s+/)
    .map((w) => w.replace(/[^\w-]/g, "").toLowerCase())
    .filter(Boolean);
  const pick = words.find((w) => !stop.has(w)) || words[0] || "";
  return pick;
}

export default function MovieDetails() {
  const { imdbID } = useParams();
  const [movie, setMovie] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [similar, setSimilar] = useState([]);
  const [similarLoading, setSimilarLoading] = useState(false);

  useEffect(() => {
    async function fetchDetails() {
      setLoading(true);
      setError("");
      setMovie(null);
      setSimilar([]);
      try {
        const res = await fetch(
          `https://www.omdbapi.com/?apikey=${apiKey}&i=${imdbID}&plot=full`
        );
        const data = await res.json();
        if (data.Response === "False") {
          setError(data.Error || "Movie not found.");
        } else {
          setMovie(data);
        }
      } catch (e) {
        setError("Something went wrong. Try again later.");
      } finally {
        setLoading(false);
      }
    }
    fetchDetails();
  }, [imdbID]);

  const keyword = useMemo(
    () => keywordFromTitle(movie?.Title || ""),
    [movie?.Title]
  );

  useEffect(() => {
    if (!keyword) return;
    let cancelled = false;

    async function fetchSimilar() {
      setSimilarLoading(true);
      try {
        const res = await fetch(
          `https://www.omdbapi.com/?apikey=${apiKey}&s=${encodeURIComponent(
            keyword
          )}`
        );
        const data = await res.json();
        if (cancelled) return;

        if (data.Response === "False") {
          setSimilar([]);
        } else {
          const detailed = await Promise.all(
            data.Search.map(async (m) => {
              const r = await fetch(
                `https://www.omdbapi.com/?apikey=${apiKey}&i=${m.imdbID}&plot=short`
              );
              return r.json();
            })
          );

          const trimmed = detailed
            .filter((m) => m.imdbID !== imdbID)
            .slice(0, 6);

          setSimilar(trimmed);
        }
      } catch {
        setSimilar([]);
      } finally {
        if (!cancelled) setSimilarLoading(false);
      }
    }

    fetchSimilar();
    return () => {
      cancelled = true;
    };
  }, [keyword, imdbID]);

  if (loading)
    return <div className="spinner" style={{ margin: "40px auto" }} />;
  if (error) return <p style={{ color: "red", padding: 20 }}>{error}</p>;
  if (!movie) return null;

  return (
    <section className="details container" style={{ padding: "20px" }}>
      <Link
        to="/movie"
        className="back-to-search"
        style={{ display: "inline-block", marginBottom: 16 }}
      >
        ← Back to search
      </Link>

      <div
        className="details__layout"
        style={{
          display: "grid",
          gridTemplateColumns: "240px 1fr",
          gap: "20px",
        }}
      >
        <div>
          <img
            src={
              movie.Poster !== "N/A"
                ? movie.Poster
                : "https://via.placeholder.com/300x450"
            }
            alt={movie.Title}
            style={{ width: "100%", borderRadius: 8 }}
          />
        </div>

        <div>
          <h2 style={{ marginTop: 0 }}>
            {movie.Title} ({movie.Year})
          </h2>
          <p>
            <b>Rated:</b> {movie.Rated}
          </p>
          <p>
            <b>Released:</b> {movie.Released}
          </p>
          <p>
            <b>Runtime:</b> {movie.Runtime}
          </p>
          <p>
            <b>Genre:</b> {movie.Genre}
          </p>
          <p>
            <b>Director:</b> {movie.Director}
          </p>
          <p>
            <b>Writer:</b> {movie.Writer}
          </p>
          <p>
            <b>Actors:</b> {movie.Actors}
          </p>
          <p>
            <b>Language:</b> {movie.Language}
          </p>
          <p>
            <b>Country:</b> {movie.Country}
          </p>
          <p>
            <b>Awards:</b> {movie.Awards}
          </p>
          <p style={{ marginTop: 16, lineHeight: 1.6 }}>
            <b>Plot:</b> {movie.Plot}
          </p>
        </div>
      </div>

      <div style={{ marginTop: 32 }}>
        <h3 style={{ marginBottom: 12 }}>
          Similar titles{keyword ? ` (via "${keyword}")` : ""}
        </h3>

        {similarLoading && (
          <div className="movies">
            {Array.from({ length: 6 }).map((_, i) => (
              <div className="movie" key={i} aria-hidden="true">
                <div className="skel skel-poster" />
                <div className="skel skel-title" />
                <div className="skel skel-line" />
                <div className="skel skel-line short" />
              </div>
            ))}
          </div>
        )}

        {!similarLoading && similar.length === 0 && (
          <p style={{ opacity: 0.7 }}>No similar results found.</p>
        )}

        {!similarLoading && similar.length > 0 && (
          <div className="movies">
            {similar.map((m) => (
              <Link
                to={`/details/${m.imdbID}`}
                key={m.imdbID}
                className="movie"
                style={{ textDecoration: "none", color: "inherit" }}
              >
                <img
                  src={
                    m.Poster !== "N/A"
                      ? m.Poster
                      : "https://via.placeholder.com/200x300"
                  }
                  alt={m.Title}
                />
                <h3>{m.Title}</h3>
                <p>
                  <b>Year:</b> {m.Year}
                </p>
                {m.Genre && (
                  <p>
                    <b>Genre:</b> {m.Genre}
                  </p>
                )}
              </Link>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
