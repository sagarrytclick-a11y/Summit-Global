"use client";

import React, { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import {
  FaSearch,
  FaGraduationCap,
  FaUniversity,
  FaUserGraduate,
  FaArrowRight,
  FaCheckCircle,
  FaChevronLeft,
  FaChevronRight,
  FaMapMarkerAlt,
  FaBookOpen,
  FaUsers,
  FaHandshake,
  FaHeadset,
  FaClipboardCheck,
} from "react-icons/fa";
import { dataCache, CACHE_KEYS } from "@/lib/data-cache";
import { getVisiblePages } from "@/lib/pagination";

interface CollegeData {
  id: number;
  name: string;
  city: string;
  fees: string;
  seats: number;
  recognition: string;
  ranking: string;
  type: string;
  image: string;
}

interface StateData {
  id: number;
  name: string;
  image: string;
  description: string;
  colleges: CollegeData[];
}

interface MbbsData {
  states: StateData[];
}

const MbbsIndiaPage: React.FC = () => {
  const [states, setStates] = useState<StateData[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedState, setSelectedState] = useState("");
  const [selectedType, setSelectedType] = useState<"all" | "Government" | "Private">("all");
  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  const collegesPerPage = 12;

  useEffect(() => {
    const loadData = () => {
      try {
        const data = dataCache.get(CACHE_KEYS.MBBS_INDIA);
        setStates(data.states || []);
      } catch (err) {
        console.error("Data loading error:", err);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  const allColleges = useMemo(() => {
    return states.flatMap((state) => state.colleges);
  }, [states]);

  const filteredColleges = useMemo(() => {
    return allColleges.filter((college) => {
      const matchesState =
        selectedState === "" ||
        states.find(
          (s) =>
            s.name === selectedState &&
            s.colleges.some((c) => c.id === college.id)
        );
      const matchesType = selectedType === "all" || college.type === selectedType;
      const matchesSearch =
        college.name.toLowerCase().includes(search.toLowerCase()) ||
        college.city.toLowerCase().includes(search.toLowerCase());
      return matchesState && matchesType && matchesSearch;
    });
  }, [allColleges, selectedState, selectedType, search, states]);

  const totalPages = Math.ceil(filteredColleges.length / collegesPerPage);
  const indexOfLastCollege = currentPage * collegesPerPage;
  const indexOfFirstCollege = indexOfLastCollege - collegesPerPage;
  const currentColleges = filteredColleges.slice(
    indexOfFirstCollege,
    indexOfLastCollege
  );

  const totalSeats = allColleges.reduce(
    (acc, college) => acc + (college.seats || 0),
    0
  );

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
                    <div className="flex justify-between">
                      <div className="h-3 bg-gray-200 rounded w-1/4" />
                      <div className="h-3 bg-gray-200 rounded w-1/4" />
                    </div>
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
                <span className="text-white font-medium">MBBS India</span>
              </nav>

              <div className="inline-flex items-center gap-2 bg-white/5 border border-white/10 px-4 py-2 rounded-lg mb-4">
                <FaGraduationCap className="text-[#f59e0b] text-sm" />
                <span className="text-xs font-bold tracking-wider text-white">MBBS INDIA</span>
              </div>

              <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-black mb-4 leading-tight break-words">
                Explore Top{" "}
                <span className="text-[#009edb]">MBBS Colleges</span>{" "}
                in India
              </h1>
              <p className="text-base sm:text-lg text-blue-100/80 leading-relaxed max-w-xl">
                Discover top government &amp; private medical colleges with complete details about
                fees, seats, rankings and admissions.
              </p>

              <div className="grid grid-cols-3 gap-2 sm:gap-3 mt-8 max-w-lg">
                <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-3 sm:p-4 text-center min-w-0">
                  <p className="text-xl sm:text-3xl font-black text-[#009edb] truncate">{allColleges.length}+</p>
                  <p className="text-[10px] sm:text-xs text-blue-100/70 mt-1 font-medium">Colleges</p>
                </div>
                <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-3 sm:p-4 text-center min-w-0">
                  <p className="text-xl sm:text-3xl font-black text-[#009edb] truncate">{totalSeats.toLocaleString()}+</p>
                  <p className="text-[10px] sm:text-xs text-blue-100/70 mt-1 font-medium">Seats</p>
                </div>
                <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-3 sm:p-4 text-center min-w-0">
                  <p className="text-xl sm:text-3xl font-black text-[#009edb] truncate">{allColleges.filter(c => c.type === 'Government').length}+</p>
                  <p className="text-[10px] sm:text-xs text-blue-100/70 mt-1 font-medium">Govt.</p>
                </div>
              </div>

              <div className="flex flex-wrap gap-3 sm:gap-4 mt-8">
                <Link
                  href="/contact"
                  className="inline-flex items-center gap-2 bg-[#f59e0b] hover:bg-[#d97706] text-white px-5 sm:px-6 py-3 rounded-lg font-bold text-sm transition-all"
                >
                  Get Free Counselling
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
                      src="https://future-mbbs.com/wp-content/uploads/2025/04/shutterstock_2138771655-scaled.jpg"
                      alt="AIIMS Delhi campus"
                      className="w-full h-full object-cover"
                      loading="eager"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0b0e24]/80 via-transparent to-transparent" />
                    <div className="absolute bottom-3 left-3 right-3">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-[#f59e0b]">#1 Ranked</p>
                      <p className="text-sm font-bold text-white">AIIMS Delhi</p>
                    </div>
                  </div>
                  <div className="relative rounded-2xl overflow-hidden border border-white/10 shadow-xl h-32 sm:h-40">
                    <img
                      src="/medical.png"
                      alt="Medical education guidance"
                      className="w-full h-full object-cover object-top"
                      loading="lazy"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0b0e24]/70 to-transparent" />
                    <div className="absolute bottom-3 left-3">
                      <p className="text-xs font-bold text-white">Expert Counselling</p>
                    </div>
                  </div>
                </div>

                <div className="space-y-3 sm:space-y-4 pt-6 sm:pt-10 min-w-0">
                  <div className="relative rounded-2xl overflow-hidden border border-white/10 shadow-xl h-32 sm:h-40">
                    <img
                      src="https://mbbscouncilcdn.s3.ap-south-1.amazonaws.com/wp-content/uploads/2017/04/maulana-azad-medical-college-mamc-delhi.jpg"
                      alt="Maulana Azad Medical College"
                      className="w-full h-full object-cover"
                      loading="lazy"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0b0e24]/70 to-transparent" />
                    <div className="absolute bottom-3 left-3">
                      <p className="text-xs font-bold text-white">MAMC Delhi</p>
                    </div>
                  </div>
                  <div className="relative rounded-2xl overflow-hidden border border-white/10 shadow-2xl h-44 sm:h-56 lg:h-64">
                    <img
                      src="https://i.pinimg.com/736x/f7/86/b8/f786b86022ccf644d854b400f4dc62bc.jpg"
                      alt="Top medical colleges in India"
                      className="w-full h-full object-cover"
                      loading="lazy"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0b0e24]/80 via-transparent to-transparent" />
                    <div className="absolute bottom-3 left-3 right-3">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-[#009edb]">Pan India</p>
                      <p className="text-sm font-bold text-white">Govt &amp; Private Colleges</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="absolute bottom-0 left-3 z-10 bg-white text-[#0b0e24] rounded-xl px-4 py-2.5 shadow-xl flex items-center gap-2.5 border border-white/20 max-w-[220px]">
                <div className="w-8 h-8 rounded-lg bg-[#f59e0b]/15 flex items-center justify-center shrink-0">
                  <FaUniversity className="text-[#f59e0b] text-sm" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-black leading-none truncate">{allColleges.length}+ Colleges</p>
                  <p className="text-[10px] text-gray-500 font-medium mt-0.5">Across India</p>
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
              { icon: FaClipboardCheck, text: "NEET-based admissions" },
              { icon: FaBookOpen, text: "College shortlisting" },
              { icon: FaUsers, text: "5000+ students counselled" },
              { icon: FaHandshake, text: "End-to-end support" },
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
                icon: FaClipboardCheck,
                title: "Counselling & docs",
                desc: "Complete counselling registration and document verification.",
              },
              {
                step: "03",
                icon: FaGraduationCap,
                title: "Secure admission",
                desc: "Get seat allotment and complete admission at your college.",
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
        {/* College Directory */}
        <div className="mb-8">
          <div className="inline-flex items-center gap-2 bg-[#1e2259] px-3 py-1.5 rounded-md mb-3">
            <span className="text-xs font-bold tracking-wider text-white">COLLEGE DIRECTORY</span>
          </div>
          <h2 className="text-xl sm:text-3xl font-black text-gray-900">
            Top MBBS Colleges in India
          </h2>
        </div>

        {/* Type Filter */}
        <div className="flex flex-wrap gap-2 mb-4">
          {(["all", "Government", "Private"] as const).map((type) => (
            <button
              key={type}
              onClick={() => {
                setSelectedType(type);
                setCurrentPage(1);
              }}
              className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
                selectedType === type
                  ? "bg-[#1e2259] text-white"
                  : "bg-gray-100 text-gray-600 hover:bg-gray-200"
              }`}
            >
              {type === "all" ? "All Colleges" : `${type} Colleges`}
            </button>
          ))}
        </div>

        {/* State Filter */}
        <div className="overflow-x-auto max-w-full mb-8">
          <div className="flex gap-2 w-max sm:w-full sm:flex-wrap pb-2">
            <button
              onClick={() => {
                setSelectedState("");
                setCurrentPage(1);
              }}
              className={`shrink-0 px-3 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition-all ${
                selectedState === ""
                  ? "bg-[#1e2259] text-white"
                  : "bg-gray-100 text-gray-600 hover:bg-gray-200"
              }`}
            >
              All States
            </button>
            {states.map((state) => (
              <button
                key={state.id}
                onClick={() => {
                  setSelectedState(state.name);
                  setCurrentPage(1);
                }}
                className={`shrink-0 px-3 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition-all ${
                  selectedState === state.name
                    ? "bg-[#1e2259] text-white"
                    : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                }`}
              >
                {state.name}
              </button>
            ))}
          </div>
        </div>

        {/* Colleges Grid */}
        {filteredColleges.length === 0 ? (
          <div className="text-center py-20 bg-gray-50 rounded-2xl">
            <FaUniversity className="text-5xl text-gray-300 mx-auto mb-4" />
            <p className="text-lg text-gray-400">No colleges found matching your criteria.</p>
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
                        MBBS INDIA
                      </span>
                    </div>
                    {college.type && (
                      <div className="absolute top-3 right-3">
                        <span
                          className={`text-white text-xs font-bold px-2 py-1 rounded-md ${
                            college.type === "Government" ? "bg-green-600" : "bg-purple-600"
                          }`}
                        >
                          {college.type}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Content */}
                  <div className="p-4">
                    <h3 className="text-sm font-bold text-gray-900 mb-1 line-clamp-2 leading-snug">
                      {college.name}
                    </h3>
                    <div className="flex items-center gap-1 text-xs text-gray-500 mb-3">
                      <FaMapMarkerAlt className="text-[10px]" />
                      {college.city}
                    </div>
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-xs text-gray-500">Seats: <strong className="text-gray-900">{college.seats}</strong></span>
                      <span className="text-xs text-gray-500">{college.ranking}</span>
                    </div>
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
              Page {currentPage} of {totalPages} ({filteredColleges.length} colleges)
            </p>
          </>
        )}
      </section>

      {/* CTA */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-16">
        <div className="bg-gradient-to-br from-[#0b0e24] via-[#141838] to-[#1e2259] rounded-2xl p-8 sm:p-12 text-center text-white">
          <h2 className="text-2xl sm:text-3xl font-black mb-4">
            Need MBBS Admission Guidance?
          </h2>
          <p className="text-blue-100/70 text-sm sm:text-base max-w-2xl mx-auto mb-8">
            Get expert counseling for NEET, admission process, documentation and direct guidance
            from our MBBS experts.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/contact"
              className="inline-flex items-center justify-center gap-2 bg-[#f59e0b] hover:bg-[#d97706] text-white px-8 py-3 rounded-lg font-bold text-sm transition-all"
            >
              Get Free Counseling
              <FaArrowRight className="text-xs" />
            </Link>
            <a
              href="tel:+919354023968"
              className="inline-flex items-center justify-center gap-2 border border-white/20 hover:bg-white/10 text-white px-8 py-3 rounded-lg font-bold text-sm transition-all"
            >
              <FaHeadset className="text-xs" />
              Call Now
            </a>
          </div>
        </div>
      </section>
    </div>
  );
};

export default MbbsIndiaPage;
