"use client";

import React, { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import {
  FaSearch,
  FaGlobeAsia,
  FaUniversity,
  FaUserGraduate,
  FaArrowRight,
  FaCheckCircle,
  FaStar,
  FaChevronLeft,
  FaChevronRight,
  FaPlane,
  FaFileAlt,
  FaPassport,
  FaHandshake,
  FaHeadset,
  FaUsers,
  FaBookOpen,
} from "react-icons/fa";
import { dataCache, CACHE_KEYS } from "@/lib/data-cache";
import { getVisiblePages } from "@/lib/pagination";

interface CollegeData {
  id: number;
  name: string;
  city: string;
  fees: string;
  seats?: number;
  recognition: string;
  ranking: string;
  type: string;
  image: string;
  duration?: string;
  medium?: string;
}

interface CountryData {
  id: number;
  name: string;
  flag: string;
  image: string;
  description?: string;
  universities?: number;
  courses?: string;
  colleges?: CollegeData[];
}

interface MbbsAbroadData {
  countries: CountryData[];
}

const MbbsAbroadPage: React.FC = () => {
  const [countries, setCountries] = useState<CountryData[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCountry, setSelectedCountry] = useState("");
  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  const collegesPerPage = 12;

  useEffect(() => {
    const loadData = () => {
      try {
        const data = dataCache.get(CACHE_KEYS.MBBS_ABROAD);
        setCountries(data.countries || []);
      } catch (error) {
        console.error("Data loading error:", error);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  const allColleges = useMemo(() => {
    return countries.flatMap((country) => country.colleges || []);
  }, [countries]);

  const filteredColleges = useMemo(() => {
    return allColleges.filter((college) => {
      const matchCountry =
        !selectedCountry ||
        countries.find(
          (country) =>
            country.name === selectedCountry &&
            country.colleges?.some((c) => c.id === college.id)
        );
      const matchSearch =
        college.name.toLowerCase().includes(search.toLowerCase()) ||
        college.city.toLowerCase().includes(search.toLowerCase());
      return matchCountry && matchSearch;
    });
  }, [allColleges, selectedCountry, search, countries]);

  const totalPages = Math.ceil(filteredColleges.length / collegesPerPage);
  const indexOfLastCollege = currentPage * collegesPerPage;
  const indexOfFirstCollege = indexOfLastCollege - collegesPerPage;
  const currentColleges = filteredColleges.slice(
    indexOfFirstCollege,
    indexOfLastCollege
  );

  const totalCountries = countries.length;
  const totalColleges = allColleges.length;

  if (loading) {
    return (
      <div className="min-h-screen bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16">
          <div className="animate-pulse">
            <div className="h-10 bg-gray-200 rounded-lg w-64 mb-8" />
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {[...Array(8)].map((_, i) => (
                <div key={i} className="bg-white rounded-xl overflow-hidden border border-gray-100">
                  <div className="h-44 bg-gray-200" />
                  <div className="p-4 space-y-3">
                    <div className="h-4 bg-gray-200 rounded w-3/4" />
                    <div className="h-3 bg-gray-200 rounded w-1/2" />
                    <div className="h-3 bg-gray-200 rounded w-1/3" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white overflow-x-hidden">
      {/* HERO SECTION */}
      <section className="py-12 sm:py-16 lg:py-20 relative bg-gradient-to-br from-[#0b0e24] via-[#141838] to-[#1e2259] text-white overflow-hidden">
        <div className="absolute inset-0 opacity-10 bg-[url('/grid.svg')]"></div>
        <div className="absolute bottom-0 left-0 w-72 h-72 bg-[#009edb]/10 blur-3xl rounded-full pointer-events-none"></div>
        <div className="absolute top-0 right-0 w-80 h-80 bg-[#f59e0b]/10 blur-3xl rounded-full pointer-events-none"></div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6">
          <div className="grid lg:grid-cols-2 gap-10 lg:gap-14 items-center">
            {/* LEFT */}
            <div className="min-w-0">
              <nav className="flex items-center gap-2 text-sm text-blue-200/70 mb-6">
                <Link href="/" className="hover:text-white transition-colors">HOME</Link>
                <span>/</span>
                <span className="text-white font-medium">MBBS Abroad</span>
              </nav>

              <div className="inline-flex items-center gap-2 bg-white/5 border border-white/10 px-4 py-2 rounded-lg mb-4">
                <FaGlobeAsia className="text-[#f59e0b] text-sm" />
                <span className="text-xs font-bold tracking-wider text-white">MBBS ABROAD</span>
              </div>

              <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-black mb-4 leading-tight break-words">
                Your gateway to{" "}
                <span className="text-[#009edb]">MBBS Abroad</span>
              </h1>
              <p className="text-base sm:text-lg text-blue-100/80 leading-relaxed max-w-xl">
                Explore top NMC &amp; WHO approved medical universities across the world with
                affordable fees and global recognition.
              </p>

              <div className="grid grid-cols-3 gap-2 sm:gap-3 mt-8 max-w-lg">
                <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-3 sm:p-4 text-center min-w-0">
                  <p className="text-xl sm:text-3xl font-black text-[#009edb] truncate">{totalCountries}+</p>
                  <p className="text-[10px] sm:text-xs text-blue-100/70 mt-1 font-medium">Countries</p>
                </div>
                <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-3 sm:p-4 text-center min-w-0">
                  <p className="text-xl sm:text-3xl font-black text-[#009edb] truncate">{totalColleges}+</p>
                  <p className="text-[10px] sm:text-xs text-blue-100/70 mt-1 font-medium">Universities</p>
                </div>
                <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-3 sm:p-4 text-center min-w-0">
                  <p className="text-xl sm:text-3xl font-black text-[#009edb]">Yes</p>
                  <p className="text-[10px] sm:text-xs text-blue-100/70 mt-1 font-medium">Visa</p>
                </div>
              </div>

              <div className="flex flex-wrap gap-3 sm:gap-4 mt-8">
                <Link
                  href="/contact"
                  className="inline-flex items-center gap-2 bg-[#f59e0b] hover:bg-[#d97706] text-white px-5 sm:px-6 py-3 rounded-lg font-bold text-sm transition-all"
                >
                  Enquire Now
                  <FaArrowRight className="text-xs" />
                </Link>
                <a
                  href="tel:+919354023968"
                  className="inline-flex items-center gap-2 border border-white/20 hover:bg-white/10 text-white px-5 sm:px-6 py-3 rounded-lg font-bold text-sm transition-all"
                >
                  <FaHeadset className="text-xs" />
                  Speak to an Expert
                </a>
              </div>
            </div>

            {/* RIGHT — Image collage */}
            <div className="relative mx-auto w-full max-w-md lg:max-w-none min-w-0 pb-4">
              <div className="grid grid-cols-2 gap-3 sm:gap-4">
                <div className="space-y-3 sm:space-y-4 min-w-0">
                  <div className="relative rounded-2xl overflow-hidden border border-white/10 shadow-2xl h-44 sm:h-56 lg:h-64">
                    <img
                      src="https://i.pinimg.com/1200x/29/2d/e2/292de231f2d4bb8572813423294bae60.jpg"
                      alt="Study MBBS in Russia"
                      className="w-full h-full object-cover"
                      loading="eager"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0b0e24]/80 via-transparent to-transparent" />
                    <div className="absolute bottom-3 left-3 right-3">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-[#f59e0b]">Popular</p>
                      <p className="text-sm font-bold text-white">MBBS in Russia</p>
                    </div>
                  </div>
                  <div className="relative rounded-2xl overflow-hidden border border-white/10 shadow-xl h-32 sm:h-40">
                    <img
                      src="https://studymbbsinrussia.co.in/wp-content/uploads/2023/06/Perm-State-Medical-University-Russia.jpg"
                      alt="Medical university abroad"
                      className="w-full h-full object-cover"
                      loading="lazy"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0b0e24]/70 to-transparent" />
                    <div className="absolute bottom-3 left-3">
                      <p className="text-xs font-bold text-white">WHO &amp; NMC Listed</p>
                    </div>
                  </div>
                </div>

                <div className="space-y-3 sm:space-y-4 pt-6 sm:pt-10 min-w-0">
                  <div className="relative rounded-2xl overflow-hidden border border-white/10 shadow-xl h-32 sm:h-40">
                    <img
                      src="https://i.pinimg.com/1200x/16/01/a1/1601a122fa2792080fd1e57c50abc8ab.jpg"
                      alt="Study MBBS in Kazakhstan"
                      className="w-full h-full object-cover"
                      loading="lazy"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0b0e24]/70 to-transparent" />
                    <div className="absolute bottom-3 left-3">
                      <p className="text-xs font-bold text-white">Kazakhstan</p>
                    </div>
                  </div>
                  <div className="relative rounded-2xl overflow-hidden border border-white/10 shadow-2xl h-44 sm:h-56 lg:h-64">
                    <img
                      src="https://i.pinimg.com/1200x/db/8a/4a/db8a4aa1c8deabf44d9c894cdd6e29f9.jpg"
                      alt="Study MBBS abroad campuses"
                      className="w-full h-full object-cover"
                      loading="lazy"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0b0e24]/80 via-transparent to-transparent" />
                    <div className="absolute bottom-3 left-3 right-3">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-[#009edb]">Global</p>
                      <p className="text-sm font-bold text-white">Top Universities</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="absolute bottom-0 left-3 z-10 bg-white text-[#0b0e24] rounded-xl px-4 py-2.5 shadow-xl flex items-center gap-2.5 border border-white/20 max-w-[220px]">
                <div className="w-8 h-8 rounded-lg bg-[#f59e0b]/15 flex items-center justify-center shrink-0">
                  <FaGlobeAsia className="text-[#f59e0b] text-sm" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-black leading-none truncate">{totalCountries}+ Countries</p>
                  <p className="text-[10px] text-gray-500 font-medium mt-0.5">Study destinations</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FEATURE BAR */}
      <section className="bg-white border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { icon: FaCheckCircle, text: "NMC-aligned guidance" },
              { icon: FaBookOpen, text: "College shortlisting" },
              { icon: FaUsers, text: "5000+ students counselled" },
              { icon: FaHandshake, text: "End-to-end admission support" },
            ].map((item, i) => (
              <div key={i} className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-[#1e2259]/10 flex items-center justify-center shrink-0">
                  <item.icon className="text-[#1e2259] text-sm" />
                </div>
                <span className="text-sm font-semibold text-gray-800">{item.text}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* STEP CARDS */}
      <section className="py-12 sm:py-16 lg:py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                step: "01",
                icon: FaCheckCircle,
                title: "NEET qualified",
                desc: "Ensure you meet NEET eligibility and secure a qualifying score.",
              },
              {
                step: "02",
                icon: FaPassport,
                title: "Student visa",
                desc: "We guide you through the complete visa application process.",
              },
              {
                step: "03",
                icon: FaPlane,
                title: "Fly & enrol",
                desc: "Board your flight and complete university enrolment abroad.",
              },
            ].map((item, i) => (
              <div
                key={i}
                className="bg-white rounded-xl p-6 sm:p-8 shadow-sm border border-gray-100 relative"
              >
                <span className="absolute top-6 right-6 text-5xl font-black text-gray-100">
                  {item.step}
                </span>
                <div className="w-12 h-12 rounded-xl bg-[#1e2259] flex items-center justify-center mb-4">
                  <item.icon className="text-white text-lg" />
                </div>
                <h3 className="text-lg font-bold text-gray-900 mb-2">{item.title}</h3>
                <p className="text-sm text-gray-500 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* MAIN CONTENT */}
      <section className="py-12 sm:py-16 lg:py-20 max-w-7xl mx-auto px-4 sm:px-6">
        {/* University Directory */}
        <div className="mb-8">
          <div className="inline-flex items-center gap-2 bg-[#1e2259] px-3 py-1.5 rounded-md mb-3">
            <span className="text-xs font-bold tracking-wider text-white">UNIVERSITY DIRECTORY</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-gray-900">
            Your gateway to MBBS Abroad
          </h2>
        </div>

        {/* Country Filter Tabs */}
        <div className="flex flex-wrap gap-2 mb-8">
          <button
            onClick={() => {
              setSelectedCountry("");
              setCurrentPage(1);
            }}
            className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
              selectedCountry === ""
                ? "bg-[#1e2259] text-white"
                : "bg-gray-100 text-gray-600 hover:bg-gray-200"
            }`}
          >
            All Countries
          </button>
          {countries.map((country) => (
            <button
              key={country.id}
              onClick={() => {
                setSelectedCountry(country.name);
                setCurrentPage(1);
              }}
              className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
                selectedCountry === country.name
                  ? "bg-[#1e2259] text-white"
                  : "bg-gray-100 text-gray-600 hover:bg-gray-200"
              }`}
            >
              {country.name}
            </button>
          ))}
        </div>

        {/* Colleges Grid */}
        {filteredColleges.length === 0 ? (
          <div className="text-center py-20 bg-gray-50 rounded-2xl">
            <FaUniversity className="text-5xl text-gray-300 mx-auto mb-4" />
            <p className="text-lg text-gray-400">No universities found matching your criteria.</p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {currentColleges.map((college) => (
                <div
                  key={college.id}
                  className="bg-white rounded-xl overflow-hidden border border-gray-100 hover:shadow-lg transition-all duration-300 group"
                >
                  {/* Image */}
                  <div className="relative h-44 overflow-hidden">
                    <img
                      src={college.image}
                      alt={college.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute top-3 left-3">
                      <span className="bg-[#1e2259] text-white text-xs font-bold px-2.5 py-1 rounded-md">
                        MBBS ABROAD
                      </span>
                    </div>
                  </div>

                  {/* Content */}
                  <div className="p-4">
                    <h3 className="text-sm font-bold text-gray-900 mb-1 line-clamp-2 leading-snug">
                      {college.name}
                    </h3>
                    <p className="text-xs text-gray-500 mb-3">{college.city}</p>
                    <Link
                      href={`/colleges/${college.name
                        .toLowerCase()
                        .replace(/[^a-z0-9\s]/g, "")
                        .replace(/\s+/g, "-")}`}
                      className="inline-flex items-center gap-1.5 text-[#1e2259] text-xs font-bold hover:text-[#009edb] transition-colors"
                    >
                      VIEW FULL DETAILS
                      <FaArrowRight className="text-[10px]" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="mt-10 flex flex-wrap items-center justify-center gap-2">
                <button
                  onClick={() => {
                    setCurrentPage(currentPage - 1);
                    window.scrollTo({ top: 400, behavior: "smooth" });
                  }}
                  disabled={currentPage === 1}
                  className="w-10 h-10 rounded-lg border border-gray-200 flex items-center justify-center text-gray-500 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                >
                  <FaChevronLeft className="text-xs" />
                </button>
                {getVisiblePages(currentPage, totalPages).map((item, idx) =>
                  item === "ellipsis" ? (
                    <span
                      key={`e-${idx}`}
                      className="w-10 h-10 flex items-center justify-center text-gray-400 text-sm font-bold"
                    >
                      …
                    </span>
                  ) : (
                    <button
                      key={item}
                      onClick={() => {
                        setCurrentPage(item);
                        window.scrollTo({ top: 400, behavior: "smooth" });
                      }}
                      className={`w-10 h-10 rounded-lg flex items-center justify-center text-sm font-semibold transition-all ${
                        currentPage === item
                          ? "bg-[#1e2259] text-white"
                          : "border border-gray-200 text-gray-600 hover:bg-gray-50"
                      }`}
                    >
                      {item}
                    </button>
                  )
                )}
                <button
                  onClick={() => {
                    setCurrentPage(currentPage + 1);
                    window.scrollTo({ top: 400, behavior: "smooth" });
                  }}
                  disabled={currentPage === totalPages}
                  className="w-10 h-10 rounded-lg border border-gray-200 flex items-center justify-center text-gray-500 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                >
                  <FaChevronRight className="text-xs" />
                </button>
              </div>
            )}

            <p className="text-center text-sm text-gray-400 mt-4">
              Page {currentPage} of {totalPages} ({filteredColleges.length} universities)
            </p>
          </>
        )}
      </section>

      {/* WHY CHOOSE US */}
      <section className="py-12 sm:py-16 lg:py-20 bg-gray-50 border-t border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <h2 className="text-2xl sm:text-3xl font-black text-center text-gray-900 mb-10">
            Why Choose Study Abroad?
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              { icon: FaGlobeAsia, text: "Global Recognition" },
              { icon: FaUniversity, text: "Affordable Fees" },
              { icon: FaBookOpen, text: "English Medium" },
              { icon: FaCheckCircle, text: "No Donation" },
            ].map((item, i) => (
              <div
                key={i}
                className="bg-white rounded-xl p-5 flex items-center gap-4 border border-gray-100"
              >
                <div className="w-10 h-10 rounded-lg bg-[#1e2259]/10 flex items-center justify-center shrink-0">
                  <item.icon className="text-[#1e2259] text-sm" />
                </div>
                <span className="font-bold text-gray-800 text-sm">{item.text}</span>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

export default MbbsAbroadPage;
