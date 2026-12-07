
import React from 'react';
import { Link } from 'react-router-dom';
import { FaHeart, FaArrowUp } from 'react-icons/fa';

const Footer = () => {
  const currentYear = new Date().getFullYear();

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    });
  };

  return (
    <footer className="mt-auto border-t border-gray-100 bg-white">
      <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">

        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">

          <Link
            to="/"
            aria-label="ShareBite Home"
            className="flex items-center gap-2.5"
          >
            <img
              src="/sharebite-logo.png"
              alt="ShareBite"
              className="h-9 w-9 shrink-0 object-contain"
            />

            <div>
              <p className="text-base font-bold text-gray-900">
                Share<span className="text-[#16834b]">Bite</span>
              </p>
              <p className="text-[11px] text-gray-500">
                Share Food. Spread Hope.
              </p>
            </div>
          </Link>

          <nav
            aria-label="Footer navigation"
            className="flex flex-wrap items-center gap-x-5 gap-y-2"
          >
            <Link to="/" className="text-xs text-gray-500 hover:text-[#16834b]">
              Home
            </Link>

            <Link to="/view-donations" className="text-xs text-gray-500 hover:text-[#16834b]">
              Explore Food
            </Link>

            <Link to="/donate" className="text-xs text-gray-500 hover:text-[#16834b]">
              Donate
            </Link>

            <Link to="/auth" className="text-xs text-gray-500 hover:text-[#16834b]">
              Join Us
            </Link>

            <a
              href="https://sdgs.un.org/goals/goal2"
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs text-gray-500 hover:text-[#16834b]"
            >
              Zero Hunger ↗
            </a>
          </nav>

          <button
            type="button"
            onClick={scrollToTop}
            aria-label="Back to top"
            className="hidden h-9 w-9 items-center justify-center rounded-lg border border-gray-200 text-gray-500 transition hover:border-[#16834b] hover:bg-[#16834b] hover:text-white md:flex"
          >
            <FaArrowUp />
          </button>
        </div>

        <div className="mt-4 flex flex-col items-center justify-between gap-2 border-t border-gray-100 pt-3 text-center sm:flex-row sm:text-left">
          <p className="text-[11px] text-gray-500">
            © {currentYear} ShareBite. All rights reserved.
          </p>

          <p className="flex items-center gap-1 text-[11px] text-gray-500">
            Made with <FaHeart className="text-red-400" /> for a better tomorrow.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
