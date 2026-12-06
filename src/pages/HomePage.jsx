
import React from 'react';
import { Link } from 'react-router-dom';
import {
  FaLeaf,
  FaHandHoldingHeart,
  FaUtensils,
  FaUsers,
  FaArrowRight,
  FaHeart,
  FaCheckCircle,
  FaSeedling,
  FaHandsHelping,
} from 'react-icons/fa';

const HomePage = () => {
  const steps = [
    {
      number: '01',
      icon: <FaUtensils />,
      title: 'Share Surplus Food',
      description:
        'Donors list their extra edible food with details about quantity, availability, and pickup location.',
    },
    {
      number: '02',
      icon: <FaHandsHelping />,
      title: 'Connect with NGOs',
      description:
        'Registered NGOs explore available donations and request food that their communities need.',
    },
    {
      number: '03',
      icon: <FaHeart />,
      title: 'Make an Impact',
      description:
        'Donors and NGOs coordinate collection so surplus food reaches people instead of going to waste.',
    },
  ];

  const benefits = [
    'Reduce avoidable food waste',
    'Support communities facing food insecurity',
    'Connect donors with registered NGOs',
    'Encourage sustainable food sharing',
  ];

  return (
    <div className="overflow-hidden bg-[#f7faf7]">

      {/* Hero Section */}
      <section className="relative mx-auto max-w-[1600px] px-5 pb-16 pt-12 sm:px-8 sm:pb-24 sm:pt-20 lg:px-12 lg:pt-24">
        <div className="grid items-center gap-14 lg:grid-cols-2">

          {/* Hero Content */}
          <div className="relative z-10">

            {/* ShareBite Brand */}
            <div className="mb-8 flex items-center gap-3">
              <div className="flex h-16 w-16 items-center justify-center overflow-hidden rounded-2xl border border-emerald-100 bg-white p-1 shadow-sm">
                <img
                  src="/sharebite-logo.png"
                  alt="ShareBite logo"
                  className="h-full w-full object-contain"
                />
              </div>

              <div>
                <p className="text-2xl font-extrabold tracking-tight text-gray-900">
                  Share<span className="text-emerald-600">Bite</span>
                </p>
                <p className="mt-0.5 text-[11px] font-bold uppercase tracking-wider text-gray-400">
                  Share Food. Spread Hope.
                </p>
              </div>
            </div>

            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-emerald-100 bg-white px-4 py-2 text-sm font-semibold text-emerald-700 shadow-sm">
              <FaLeaf className="text-emerald-500" />
              A community that cares
            </div>

            <h1 className="max-w-2xl text-5xl font-extrabold leading-[1.12] tracking-tight text-gray-900 sm:text-6xl lg:text-7xl">
              Good Food.
              <span className="block text-emerald-600">
                Greater Good.
              </span>
            </h1>

            <p className="mt-7 max-w-xl text-lg leading-8 text-gray-600 sm:text-xl">
              Every meal deserves a purpose. ShareBite connects people
              with surplus food to communities that need it, turning
              everyday generosity into meaningful change.
            </p>

            <p className="mt-4 text-sm font-semibold tracking-wide text-emerald-700">
              Share Food. Spread Hope.
            </p>

            <div className="mt-9 flex flex-col gap-4 sm:flex-row">
              <Link
                to="/donate"
                className="inline-flex items-center justify-center gap-3 rounded-xl bg-emerald-600 px-7 py-4 text-base font-bold text-white shadow-lg shadow-emerald-100 transition duration-300 hover:-translate-y-1 hover:bg-emerald-700 hover:shadow-xl"
              >
                Donate Food
                <FaArrowRight />
              </Link>

              <Link
                to="/view-donations"
                className="inline-flex items-center justify-center gap-3 rounded-xl border border-gray-200 bg-white px-7 py-4 text-base font-bold text-gray-800 transition duration-300 hover:-translate-y-1 hover:border-emerald-300 hover:text-emerald-700"
              >
                Explore Donations
              </Link>
            </div>

            <div className="mt-10 flex flex-wrap items-center gap-x-7 gap-y-4 text-sm text-gray-500">
              <div className="flex items-center gap-2">
                <FaCheckCircle className="text-emerald-600" />
                Community-driven
              </div>

              <div className="flex items-center gap-2">
                <FaCheckCircle className="text-emerald-600" />
                Fighting food waste
              </div>
            </div>
          </div>

          {/* Hero Visual */}
          <div className="relative mx-auto w-full max-w-xl">
            <div className="absolute -right-8 -top-8 h-48 w-48 rounded-full bg-emerald-100/70 blur-3xl" />
            <div className="absolute -bottom-8 -left-8 h-48 w-48 rounded-full bg-lime-100/70 blur-3xl" />

            <div className="relative overflow-hidden rounded-[2rem] border border-emerald-100 bg-[#eaf3e9] p-5 shadow-xl sm:p-8">
              <img
                src="https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=1200&q=85"
                alt="Fresh, nutritious food prepared for sharing"
                className="h-[340px] w-full rounded-2xl object-cover sm:h-[430px]"
              />

              <div className="absolute bottom-10 left-8 right-8 rounded-2xl border border-white/60 bg-white/95 p-5 shadow-lg backdrop-blur-sm sm:bottom-14 sm:left-12 sm:right-12">
                <div className="flex items-center gap-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-xl text-emerald-700">
                    <FaHandHoldingHeart />
                  </div>

                  <div>
                    <p className="font-bold text-gray-900">
                      Small acts. Big impact.
                    </p>
                    <p className="mt-1 text-sm text-gray-500">
                      Every donation can make a difference.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Mission Strip */}
      <section className="border-y border-emerald-100 bg-white">
        <div className="mx-auto grid max-w-[1600px] grid-cols-1 gap-8 px-6 py-10 sm:grid-cols-3 sm:px-10 lg:px-16">

          <div className="flex items-center justify-center gap-4 sm:justify-start">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-50 text-xl text-emerald-700">
              <FaLeaf />
            </div>
            <div>
              <h3 className="font-bold text-gray-900">Less Food Waste</h3>
              <p className="text-sm text-gray-500">Give surplus food a purpose</p>
            </div>
          </div>

          <div className="flex items-center justify-center gap-4 sm:justify-start">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-50 text-xl text-emerald-700">
              <FaUsers />
            </div>
            <div>
              <h3 className="font-bold text-gray-900">Stronger Communities</h3>
              <p className="text-sm text-gray-500">People helping people</p>
            </div>
          </div>

          <div className="flex items-center justify-center gap-4 sm:justify-start">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-50 text-xl text-emerald-700">
              <FaHeart />
            </div>
            <div>
              <h3 className="font-bold text-gray-900">A Caring Future</h3>
              <p className="text-sm text-gray-500">Sharing hope through food</p>
            </div>
          </div>
        </div>
      </section>

      {/* About Section */}
      <section className="mx-auto max-w-[1600px] px-5 py-20 sm:px-8 lg:px-12 lg:py-28">
        <div className="grid items-center gap-14 lg:grid-cols-2">

          <div className="relative">
            <div className="overflow-hidden rounded-3xl bg-emerald-50 p-3 shadow-sm">
              <img
                src="https://images.unsplash.com/photo-1593113598332-cd288d649433?auto=format&fit=crop&w=1200&q=85"
                alt="Volunteers working together to distribute food"
                className="h-[320px] w-full rounded-2xl object-cover sm:h-[440px]"
              />
            </div>

            <div className="absolute -bottom-7 right-5 rounded-2xl border border-emerald-100 bg-white p-5 shadow-lg sm:right-10">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-100 text-xl text-emerald-700">
                  <FaSeedling />
                </div>

                <div>
                  <p className="font-bold text-gray-900">A sustainable mission</p>
                  <p className="text-xs text-gray-500">One community at a time</p>
                </div>
              </div>
            </div>
          </div>

          <div className="pt-5 lg:pl-8">
            <p className="mb-4 text-sm font-bold uppercase tracking-[0.2em] text-emerald-700">
              About ShareBite
            </p>

            <h2 className="text-4xl font-extrabold leading-tight tracking-tight text-gray-900 sm:text-5xl">
              Because good food should never go to waste.
            </h2>

            <p className="mt-7 text-base leading-8 text-gray-600">
              ShareBite is a community-driven food donation platform
              designed to bridge the gap between surplus food and
              people experiencing food insecurity.
            </p>

            <p className="mt-4 text-base leading-8 text-gray-600">
              We bring individual donors, organizations, and NGOs
              together in one place. By making food donations easier
              to share, discover, and coordinate, we help communities
              make better use of available resources.
            </p>

            <ul className="mt-7 space-y-4">
              {benefits.map((benefit, index) => (
                <li
                  key={index}
                  className="flex items-start gap-3 text-sm font-medium text-gray-700"
                >
                  <FaCheckCircle className="mt-0.5 shrink-0 text-emerald-600" />
                  {benefit}
                </li>
              ))}
            </ul>

            <Link
              to="/auth"
              className="mt-9 inline-flex items-center gap-3 rounded-xl bg-gray-900 px-7 py-4 font-bold text-white transition hover:bg-emerald-700"
            >
              Become a Part of ShareBite
              <FaArrowRight />
            </Link>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="bg-white py-20 sm:py-24">
        <div className="mx-auto max-w-[1600px] px-5 sm:px-8 lg:px-12">

          <div className="mx-auto mb-14 max-w-2xl text-center">
            <p className="mb-4 text-sm font-bold uppercase tracking-[0.2em] text-emerald-700">
              Simple. Meaningful. Impactful.
            </p>

            <h2 className="text-4xl font-extrabold tracking-tight text-gray-900 sm:text-5xl">
              How ShareBite Works
            </h2>

            <p className="mt-5 text-base leading-7 text-gray-500">
              Three simple steps bring surplus food closer to the
              people who need it.
            </p>
          </div>

          <div className="grid gap-7 md:grid-cols-3">
            {steps.map((step) => (
              <div
                key={step.number}
                className="group rounded-3xl border border-gray-100 bg-[#f8faf8] p-8 transition duration-300 hover:-translate-y-2 hover:border-emerald-200 hover:bg-white hover:shadow-xl"
              >
                <div className="mb-7 flex items-center justify-between">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-100 text-2xl text-emerald-700 transition group-hover:bg-emerald-600 group-hover:text-white">
                    {step.icon}
                  </div>

                  <span className="text-4xl font-extrabold text-emerald-100">
                    {step.number}
                  </span>
                </div>

                <h3 className="mb-3 text-xl font-bold text-gray-900">
                  {step.title}
                </h3>

                <p className="text-sm leading-7 text-gray-500">
                  {step.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SDG 2 Mission */}
      <section className="mx-auto max-w-[1600px] px-5 py-20 sm:px-8 lg:px-12">
        <div className="relative overflow-hidden rounded-[2rem] bg-[#153d2b] px-7 py-14 text-white sm:px-12 sm:py-16 lg:px-20">
          <div className="absolute -right-20 -top-24 h-80 w-80 rounded-full bg-emerald-400/10 blur-3xl" />
          <div className="absolute -bottom-32 -left-20 h-80 w-80 rounded-full bg-lime-300/10 blur-3xl" />

          <div className="relative grid items-center gap-10 lg:grid-cols-[1fr_auto]">
            <div className="max-w-3xl">
              <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm font-semibold text-emerald-100">
                <FaSeedling />
                United Nations Sustainable Development Goals
              </div>

              <h2 className="text-4xl font-extrabold leading-tight sm:text-5xl">
                Working Towards
                <span className="block text-emerald-300">
                  Zero Hunger.
                </span>
              </h2>

              <p className="mt-6 text-base leading-8 text-emerald-50/80">
                ShareBite supports Sustainable Development Goal 2:
                Zero Hunger. We believe that reducing food waste
                and improving access to food are important steps
                towards a healthier and more sustainable future.
              </p>

              <a
                href="https://sdgs.un.org/goals/goal2"
                target="_blank"
                rel="noopener noreferrer"
                className="mt-8 inline-flex items-center gap-3 rounded-xl bg-white px-7 py-4 font-bold text-emerald-900 transition hover:bg-emerald-100"
              >
                Explore SDG 2
                <FaArrowRight />
              </a>
            </div>

            <div className="mx-auto flex h-40 w-40 flex-col items-center justify-center rounded-3xl border border-white/20 bg-white/10 text-center shadow-2xl backdrop-blur-sm sm:h-48 sm:w-48">
              <FaUtensils className="mb-3 text-4xl text-emerald-300" />
              <span className="text-5xl font-extrabold">02</span>
              <span className="mt-2 text-xs font-bold uppercase tracking-widest text-emerald-100">
                Zero Hunger
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="px-5 pb-20 sm:px-8 lg:px-12">
        <div className="mx-auto max-w-5xl rounded-3xl border border-emerald-100 bg-white px-7 py-14 text-center shadow-sm sm:px-14 sm:py-16">

          <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center overflow-hidden rounded-2xl bg-emerald-50 p-1">
            <img
              src="/sharebite-logo.png"
              alt="ShareBite"
              className="h-full w-full object-contain"
            />
          </div>

          <p className="mb-4 text-sm font-bold uppercase tracking-[0.2em] text-emerald-700">
            Be the reason someone smiles
          </p>

          <h2 className="text-4xl font-extrabold tracking-tight text-gray-900 sm:text-5xl">
            Your food can make a difference.
          </h2>

          <p className="mx-auto mt-6 max-w-2xl text-base leading-8 text-gray-500">
            Whether you are an individual with extra food or an
            organization helping communities, there is a place
            for you in ShareBite.
          </p>

          <div className="mt-9 flex flex-col justify-center gap-4 sm:flex-row">
            <Link
              to="/auth"
              className="inline-flex items-center justify-center gap-3 rounded-xl bg-emerald-600 px-8 py-4 font-bold text-white shadow-lg shadow-emerald-100 transition hover:-translate-y-1 hover:bg-emerald-700"
            >
              Join ShareBite
              <FaArrowRight />
            </Link>

            <Link
              to="/view-donations"
              className="inline-flex items-center justify-center rounded-xl border border-gray-200 bg-white px-8 py-4 font-bold text-gray-800 transition hover:border-emerald-300 hover:text-emerald-700"
            >
              Explore Available Food
            </Link>
          </div>
        </div>
      </section>

    </div>
  );
};

export default HomePage;
