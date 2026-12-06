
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
      <div className="mx-auto max-w-7xl px-5 py-8 sm:px-8">

        {/* Main Footer Row */}
        <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">

          {/* Brand */}
          <div className="flex items-center gap-3">
            <Link
              to="/"
              aria-label="ShareBite Home"
              className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl"
            >
              <img
                src="/sharebite-logo.png"
                alt="ShareBite logo"
                className="h-full w-full rounded-xl object-contain"
              />
            </Link>

            <div>
              <Link
                to="/"
                className="text-xl font-extrabold tracking-tight text-gray-900"
              >
                Share<span className="text-emerald-600">Bite</span>
              </Link>

              <p className="mt-0.5 text-xs text-gray-500">
                Share Food. Spread Hope.
              </p>
            </div>
          </div>

          {/* Navigation */}
          <nav
            aria-label="Footer navigation"
            className="flex flex-wrap items-center gap-x-6 gap-y-3"
          >
            <Link
              to="/"
              className="text-sm text-gray-500 transition hover:text-emerald-600"
            >
              Home
            </Link>

            <Link
              to="/view-donations"
              className="text-sm text-gray-500 transition hover:text-emerald-600"
            >
              Explore Food
            </Link>

            <Link
              to="/donate"
              className="text-sm text-gray-500 transition hover:text-emerald-600"
            >
              Donate
            </Link>

            <Link
              to="/auth"
              className="text-sm text-gray-500 transition hover:text-emerald-600"
            >
              Join Us
            </Link>

            <a
              href="https://sdgs.un.org/goals/goal2"
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm text-gray-500 transition hover:text-emerald-600"
            >
              Zero Hunger ↗
            </a>
          </nav>

          {/* Back to Top */}
          <button
            type="button"
            onClick={scrollToTop}
            aria-label="Back to top"
            className="hidden h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-gray-200 text-gray-500 transition hover:border-emerald-600 hover:bg-emerald-600 hover:text-white md:flex"
          >
            <FaArrowUp className="text-sm" />
          </button>
        </div>

        {/* Bottom Row */}
        <div className="mt-6 flex flex-col items-center justify-between gap-3 border-t border-gray-100 pt-5 text-center sm:flex-row sm:text-left">
          <p className="text-xs text-gray-500">
            © {currentYear} ShareBite. All rights reserved.
          </p>

          <p className="flex items-center gap-1.5 text-xs text-gray-500">
            Made with <FaHeart className="text-red-400" /> for a better tomorrow.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
