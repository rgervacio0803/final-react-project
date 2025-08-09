import React from "react";
import { BrowserRouter as Router, Routes, Route, Link } from "react-router-dom";
import Home from "./pages/Home";
import Movie from "./pages/Movie";
import Logo from "../src/assets/clapperboard-1085692_1280.png"
import MovieDetails from "./pages/MovieDetails";

export default function App() {
  return (
    <Router>
      <header className="navbar">
        <div className="nav__content--wrapper">
          <div className="logo">
            <img className="movie__logo" src={Logo} alt="logo" />
          </div>
          <div className="nav__title"><span className="blue">Movie Database</span></div>
          <ul className="nav__link--list">
            <li className="nav__link">
              <Link to="/" className="nav__link--anchor link__hover-effect link__hover-effect--black">
                <span className="blue">Home</span>
              </Link>
            </li>
            <li className="nav__link">
              <Link to="/movie" className="nav__link--anchor link__hover-effect link__hover-effect--black">
                <span className="blue">Find your movie</span>
              </Link>
            </li>
          </ul>
        </div>
      </header>

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/movie" element={<Movie />} />
        <Route path="/details/:imdbID" element={<MovieDetails />} />
      </Routes>
    </Router>
  );
}
