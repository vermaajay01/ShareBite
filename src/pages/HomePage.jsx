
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
} from 'react-icons/fa';

const HomePage = () => {
  const steps = [
    {
      icon: <FaUtensils />,
      title: 'Donate Food',
      description: 'List surplus food with quantity and pickup details.',
    },
    {
      icon: <FaUsers />,
      title: 'Connect with NGOs',
      description: 'NGOs discover and claim available food donations.',
    },
    {
      icon: <FaHandHoldingHeart />,
      title: 'Make an Impact',
      description: 'Help food reach people who need it.',
    },
  ];

  const benefits = [
    'Reduce avoidable food waste',
    'Support communities facing food insecurity',
    'Connect donors with registered NGOs',
  ];

  const missions = [
    { icon: <FaLeaf />, title: 'Less Waste', description: 'Give food a purpose.' },
    { icon: <FaUsers />, title: 'Community', description: 'People helping people.' },
    { icon: <FaHeart />, title: 'More Care', description: 'Share hope through food.' },
  ];

  return (
    <main className="overflow-hidden bg-[#f7f9f7]">

      {/* Hero */}
      <section className="mx-auto max-w-7xl px-4 py-7 sm:px-8 sm:py-16 lg:px-10 lg:py-24">
        <div className="grid items-center gap-7 lg:grid-cols-2 lg:gap-12">

          <div>
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-emerald-100 bg-white px-3 py-1.5 text-[11px] font-semibold text-emerald-700 sm:mb-6 sm:px-4 sm:py-2 sm:text-sm">
              <FaLeaf />
              Food sharing. Community caring.
            </div>

            <h1 className="text-3xl font-extrabold leading-tight tracking-tight text-gray-900 sm:text-5xl lg:text-6xl">
              Good Food.
              <span className="block text-emerald-600">
                Greater Good.
              </span>
            </h1>

            <p className="mt-3 max-w-xl text-sm leading-6 text-gray-600 sm:mt-6 sm:text-lg sm:leading-8">
              ShareBite connects people with surplus food to communities
              that need it. Turn extra food into an opportunity to make
              a difference.
            </p>

            <div className="mt-5 grid grid-cols-2 gap-2.5 sm:mt-8 sm:flex sm:flex-row sm:gap-3">
              <Link
                to="/donate"
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-3 py-2.5 text-center text-xs font-semibold text-white transition hover:bg-emerald-700 sm:px-7 sm:py-3 sm:text-base"
              >
                Donate Food
                <FaArrowRight />
              </Link>

              <Link
                to="/view-donations"
                className="inline-flex min-h-11 items-center justify-center rounded-xl border border-gray-200 bg-white px-3 py-2.5 text-center text-xs font-semibold text-gray-800 transition hover:border-emerald-300 hover:text-emerald-700 sm:px-7 sm:py-3 sm:text-base"
              >
                Explore Food
              </Link>
            </div>

            <div className="mt-5 flex flex-wrap gap-x-4 gap-y-2 text-[11px] text-gray-500 sm:mt-8 sm:gap-x-6 sm:text-sm">
              <span className="flex items-center gap-1.5">
                <FaCheckCircle className="text-emerald-600" />
                Community driven
              </span>
              <span className="flex items-center gap-1.5">
                <FaCheckCircle className="text-emerald-600" />
                Fighting food waste
              </span>
            </div>
          </div>

          {/* Hero Image */}
          <div className="relative mx-auto w-full max-w-xl">
            <div className="overflow-hidden rounded-2xl border border-emerald-100 bg-white p-2 shadow-sm sm:rounded-3xl sm:p-3 sm:shadow-lg">
              <img
                src="https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=1200&q=85"
                alt="Fresh food prepared for sharing"
                className="h-44 w-full rounded-xl object-cover sm:h-96 sm:rounded-2xl"
              />
            </div>

            <div className="relative mx-3 -mt-5 rounded-xl border border-gray-100 bg-white p-3 shadow-md sm:mx-8 sm:-mt-8 sm:rounded-2xl sm:p-4">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-base text-emerald-700 sm:h-12 sm:w-12 sm:rounded-xl sm:text-xl">
                  <FaHeart />
                </div>
                <div>
                  <h3 className="text-xs font-bold text-gray-900 sm:text-base">
                    Small acts. Big impact.
                  </h3>
                  <p className="text-[10px] text-gray-500 sm:text-sm">
                    Every donation can make a difference.
                  </p>
                </div>
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* Mission Cards */}
      <section className="border-y border-gray-100 bg-white">
        <div className="mx-auto grid max-w-7xl grid-cols-3 gap-2 px-4 py-4 sm:gap-6 sm:px-8 sm:py-9 lg:px-10">
          {missions.map((mission) => (
            <div
              key={mission.title}
              className="flex flex-col items-center gap-2 rounded-xl bg-[#f7faf7] p-3 text-center sm:flex-row sm:gap-4 sm:rounded-none sm:bg-transparent sm:p-0 sm:text-left"
            >
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-base text-emerald-700 sm:h-11 sm:w-11 sm:rounded-xl sm:text-lg">
                {mission.icon}
              </div>
              <div>
                <h3 className="text-[11px] font-bold text-gray-900 sm:text-base">
                  {mission.title}
                </h3>
                <p className="mt-0.5 hidden text-xs text-gray-500 sm:block">
                  {mission.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* About */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-8 sm:py-20 lg:px-10">
        <div className="grid items-center gap-5 sm:gap-10 lg:grid-cols-2">

          <div>
            <p className="mb-2 text-[10px] font-bold uppercase tracking-widest text-emerald-700 sm:mb-3 sm:text-xs">
              About ShareBite
            </p>

            <h2 className="text-2xl font-extrabold leading-tight text-gray-900 sm:text-4xl">
              Good food should never go to waste.
            </h2>

            <p className="mt-3 text-sm leading-6 text-gray-600 sm:mt-5 sm:text-base sm:leading-8">
              ShareBite brings individual donors and registered NGOs
              together through a simple food donation platform. It makes
              surplus food easier to share, discover and collect.
            </p>

            <ul className="mt-4 space-y-2.5 sm:mt-6 sm:space-y-3">
              {benefits.map((benefit) => (
                <li
                  key={benefit}
                  className="flex items-start gap-2.5 text-xs font-medium text-gray-700 sm:text-sm"
                >
                  <FaCheckCircle className="mt-0.5 shrink-0 text-emerald-600" />
                  {benefit}
                </li>
              ))}
            </ul>

            <Link
              to="/auth"
              className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-emerald-700 transition hover:text-emerald-900 sm:mt-8 sm:text-base"
            >
              Join our community
              <FaArrowRight />
            </Link>
          </div>

          <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white p-1.5 shadow-sm sm:rounded-3xl sm:p-2">
            <img
              src="https://images.unsplash.com/photo-1593113598332-cd288d649433?auto=format&fit=crop&w=1200&q=85"
              alt="Volunteers working together to distribute food"
              className="h-44 w-full rounded-xl object-cover sm:h-80 sm:rounded-2xl"
            />
          </div>

        </div>
      </section>

      {/* How It Works */}
      <section className="bg-white py-10 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-8 lg:px-10">

          <div className="mb-7 text-center sm:mb-12">
            <p className="mb-2 text-[10px] font-bold uppercase tracking-widest text-emerald-700 sm:mb-3 sm:text-xs">
              Simple process
            </p>
            <h2 className="text-2xl font-extrabold text-gray-900 sm:text-4xl">
              How ShareBite Works
            </h2>
            <p className="mx-auto mt-2 max-w-xl text-xs leading-6 text-gray-500 sm:mt-4 sm:text-base sm:leading-7">
              Three simple steps can turn surplus food into meaningful impact.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-5">
            {steps.map((step, index) => (
              <article
                key={step.title}
                className="flex items-center gap-3 rounded-xl border border-gray-100 bg-[#f8faf8] p-3 sm:block sm:rounded-2xl sm:p-6"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-emerald-100 text-base text-emerald-700 sm:mb-5 sm:h-12 sm:w-12 sm:rounded-xl sm:text-xl">
                  {step.icon}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2 sm:mb-2">
                    <h3 className="text-sm font-bold text-gray-900 sm:text-lg">
                      {step.title}
                    </h3>
                    <span className="text-sm font-bold text-emerald-300 sm:hidden">
                      0{index + 1}
                    </span>
                  </div>
                  <p className="text-[11px] leading-5 text-gray-500 sm:text-sm sm:leading-7">
                    {step.description}
                  </p>
                </div>

                <span className="hidden text-3xl font-bold text-emerald-100 sm:block">
                  0{index + 1}
                </span>
              </article>
            ))}
          </div>

        </div>
      </section>

      {/* Zero Hunger */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-8 sm:py-16 lg:px-10">
        <div className="flex items-center gap-4 rounded-2xl bg-[#153d2b] p-5 text-white sm:gap-8 sm:rounded-3xl sm:p-10">

          <div className="min-w-0 flex-1">
            <div className="mb-2 flex items-center gap-2 text-[10px] font-semibold text-emerald-200 sm:mb-4 sm:text-sm">
              <FaSeedling />
              Sustainable Development Goal 2
            </div>

            <h2 className="text-xl font-extrabold leading-tight sm:text-4xl">
              Working Towards Zero Hunger.
            </h2>

            <p className="mt-2 text-[11px] leading-5 text-emerald-50/80 sm:mt-4 sm:text-base sm:leading-7">
              We support food sharing, waste reduction and better
              access to available food resources.
            </p>

            <a
              href="https://sdgs.un.org/goals/goal2"
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-flex items-center gap-2 text-xs font-semibold text-emerald-200 hover:text-white sm:mt-6 sm:text-sm"
            >
              Explore SDG 2
              <FaArrowRight />
            </a>
          </div>

          <div className="flex h-16 w-16 shrink-0 flex-col items-center justify-center rounded-xl border border-white/20 bg-white/10 sm:h-36 sm:w-36 sm:rounded-2xl">
            <FaUtensils className="mb-1 text-lg text-emerald-300 sm:mb-2 sm:text-3xl" />
            <span className="text-2xl font-extrabold sm:text-4xl">02</span>
            <span className="text-[8px] font-semibold text-emerald-100 sm:text-xs">
              Zero Hunger
            </span>
          </div>

        </div>
      </section>

      {/* Final CTA */}
      <section className="px-4 pb-10 sm:px-8 sm:pb-20">
        <div className="mx-auto max-w-4xl rounded-2xl border border-emerald-100 bg-white px-5 py-8 text-center shadow-sm sm:rounded-3xl sm:px-12 sm:py-12">

          <h2 className="text-2xl font-extrabold text-gray-900 sm:text-4xl">
            Be part of the change.
          </h2>

          <p className="mx-auto mt-2 max-w-xl text-xs leading-6 text-gray-500 sm:mt-4 sm:text-base sm:leading-7">
            Whether you have extra food or want to help your community,
            you can make a difference with ShareBite.
          </p>

          <div className="mt-5 grid grid-cols-1 gap-2.5 sm:mt-7 sm:flex sm:justify-center sm:gap-3">
            <Link
              to="/auth"
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700 sm:text-base"
            >
              Join ShareBite
              <FaArrowRight />
            </Link>

            <Link
              to="/view-donations"
              className="inline-flex min-h-11 items-center justify-center rounded-xl border border-gray-200 px-6 py-3 text-sm font-semibold text-gray-800 transition hover:border-emerald-300 hover:text-emerald-700 sm:text-base"
            >
              Explore Food
            </Link>
          </div>

        </div>
      </section>

    </main>
  );
};

export default HomePage;
