"use client";

import React, { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import {
  FaArrowLeft,
  FaGraduationCap,
  FaUniversity,
  FaGlobeAsia,
  FaMoneyBillWave,
  FaCheckCircle,
  FaMapMarkerAlt,
  FaStar,
  FaChevronLeft,
  FaChevronRight,
} from "react-icons/fa";
import { usePopup } from "@/contexts/PopupContext";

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

interface CountryData {
  id: number;
  name: string;
  flag: string;
  image: string;
  description: string;
  universities: number;
  courses: string;
  colleges?: CollegeData[];
}

interface MbbsAbroadData {
  countries: CountryData[];
}

const CountrySlugPage: React.FC = () => {
  const params = useParams();
  const { openPopup, updateFormData } = usePopup();

  const [country, setCountry] = useState<CountryData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const collegesPerPage = 6;

  useEffect(() => {
    const fetchCountry = async () => {
      try {
        setLoading(true);

        const response = await fetch("/mbbs-abroad.json");

        if (!response.ok) {
          throw new Error("Failed to fetch data");
        }

        const data: MbbsAbroadData = await response.json();

        const slug = params.slug as string;

        const foundCountry = data.countries.find((item) => {
          const generatedSlug = item.name
            .toLowerCase()
            .replace(/[^a-z0-9\s]/g, "")
            .replace(/\s+/g, "-");

          return generatedSlug === slug;
        });

        if (!foundCountry) {
          setError("Country not found");
        } else {
          setCountry(foundCountry);
        }
      } catch (err) {
        setError("Failed to load country");
      } finally {
        setLoading(false);
      }
    };

    fetchCountry();
  }, [params.slug]);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50">
        <div className="animate-pulse">
          <div className="bg-slate-300 h-96" />
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-20">
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="bg-white rounded-3xl overflow-hidden border border-slate-200">
                  <div className="h-60 bg-slate-200" />
                  <div className="p-6 space-y-4">
                    <div className="h-6 bg-slate-200 rounded w-3/4" />
                    <div className="space-y-3">
                      <div className="h-4 bg-slate-200 rounded w-full" />
                      <div className="h-4 bg-slate-200 rounded w-full" />
                      <div className="h-4 bg-slate-200 rounded w-2/3" />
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

  if (error || !country) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 px-4">
        <div className="bg-white rounded-3xl shadow-xl p-10 text-center max-w-lg w-full">
          <h1 className="text-3xl font-bold text-slate-900 mb-4">
            Country Not Found
          </h1>

          <p className="text-slate-600 mb-8">
            {error || "Requested country does not exist"}
          </p>

          <Link
            href="/colleges/mbbs-abroad"
            className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-xl font-semibold transition-all"
          >
            <FaArrowLeft />
            Back to Countries
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      {/* HERO */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0">
          <img
            src={country.image}
            alt={country.name}
            className="w-full h-full object-cover"
          />

          <div className="absolute inset-0 bg-gradient-to-r from-blue-950/90 via-blue-900/80 to-blue-600/70"></div>
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-20">
          <Link
            href="/colleges/mbbs-abroad"
            className="inline-flex items-center gap-2 text-white/90 hover:text-white mb-10 transition-all"
          >
            <FaArrowLeft />
            Back to MBBS Abroad
          </Link>

          <div className="max-w-4xl">
            <div className="flex items-center gap-5 mb-6">
              <img
                src={country.flag}
                alt={country.name}
                className="w-20 h-14 rounded-xl object-cover border border-white/20 shadow-2xl"
              />

              <span className="bg-white/10 border border-white/20 text-white backdrop-blur-xl px-5 py-2 rounded-lg text-sm font-semibold">
                Study MBBS Abroad
              </span>
            </div>

            <h1 className="text-4xl md:text-6xl font-black text-white leading-tight mb-6">
              MBBS in {country.name}
            </h1>

            <p className="text-lg md:text-xl text-white/80 leading-relaxed max-w-3xl">
              {country.description}
            </p>

            {/* STATS */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-5 mt-12">
              <div className="bg-white/10 backdrop-blur-xl border border-white/10 rounded-2xl p-5">
                <FaUniversity className="text-white text-2xl mb-3" />
                <h3 className="text-3xl font-bold text-white">
                  {country.colleges?.length || 0}
                </h3>
                <p className="text-white/70 text-sm">Medical Colleges</p>
              </div>

              <div className="bg-white/10 backdrop-blur-xl border border-white/10 rounded-2xl p-5">
                <FaGraduationCap className="text-white text-2xl mb-3" />
                <h3 className="text-3xl font-bold text-white">
                  {country.universities}
                </h3>
                <p className="text-white/70 text-sm">Universities</p>
              </div>

              <div className="bg-white/10 backdrop-blur-xl border border-white/10 rounded-2xl p-5">
                <FaGlobeAsia className="text-white text-2xl mb-3" />
                <h3 className="text-xl font-bold text-white">
                  WHO & NMC
                </h3>
                <p className="text-white/70 text-sm">Recognition</p>
              </div>

              <div className="bg-white/10 backdrop-blur-xl border border-white/10 rounded-2xl p-5">
                <FaMoneyBillWave className="text-white text-2xl mb-3" />
                <h3 className="text-xl font-bold text-white">Affordable</h3>
                <p className="text-white/70 text-sm">Fee Structure</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* COLLEGES */}
      <section className="py-12 sm:py-16 lg:py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-10 flex-wrap gap-4">
          <div>
            <p className="text-blue-600 font-semibold uppercase tracking-wider mb-2">
              Top Medical Universities
            </p>

            <h2 className="text-4xl font-black text-slate-900">
              Colleges in {country.name}
            </h2>
          </div>

          <button
            onClick={() => {
              updateFormData({
                courseInterest: `MBBS in ${country.name}`,
              });

              openPopup();
            }}
            className="bg-blue-600 hover:bg-blue-700 text-white px-7 py-3 rounded-2xl font-semibold shadow-lg shadow-blue-600/30 transition-all hover:scale-105"
          >
            Free Counseling
          </button>
        </div>

        {country.colleges && country.colleges.length > 0 ? (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
              {(() => {
                // Pagination logic
                const indexOfLastCollege = currentPage * collegesPerPage;
                const indexOfFirstCollege = indexOfLastCollege - collegesPerPage;
                const currentColleges = country.colleges.slice(indexOfFirstCollege, indexOfLastCollege);
                const totalPages = Math.ceil(country.colleges.length / collegesPerPage);

                const paginate = (pageNumber: number) => setCurrentPage(pageNumber);
                const nextPage = () => setCurrentPage(prev => Math.min(prev + 1, totalPages));
                const prevPage = () => setCurrentPage(prev => Math.max(prev - 1, 1));

                return (
                  <>
                    {currentColleges.map((college) => (
              <div
                key={college.id}
                className="group bg-white rounded-3xl overflow-hidden border border-slate-200 hover:border-blue-300 shadow-md hover:shadow-2xl transition-all duration-500"
              >
                {/* IMAGE */}
                <div className="relative h-60 overflow-hidden">
                  <img
                    src={college.image}
                    alt={college.name}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                  />

                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent"></div>

                  <div className="absolute top-4 left-4 flex gap-2">
                    <span
                      className={`px-3 py-1 rounded-lg text-xs font-bold ${
                        college.type === "Government"
                          ? "bg-green-500 text-white"
                          : "bg-blue-500 text-white"
                      }`}
                    >
                      {college.type}
                    </span>
                  </div>

                  {college.ranking && (
                    <div className="absolute top-4 right-4 bg-white text-slate-900 px-3 py-1 rounded-lg text-sm font-bold shadow-lg">
                      {college.ranking}
                    </div>
                  )}

                  <div className="absolute bottom-4 left-4 text-white">
                    <div className="flex items-center gap-2 text-sm">
                      <FaMapMarkerAlt />
                      {college.city}
                    </div>
                  </div>
                </div>

                {/* CONTENT */}
                <div className="p-6">
                  <h3 className="text-2xl font-black text-slate-900 mb-4 leading-snug group-hover:text-blue-600 transition-colors">
                    {college.name}
                  </h3>

                  <div className="space-y-4 mb-6">
                    <div className="flex items-center justify-between bg-slate-50 rounded-xl px-4 py-3">
                      <span className="text-slate-500 font-medium">
                        Tuition Fees
                      </span>

                      <span className="font-bold text-blue-600">
                        {college.fees}
                      </span>
                    </div>

                    <div className="flex items-center justify-between bg-slate-50 rounded-xl px-4 py-3">
                      <span className="text-slate-500 font-medium">
                        Available Seats
                      </span>

                      <span className="font-bold text-slate-900">
                        {college.seats}
                      </span>
                    </div>

                    <div className="flex items-center justify-between bg-slate-50 rounded-xl px-4 py-3">
                      <span className="text-slate-500 font-medium">
                        Recognition
                      </span>

                      <span className="font-bold text-slate-900">
                        {college.recognition}
                      </span>
                    </div>
                  </div>

                  {/* FEATURES */}
                  <div className="space-y-2 mb-6">
                    {[
                      "WHO Approved",
                      "English Medium",
                      "Global Degree",
                    ].map((item, index) => (
                      <div
                        key={index}
                        className="flex items-center gap-2 text-sm text-slate-600"
                      >
                        <FaCheckCircle className="text-green-500" />
                        {item}
                      </div>
                    ))}
                  </div>

                  {/* BUTTONS */}
                  <div className="flex gap-3">
                    <button
                      onClick={() => {
                        updateFormData({
                          courseInterest: `${college.name} - ${country.name}`,
                        });

                        openPopup();
                      }}
                      className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-xl font-semibold transition-all"
                    >
                      Apply Now
                    </button>

                    <button className="w-14 h-14 rounded-xl border border-slate-200 flex items-center justify-center hover:bg-slate-100 transition-all">
                      <FaStar className="text-yellow-500" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
                  </>
                );
              })()}
            </div>

            {/* PAGINATION */}
            {(() => {
              const totalPages = Math.ceil((country.colleges?.length || 0) / collegesPerPage);
              if (totalPages <= 1) return null;

              const paginate = (pageNumber: number) => setCurrentPage(pageNumber);
              const nextPage = () => setCurrentPage(prev => Math.min(prev + 1, totalPages));
              const prevPage = () => setCurrentPage(prev => Math.max(prev - 1, 1));

              return (
                <div className="mt-12 flex items-center justify-center">
                  <div className="bg-white rounded-2xl shadow-lg border border-slate-100 p-4 flex items-center gap-2">
                    {/* Previous Button */}
                    <button
                      onClick={prevPage}
                      disabled={currentPage === 1}
                      className="p-2 rounded-lg hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    >
                      <FaChevronLeft className="text-slate-600" />
                    </button>

                    {/* Page Numbers */}
                    <div className="flex items-center gap-1">
                      {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => {
                        // Show first page, last page, current page, and pages around current
                        if (
                          page === 1 ||
                          page === totalPages ||
                          (page >= currentPage - 1 && page <= currentPage + 1)
                        ) {
                          return (
                            <button
                              key={page}
                              onClick={() => paginate(page)}
                              className={`w-10 h-10 rounded-lg font-semibold transition-colors ${
                                currentPage === page
                                  ? "bg-blue-600 text-white"
                                  : "hover:bg-slate-50 text-slate-600"
                              }`}
                            >
                              {page}
                            </button>
                          );
                        }

                        // Show ellipsis for gaps
                        if (
                          (page === 2 && currentPage > 3) ||
                          (page === totalPages - 1 && currentPage < totalPages - 2)
                        ) {
                          return (
                            <span key={page} className="px-2 text-slate-400">
                              ...
                            </span>
                          );
                        }

                        return null;
                      })}
                    </div>

                    {/* Next Button */}
                    <button
                      onClick={nextPage}
                      disabled={currentPage === totalPages}
                      className="p-2 rounded-lg hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    >
                      <FaChevronRight className="text-slate-600" />
                    </button>
                  </div>
                </div>
              );
            })()}
          </>
        ) : (
          <div className="bg-white rounded-3xl p-12 text-center shadow-lg">
            <h3 className="text-3xl font-bold text-slate-900 mb-4">
              No Colleges Available
            </h3>

            <p className="text-slate-600 mb-8 max-w-2xl mx-auto">
              Colleges for this country will be added soon. Please explore
              other MBBS abroad destinations.
            </p>

            <Link
              href="/colleges/mbbs-abroad"
              className="inline-flex bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-2xl font-semibold transition-all"
            >
              Explore Other Countries
            </Link>
          </div>
        )}
      </section>

      {/* WHY STUDY */}
      <section className="py-12 sm:py-16 lg:py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14">
            <p className="text-blue-600 font-semibold uppercase tracking-wider mb-3">
              Benefits
            </p>

            <h2 className="text-4xl font-black text-slate-900">
              Why Choose {country.name}?
            </h2>
          </div>

          <div className="grid md:grid-cols-2 gap-10">
            <div className="bg-slate-50 border border-slate-200 rounded-3xl p-8">
              <h3 className="text-2xl font-bold text-slate-900 mb-5">
                World-Class Education
              </h3>

              <p className="text-slate-600 leading-relaxed mb-6">
                Medical universities in {country.name} provide globally
                recognized MBBS degrees with advanced practical training,
                modern labs, and international exposure.
              </p>

              <div className="space-y-4">
                {[
                  "Internationally recognized degree",
                  "Experienced faculty members",
                  "Modern medical infrastructure",
                  "English medium education",
                ].map((item, index) => (
                  <div
                    key={index}
                    className="flex items-start gap-3 text-slate-700"
                  >
                    <FaCheckCircle className="text-green-500 mt-1" />
                    {item}
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-gradient-to-br from-blue-600 to-blue-800 rounded-3xl p-8 text-white">
              <h3 className="text-2xl font-bold mb-5">
                Affordable MBBS Abroad
              </h3>

              <p className="text-white/80 leading-relaxed mb-6">
                Compared to private colleges in India and Western countries,
                studying MBBS in {country.name} is highly affordable with
                quality education and global opportunities.
              </p>

              <div className="space-y-4">
                {[
                  "Affordable tuition fees",
                  "Lower living expenses",
                  "Scholarship opportunities",
                  "High FMGE passing support",
                ].map((item, index) => (
                  <div
                    key={index}
                    className="flex items-start gap-3"
                  >
                    <FaCheckCircle className="text-green-300 mt-1" />
                    {item}
                  </div>
                ))}
              </div>

              <button
                onClick={() => openPopup()}
                className="mt-8 bg-white text-blue-700 hover:bg-slate-100 px-6 py-3 rounded-2xl font-bold transition-all"
              >
                Get Free Admission Guidance
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default CountrySlugPage;