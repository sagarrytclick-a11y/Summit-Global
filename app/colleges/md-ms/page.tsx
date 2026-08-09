"use client";

import React, {
  useState,
  useEffect,
  useMemo,
  useDeferredValue,
  startTransition,
} from "react";
import Link from "next/link";
import {
  FaSearch,
  FaUserMd,
  FaUniversity,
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
  FaStethoscope,
} from "react-icons/fa";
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
  image?: string;
  admissionProcess?: string;
}

interface StateData {
  id: number;
  name: string;
  slug: string;
  image?: string;
  description: string;
  colleges: CollegeData[];
}

interface MdMsData {
  states: StateData[];
}

interface FlatCollege extends CollegeData {
  stateName: string;
  slug: string;
}

const getCollegeSlug = (name: string) =>
  name
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");

const formatSeats = (num: number) => {
  if (num >= 1000) return `${(num / 1000).toFixed(1)}K+`;
  return String(num);
};

const COLLEGES_PER_PAGE = 12;

const FEATURES = [
  { icon: FaClipboardCheck, text: "NEET PG Guidance" },
  { icon: FaBookOpen, text: "College Shortlisting" },
  { icon: FaUsers, text: "5000+ Students Counselled" },
  { icon: FaHandshake, text: "End-to-End Support" },
] as const;

const STEPS = [
  {
    step: "01",
    icon: FaCheckCircle,
    title: "NEET PG Qualified",
    desc: "Ensure you meet NEET PG eligibility and secure a qualifying score.",
  },
  {
    step: "02",
    icon: FaClipboardCheck,
    title: "Counselling & Docs",
    desc: "Complete NEET PG counselling registration and document verification.",
  },
  {
    step: "03",
    icon: FaStethoscope,
    title: "Secure PG Seat",
    desc: "Get seat allotment and complete admission at your PG college.",
  },
] as const;

const MdMsPage: React.FC = () => {
  const [states, setStates] = useState<StateData[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedState, setSelectedState] = useState("");
  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const deferredSearch = useDeferredValue(search);

  useEffect(() => {
    let cancelled = false;

    const loadData = async () => {
      try {
        const res = await fetch("/md-ms.json");
        if (!res.ok) throw new Error("Failed to load");
        const data: MdMsData = await res.json();
        if (!cancelled) setStates(data.states || []);
      } catch (err) {
        console.error("Data loading error:", err);
        if (!cancelled) setStates([]);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    loadData();
    return () => {
      cancelled = true;
    };
  }, []);

  const allColleges = useMemo<FlatCollege[]>(() => {
    return states.flatMap((state) =>
      state.colleges.map((college) => ({
        ...college,
        stateName: state.name,
        slug: getCollegeSlug(college.name),
      }))
    );
  }, [states]);

  const filteredColleges = useMemo(() => {
    const q = deferredSearch.trim().toLowerCase();

    return allColleges.filter((college) => {
      const matchesState =
        selectedState === "" || college.stateName === selectedState;
      if (!matchesState) return false;
      if (!q) return true;
      return (
        college.name.toLowerCase().includes(q) ||
        college.city.toLowerCase().includes(q)
      );
    });
  }, [allColleges, selectedState, deferredSearch]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredColleges.length / COLLEGES_PER_PAGE)
  );
  const safePage = Math.min(currentPage, totalPages);
  const currentColleges = filteredColleges.slice(
    (safePage - 1) * COLLEGES_PER_PAGE,
    safePage * COLLEGES_PER_PAGE
  );

  const totalSeats = useMemo(
    () => allColleges.reduce((acc, college) => acc + (college.seats || 0), 0),
    [allColleges]
  );

  const onSearchChange = (value: string) => {
    setSearch(value);
    startTransition(() => setCurrentPage(1));
  };

  const onStateChange = (value: string) => {
    startTransition(() => {
      setSelectedState(value);
      setCurrentPage(1);
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16">
          <div className="animate-pulse">
            <div className="h-10 bg-gray-200 rounded-lg w-64 mb-8" />
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {[...Array(8)].map((_, i) => (
                <div
                  key={i}
                  className="bg-white rounded-xl overflow-hidden border border-gray-100 p-5 space-y-3"
                >
                  <div className="h-4 bg-gray-200 rounded w-1/4" />
                  <div className="h-4 bg-gray-200 rounded w-3/4" />
                  <div className="h-3 bg-gray-200 rounded w-1/2" />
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
      <section className="py-12 sm:py-16 lg:py-20 relative bg-linear-to-br from-[#0b0e24] via-[#141838] to-[#1e2259] text-white overflow-hidden">
        <div className="absolute top-0 left-0 w-125 h-125 bg-sky-500/10 blur-3xl rounded-full -translate-x-1/2 -translate-y-1/2 pointer-events-none" />
        <div className="absolute bottom-0 right-0 w-100 h-100 bg-amber-500/5 blur-3xl rounded-full translate-x-1/3 translate-y-1/3 pointer-events-none" />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6">
          <div className="grid lg:grid-cols-2 gap-10 lg:gap-14 items-center">
            <div className="min-w-0">
              <nav className="flex items-center gap-2 text-sm text-blue-200/60 mb-6">
                <Link href="/" className="hover:text-white transition-colors">
                  HOME
                </Link>
                <span>/</span>
                <span className="text-white font-medium">MD/MS</span>
              </nav>

              <div className="inline-flex items-center gap-2 bg-white/5 border border-white/10 px-4 py-2 rounded-lg mb-4">
                <FaUserMd className="text-amber-500 text-sm" />
                <span className="text-xs font-bold tracking-wider text-white/90 uppercase">
                  Postgraduate Medical Directory
                </span>
              </div>

              <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-black mb-4 leading-tight wrap-break-word tracking-tight">
                Top <span className="text-sky-500">MD/MS Colleges</span> in India
              </h1>
              <p className="text-base sm:text-lg text-blue-100/70 leading-relaxed max-w-xl">
                Discover top government &amp; private medical colleges for MD/MS
                with complete details about fees, seats, rankings, and
                admissions process.
              </p>

              <div className="grid grid-cols-3 gap-2 sm:gap-3 mt-8 max-w-lg">
                <div className="bg-white/5 border border-white/10 rounded-xl p-3 sm:p-4 text-center min-w-0">
                  <p className="text-xl sm:text-3xl font-black text-sky-500 truncate">
                    {states.length}+
                  </p>
                  <p className="text-[10px] sm:text-xs text-blue-100/70 mt-1 font-medium">
                    States
                  </p>
                </div>
                <div className="bg-white/5 border border-white/10 rounded-xl p-3 sm:p-4 text-center min-w-0">
                  <p className="text-xl sm:text-3xl font-black text-sky-500 truncate">
                    {allColleges.length}+
                  </p>
                  <p className="text-[10px] sm:text-xs text-blue-100/70 mt-1 font-medium">
                    Colleges
                  </p>
                </div>
                <div className="bg-white/5 border border-white/10 rounded-xl p-3 sm:p-4 text-center min-w-0">
                  <p className="text-xl sm:text-3xl font-black text-sky-500 truncate">
                    {formatSeats(totalSeats)}
                  </p>
                  <p className="text-[10px] sm:text-xs text-blue-100/70 mt-1 font-medium">
                    PG Seats
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-3 sm:gap-4 mt-8">
                <Link
                  href="/contact"
                  className="inline-flex items-center gap-2 bg-amber-500 hover:bg-[#e09300] text-[#0b0e24] px-5 sm:px-6 py-3 rounded-lg font-bold text-sm transition-colors"
                >
                  Get Free Counselling
                  <FaArrowRight className="text-xs" />
                </Link>
                <a
                  href="tel:+919354023968"
                  className="inline-flex items-center gap-2 border border-white/20 hover:bg-white/10 text-white px-5 sm:px-6 py-3 rounded-lg font-bold text-sm transition-colors"
                >
                  <FaHeadset className="text-xs" />
                  Speak to an Expert
                </a>
              </div>
            </div>

            <div className="relative mx-auto w-full max-w-md lg:max-w-none min-w-0 pb-4">
              <div className="grid grid-cols-2 gap-3 sm:gap-4">
                <div className="space-y-3 sm:space-y-4 min-w-0">
                  <div className="relative rounded-2xl overflow-hidden border border-white/10 shadow-2xl h-44 sm:h-56 lg:h-64">
                    <img
                      src={
                        allColleges[0]?.image ||
                        "https://medicaldialogues.in/h-upload/2020/03/23/125794-kgmu.jpg"
                      }
                      alt={allColleges[0]?.name || "MD MS college"}
                      className="w-full h-full object-cover"
                      loading="eager"
                    />
                    <div className="absolute inset-0 bg-linear-to-t from-[#0b0e24]/80 via-transparent to-transparent" />
                    <div className="absolute bottom-3 left-3 right-3">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-amber-500">
                        Top PG
                      </p>
                      <p className="text-sm font-bold text-white line-clamp-1">
                        {allColleges[0]?.name || "KGMU Lucknow"}
                      </p>
                    </div>
                  </div>
                  <div className="relative rounded-2xl overflow-hidden border border-white/10 shadow-xl h-32 sm:h-40">
                    <img
                      src="/docter.png"
                      alt="MD MS medical specialists"
                      className="w-full h-full object-cover object-top"
                      loading="lazy"
                    />
                    <div className="absolute inset-0 bg-linear-to-t from-[#0b0e24]/70 to-transparent" />
                    <div className="absolute bottom-3 left-3">
                      <p className="text-xs font-bold text-white">Specializations</p>
                    </div>
                  </div>
                </div>

                <div className="space-y-3 sm:space-y-4 pt-6 sm:pt-10 min-w-0">
                  <div className="relative rounded-2xl overflow-hidden border border-white/10 shadow-xl h-32 sm:h-40">
                    <img
                      src={
                        allColleges[1]?.image ||
                        "https://www.edufever.com/wp-content/uploads/2021/12/Kasturba-Medical-College-Manipal-1.webp"
                      }
                      alt={allColleges[1]?.name || "Medical college"}
                      className="w-full h-full object-cover"
                      loading="lazy"
                    />
                    <div className="absolute inset-0 bg-linear-to-t from-[#0b0e24]/70 to-transparent" />
                    <div className="absolute bottom-3 left-3">
                      <p className="text-xs font-bold text-white line-clamp-1">
                        {allColleges[1]?.name || "KMC Manipal"}
                      </p>
                    </div>
                  </div>
                  <div className="relative rounded-2xl overflow-hidden border border-white/10 shadow-2xl h-44 sm:h-56 lg:h-64">
                    <img
                      src={
                        states[0]?.image ||
                        "https://i.pinimg.com/736x/07/f4/ab/07f4ab0f8d622bbedd6817994e3f1847.jpg"
                      }
                      alt="MD MS colleges in India"
                      className="w-full h-full object-cover"
                      loading="lazy"
                    />
                    <div className="absolute inset-0 bg-linear-to-t from-[#0b0e24]/80 via-transparent to-transparent" />
                    <div className="absolute bottom-3 left-3 right-3">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-sky-500">
                        NEET PG
                      </p>
                      <p className="text-sm font-bold text-white">
                        Govt &amp; Private
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="absolute bottom-0 left-3 z-10 bg-white text-[#0b0e24] rounded-xl px-4 py-2.5 shadow-xl flex items-center gap-2.5 border border-white/20 max-w-55">
                <div className="w-8 h-8 rounded-lg bg-amber-500/15 flex items-center justify-center shrink-0">
                  <FaStethoscope className="text-amber-500 text-sm" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-black leading-none truncate">
                    {allColleges.length}+ Colleges
                  </p>
                  <p className="text-[10px] text-gray-500 font-medium mt-0.5">
                    MD / MS seats
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-white border-b border-gray-100 relative z-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            {FEATURES.map((item, i) => (
              <div key={i} className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-[#1e2259]/5 flex items-center justify-center shrink-0">
                  <item.icon className="text-[#1e2259] text-sm" />
                </div>
                <span className="text-sm font-semibold text-gray-800">
                  {item.text}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-12 sm:py-16 lg:py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {STEPS.map((item, i) => (
              <div
                key={i}
                className="bg-white rounded-xl p-6 sm:p-8 shadow-sm border border-gray-100 relative overflow-hidden"
              >
                <span className="absolute top-4 right-4 text-5xl font-black text-gray-50 select-none">
                  {item.step}
                </span>
                <div className="w-12 h-12 rounded-xl bg-[#1e2259] flex items-center justify-center mb-4 relative z-10">
                  <item.icon className="text-white text-lg" />
                </div>
                <h3 className="text-lg font-bold text-gray-900 mb-2 relative z-10">
                  {item.title}
                </h3>
                <p className="text-sm text-gray-500 leading-relaxed relative z-10">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-12 sm:py-16 lg:py-20 max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8 pb-6 border-b border-gray-100">
          <div>
            <div className="inline-flex items-center gap-2 bg-[#1e2259] px-3 py-1.5 rounded-md mb-3">
              <span className="text-xs font-bold tracking-wider text-white uppercase">
                PG College Directory
              </span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-gray-900">
              Top MD/MS Colleges in India
            </h2>
          </div>

          <div className="relative w-full md:w-80 shrink-0">
            <input
              type="text"
              placeholder="Search by college or city..."
              value={search}
              onChange={(e) => onSearchChange(e.target.value)}
              className="w-full h-11 pl-10 pr-4 bg-gray-50 text-gray-900 placeholder-gray-400 rounded-xl border border-gray-200 outline-none focus:bg-white focus:border-[#1e2259] focus:ring-2 focus:ring-[#1e2259]/10 text-sm font-medium transition-colors"
            />
            <FaSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 text-xs" />
          </div>
        </div>

        <div className="flex flex-wrap gap-2 mb-8">
          <button
            type="button"
            onClick={() => onStateChange("")}
            className={`px-4 py-2 rounded-xl text-sm font-semibold transition-colors ${
              selectedState === ""
                ? "bg-[#1e2259] text-white shadow-md shadow-[#1e2259]/10"
                : "bg-gray-100 text-gray-600 hover:bg-gray-200"
            }`}
          >
            All States
          </button>
          {states.map((state) => (
            <button
              type="button"
              key={state.id}
              onClick={() => onStateChange(state.name)}
              className={`px-4 py-2 rounded-xl text-sm font-semibold transition-colors ${
                selectedState === state.name
                  ? "bg-[#1e2259] text-white shadow-md shadow-[#1e2259]/10"
                  : "bg-gray-100 text-gray-600 hover:bg-gray-200"
              }`}
            >
              {state.name}
            </button>
          ))}
        </div>

        {filteredColleges.length === 0 ? (
          <div className="text-center py-20 bg-gray-50 rounded-2xl border border-dashed border-gray-200">
            <FaUniversity className="text-5xl text-gray-300 mx-auto mb-4" />
            <p className="text-lg font-semibold text-gray-400">
              No colleges found matching your criteria.
            </p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {currentColleges.map((college) => (
                <div
                  key={college.id}
                  className="bg-white rounded-2xl overflow-hidden border border-gray-100 shadow-sm hover:shadow-xl transition-shadow duration-300 flex flex-col group"
                >
                  <div className="relative h-44 overflow-hidden bg-gray-100 shrink-0">
                    <img
                      src={college.image || "/docter.png"}
                      alt={college.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      loading="lazy"
                    />
                    <div className="absolute top-3 left-3">
                      <span className="bg-[#1e2259] text-white text-[10px] font-bold px-2.5 py-1 rounded-md uppercase tracking-wider">
                        MD / MS
                      </span>
                    </div>
                    {college.type && (
                      <div className="absolute top-3 right-3">
                        <span
                          className={`text-white text-[10px] font-bold px-2.5 py-1 rounded-md uppercase tracking-wider ${
                            college.type.toLowerCase() === "government"
                              ? "bg-emerald-600"
                              : "bg-violet-600"
                          }`}
                        >
                          {college.type}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="p-5 flex flex-col justify-between flex-1">
                    <div>
                      <h3 className="text-sm font-bold text-gray-900 mb-2 line-clamp-2 leading-snug group-hover:text-sky-500 transition-colors">
                        {college.name}
                      </h3>
                      <div className="flex items-center gap-1.5 text-xs text-gray-500 mb-4">
                        <FaMapMarkerAlt className="text-gray-400" />
                        {college.city}
                      </div>
                    </div>

                    <div className="mt-auto">
                      <div className="flex items-center justify-between border-t border-gray-50 pt-3 mb-4">
                        <span className="text-xs text-gray-400">
                          Total Seats:{" "}
                          <strong className="text-gray-800 ml-0.5">
                            {college.seats || "N/A"}
                          </strong>
                        </span>
                        <span className="text-xs font-semibold px-2 py-0.5 bg-gray-50 rounded text-gray-600">
                          {college.ranking}
                        </span>
                      </div>

                      <Link
                        href={`/colleges/md-ms/${college.slug}`}
                        className="inline-flex items-center gap-2 text-[#1e2259] text-xs font-black tracking-wider uppercase group-hover:translate-x-1 transition-transform"
                      >
                        View Details
                        <FaArrowRight className="text-[10px] text-sky-500" />
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {totalPages > 1 && (
              <div className="mt-12 flex flex-wrap items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setCurrentPage((p) => Math.max(1, p - 1));
                    window.scrollTo({ top: 400, behavior: "smooth" });
                  }}
                  disabled={safePage === 1}
                  className="w-10 h-10 rounded-xl border border-gray-200 flex items-center justify-center text-gray-500 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                >
                  <FaChevronLeft className="text-xs" />
                </button>
                {getVisiblePages(safePage, totalPages).map((item, idx) =>
                  item === "ellipsis" ? (
                    <span
                      key={`e-${idx}`}
                      className="w-10 h-10 flex items-center justify-center text-gray-400 text-sm font-bold"
                    >
                      …
                    </span>
                  ) : (
                    <button
                      type="button"
                      key={item}
                      onClick={() => {
                        setCurrentPage(item);
                        window.scrollTo({ top: 400, behavior: "smooth" });
                      }}
                      className={`w-10 h-10 rounded-xl flex items-center justify-center text-sm font-bold transition-colors ${
                        safePage === item
                          ? "bg-[#1e2259] text-white shadow-lg shadow-[#1e2259]/20"
                          : "border border-gray-200 text-gray-600 hover:bg-gray-50"
                      }`}
                    >
                      {item}
                    </button>
                  )
                )}
                <button
                  type="button"
                  onClick={() => {
                    setCurrentPage((p) => Math.min(totalPages, p + 1));
                    window.scrollTo({ top: 400, behavior: "smooth" });
                  }}
                  disabled={safePage === totalPages}
                  className="w-10 h-10 rounded-xl border border-gray-200 flex items-center justify-center text-gray-500 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                >
                  <FaChevronRight className="text-xs" />
                </button>
              </div>
            )}

            <p className="text-center text-xs text-gray-400 mt-4 font-medium">
              Showing page {safePage} of {totalPages} (
              {filteredColleges.length} colleges listed)
            </p>
          </>
        )}
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-16">
        <div className="bg-linear-to-br from-[#0b0e24] via-[#141838] to-[#1e2259] rounded-2xl p-8 sm:p-14 text-center text-white shadow-xl relative overflow-hidden">
          <div className="relative z-10">
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black mb-4 tracking-tight">
              Need MD/MS Admission Guidance?
            </h2>
            <p className="text-blue-100/70 text-sm sm:text-base max-w-2xl mx-auto mb-8 leading-relaxed">
              Get expert counseling for NEET PG, choice-filling strategy,
              documentation, and personalized guidance from our PG admission
              experts.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <Link
                href="/contact"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-amber-500 hover:bg-[#e09300] text-[#0b0e24] px-8 py-3.5 rounded-xl font-bold text-sm transition-colors shadow-lg shadow-amber-500/20"
              >
                Get Free Counseling
                <FaArrowRight className="text-xs" />
              </Link>
              <a
                href="tel:+919354023968"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 border border-white/20 hover:bg-white/10 text-white px-8 py-3.5 rounded-xl font-bold text-sm transition-colors"
              >
                <FaHeadset className="text-xs" />
                Call Expert Counselor
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default MdMsPage;
