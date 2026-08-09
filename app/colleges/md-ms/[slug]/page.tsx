"use client";

import React, { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import {
  FaArrowLeft,
  FaCheckCircle,
  FaUniversity,
  FaUserMd,
} from "react-icons/fa";
import {
  GraduationCap,
  MapPin,
  Award,
  Users,
  BookOpen,
  FileText,
  CheckCircle2,
  TrendingUp,
  IndianRupee,
  ClipboardList,
  Info,
  Calendar,
  Building2,
  Trophy,
} from "lucide-react";
import { usePopup } from "@/contexts/PopupContext";

interface CollegeData {
  id: number;
  name: string;
  city: string;
  seats: number;
  yearOfEstd?: string;
  fees: string;
  type: string;
  recognition?: string;
  ranking?: string;
  image?: string;
  admissionProcess?: string;
  placements?: string;
  entranceExams?: string[];
  academicHighlights?: string[];
  detailedFees?: {
    tuitionFee: string;
    hostelFee: string;
    otherFees: string;
  };
  documentsRequired?: string[];
  placementStats?: {
    medianSalaryUG?: string;
    medianSalaryPG?: string;
    internshipStipend?: string;
    topRecruiters?: string[];
  };
  nriFees?: string;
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

const getCollegeSlug = (collegeName: string): string => {
  return collegeName
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
};

const MdMsSlugPage: React.FC = () => {
  const params = useParams();
  const { openPopup, updateFormData } = usePopup();

  const [mode, setMode] = useState<"college" | "state" | null>(null);
  const [college, setCollege] = useState<CollegeData | null>(null);
  const [relatedColleges, setRelatedColleges] = useState<CollegeData[]>([]);
  const [stateData, setStateData] = useState<StateData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<
    "overview" | "fees" | "admission" | "placement" | "documents"
  >("overview");

  useEffect(() => {
    if (loading || !college || mode !== "college") return;

    const observerOptions = {
      root: null,
      rootMargin: "-200px 0px -70% 0px",
      threshold: 0,
    };

    const observerCallback = (entries: IntersectionObserverEntry[]) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          setActiveTab(
            entry.target.id as
              | "overview"
              | "fees"
              | "admission"
              | "placement"
              | "documents"
          );
        }
      });
    };

    const observer = new IntersectionObserver(observerCallback, observerOptions);
    const sections = ["overview", "fees", "admission", "placement", "documents"];

    const timeoutId = setTimeout(() => {
      sections.forEach((id) => {
        const el = document.getElementById(id);
        if (el) observer.observe(el);
      });
    }, 100);

    return () => {
      clearTimeout(timeoutId);
      observer.disconnect();
    };
  }, [loading, college, mode]);

  const scrollToSection = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      const offset = 200;
      const bodyRect = document.body.getBoundingClientRect().top;
      const elementRect = element.getBoundingClientRect().top;
      const elementPosition = elementRect - bodyRect;
      const offsetPosition = elementPosition - offset;

      window.scrollTo({
        top: offsetPosition,
        behavior: "smooth",
      });
    }
  };

  useEffect(() => {
    const fetchBySlug = async () => {
      try {
        setLoading(true);
        setError(null);
        setMode(null);
        setCollege(null);
        setStateData(null);

        const response = await fetch("/md-ms.json");
        if (!response.ok) {
          throw new Error("Failed to fetch data");
        }

        const data: MdMsData = await response.json();
        const slug = params.slug as string;

        for (const state of data.states) {
          const foundCollege = state.colleges.find(
            (c) => getCollegeSlug(c.name) === slug
          );

          if (foundCollege) {
            setCollege(foundCollege);
            setRelatedColleges(
              state.colleges
                .filter((c) => c.id !== foundCollege.id)
                .slice(0, 6)
            );
            setMode("college");
            setLoading(false);
            return;
          }
        }

        const foundState = data.states.find(
          (s) =>
            s.slug === slug ||
            s.name.toLowerCase().replace(/\s+/g, "-") === slug
        );

        if (foundState) {
          setStateData(foundState);
          setMode("state");
          setLoading(false);
          return;
        }

        setError("College not found");
        setLoading(false);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Failed to load details"
        );
        setLoading(false);
      }
    };

    fetchBySlug();
  }, [params.slug]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="animate-pulse">
          <div className="bg-gray-300 h-64" />
          <div className="py-12 sm:py-16 lg:py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2 space-y-8">
                {[...Array(4)].map((_, i) => (
                  <div key={i} className="bg-white rounded-2xl p-8 space-y-4">
                    <div className="h-6 bg-gray-200 rounded w-1/3" />
                    <div className="h-4 bg-gray-200 rounded w-full" />
                    <div className="h-4 bg-gray-200 rounded w-5/6" />
                    <div className="h-4 bg-gray-200 rounded w-2/3" />
                  </div>
                ))}
              </div>
              <div className="space-y-6">
                <div className="bg-white rounded-2xl p-6 space-y-4">
                  <div className="h-5 bg-gray-200 rounded w-1/2" />
                  <div className="h-10 bg-gray-200 rounded-xl" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error || (!college && !stateData)) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">
            College Not Found
          </h1>
          <p className="text-gray-600 mb-6">
            {error || "The requested college could not be found."}
          </p>
          <div className="space-x-4">
            <Link
              href="/colleges/md-ms"
              className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg transition-colors"
            >
              Browse MD/MS Colleges
            </Link>
            <Link
              href="/"
              className="bg-gray-600 hover:bg-gray-700 text-white px-6 py-2 rounded-lg transition-colors"
            >
              Go Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (mode === "state" && stateData) {
    return <StateDetailView stateData={stateData} openPopup={openPopup} updateFormData={updateFormData} />;
  }

  if (mode === "college" && college) {
    const tabs = [
      { id: "overview", label: "Overview", icon: <Info size={18} /> },
      { id: "fees", label: "Fees", icon: <IndianRupee size={18} /> },
      { id: "admission", label: "Admission", icon: <GraduationCap size={18} /> },
      { id: "placement", label: "Placements", icon: <TrendingUp size={18} /> },
      { id: "documents", label: "Documents", icon: <FileText size={18} /> },
    ] as const;

    return (
      <div className="min-h-screen bg-gray-50">
        <div className="bg-linear-to-r from-blue-700 to-blue-900 text-white py-12 sm:py-16 lg:py-20 relative overflow-hidden">
          <div className="absolute inset-0 bg-blue-600 opacity-20 pointer-events-none">
            <div className="absolute top-0 left-0 w-full h-full opacity-10 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-white via-transparent to-transparent"></div>
          </div>

          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
            <div className="flex flex-col md:flex-row items-center gap-8">
              <div className="w-32 h-32 md:w-40 md:h-40 bg-white rounded-2xl p-2 shadow-2xl shrink-0 overflow-hidden">
                <img
                  src={college.image || "/docter.png"}
                  alt={college.name}
                  className="w-full h-full object-cover rounded-xl"
                  loading="eager"
                  onError={(e) => {
                    const target = e.target as HTMLImageElement;
                    target.src = "/docter.png";
                  }}
                />
              </div>
              <div className="text-center md:text-left">
                <div className="flex flex-wrap justify-center md:justify-start gap-3 mb-4">
                  <span className="px-3 py-1 bg-white/20 backdrop-blur-sm rounded-full text-xs font-medium border border-white/30">
                    {college.type || "Private"}
                  </span>
                  {college.recognition && (
                    <span className="px-3 py-1 bg-white/20 backdrop-blur-sm rounded-full text-xs font-medium border border-white/30">
                      {college.recognition}
                    </span>
                  )}
                  {college.ranking && (
                    <span className="px-3 py-1 bg-yellow-400 text-blue-900 rounded-full text-xs font-bold border border-yellow-300">
                      {college.ranking}
                    </span>
                  )}
                </div>
                <h1 className="text-3xl md:text-5xl font-extrabold mb-4 tracking-tight leading-tight">
                  {college.name}
                </h1>
                <div className="flex flex-wrap justify-center md:justify-start items-center gap-6 text-blue-100">
                  <div className="flex items-center gap-2">
                    <MapPin size={18} />
                    <span>{college.city}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Users size={18} />
                    <span>{college.seats} PG Seats</span>
                  </div>
                  {college.recognition && (
                    <div className="flex items-center gap-2">
                      <Award size={18} />
                      <span>{college.recognition}</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="sticky top-[132px] z-30 bg-white/90 backdrop-blur-md border-b shadow-sm transition-all duration-300">
          <div className="max-w-7xl mx-auto px-4">
            <div className="flex items-center justify-start overflow-x-auto no-scrollbar py-4 gap-3">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => scrollToSection(tab.id)}
                  className={`flex items-center gap-2 px-5 py-2 text-sm font-bold transition-all duration-500 whitespace-nowrap rounded-full border-2 ${
                    activeTab === tab.id
                      ? "bg-blue-600 border-blue-600 text-white shadow-lg shadow-blue-100 ring-4 ring-blue-50"
                      : "bg-white border-gray-100 text-gray-500 hover:border-blue-200 hover:text-blue-600 hover:bg-blue-50/30"
                  }`}
                >
                  <span
                    className={`transition-colors duration-300 ${
                      activeTab === tab.id ? "text-white" : "text-blue-500"
                    }`}
                  >
                    {tab.icon}
                  </span>
                  {tab.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="py-12 sm:py-16 lg:py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-12">
              <section
                id="overview"
                className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden scroll-mt-32"
              >
                <div className="p-8">
                  <div className="space-y-8">
                    <div>
                      <h3 className="text-2xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                        <Info className="text-blue-600" />
                        About {college.name}
                      </h3>
                      <p className="text-gray-600 leading-relaxed text-lg">
                        {college.name} is a premier {college.type} medical
                        institution located in {college.city}. It is recognized
                        by {college.recognition || "NMC"} and offers MD/MS
                        postgraduate seats with strong clinical exposure.
                        Currently listed as {college.ranking || "a top medical college"},
                        the college provides {college.seats} PG seats for MD/MS
                        aspirants.
                      </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="p-6 bg-blue-50 rounded-xl border border-blue-100">
                        <h4 className="text-lg font-bold text-blue-900 mb-4 flex items-center gap-2">
                          <Trophy className="text-blue-600" />
                          Academic Highlights
                        </h4>
                        <ul className="space-y-3">
                          {(
                            college.academicHighlights || [
                              "High clinical caseload",
                              "Experienced PG faculty",
                              "NMC recognized programs",
                              "Strong residency outcomes",
                            ]
                          ).map((item, idx) => (
                            <li
                              key={idx}
                              className="flex items-start gap-3 text-blue-800"
                            >
                              <CheckCircle2
                                size={18}
                                className="text-blue-600 shrink-0 mt-0.5"
                              />
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="p-6 bg-green-50 rounded-xl border border-green-100">
                        <h4 className="text-lg font-bold text-green-900 mb-4 flex items-center gap-2">
                          <Building2 className="text-green-600" />
                          Quick Statistics
                        </h4>
                        <div className="space-y-4">
                          <div className="flex justify-between items-center pb-2 border-b border-green-200/50">
                            <span className="text-green-800">Total PG Seats</span>
                            <span className="font-bold text-green-900">
                              {college.seats}
                            </span>
                          </div>
                          <div className="flex justify-between items-center pb-2 border-b border-green-200/50">
                            <span className="text-green-800">Type</span>
                            <span className="font-bold text-green-900">
                              {college.type || "Private"}
                            </span>
                          </div>
                          <div className="flex justify-between items-center pb-2 border-b border-green-200/50">
                            <span className="text-green-800">Recognition</span>
                            <span className="font-bold text-green-900">
                              {college.recognition || "NMC"}
                            </span>
                          </div>
                          <div className="flex justify-between items-center">
                            <span className="text-green-800">City</span>
                            <span className="font-bold text-green-900">
                              {college.city}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </section>

              <section
                id="fees"
                className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden scroll-mt-32"
              >
                <div className="p-8">
                  <div className="space-y-8">
                    <h3 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                      <IndianRupee className="text-blue-600" />
                      Fee Structure
                    </h3>

                    <div className="overflow-hidden border border-gray-200 rounded-xl">
                      <table className="w-full text-left">
                        <thead className="bg-gray-50 border-b border-gray-200">
                          <tr>
                            <th className="px-6 py-4 text-sm font-bold text-gray-700 uppercase">
                              Fee Component
                            </th>
                            <th className="px-6 py-4 text-sm font-bold text-gray-700 uppercase">
                              Amount
                            </th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200">
                          <tr>
                            <td className="px-6 py-4 text-gray-600 font-medium">
                              Annual Tuition Fee
                            </td>
                            <td className="px-6 py-4 font-bold text-blue-600">
                              {college.detailedFees?.tuitionFee || college.fees}
                            </td>
                          </tr>
                          <tr>
                            <td className="px-6 py-4 text-gray-600 font-medium">
                              Hostel & Mess Charges
                            </td>
                            <td className="px-6 py-4 font-bold text-gray-900">
                              {college.detailedFees?.hostelFee ||
                                "Included/Nominal"}
                            </td>
                          </tr>
                          <tr>
                            <td className="px-6 py-4 text-gray-600 font-medium">
                              Other Fees
                            </td>
                            <td className="px-6 py-4 font-bold text-gray-900">
                              {college.detailedFees?.otherFees ||
                                "As per University norms"}
                            </td>
                          </tr>
                          {college.nriFees && college.nriFees !== "NOT AVAILABLE" && (
                            <tr>
                              <td className="px-6 py-4 text-gray-600 font-medium">
                                NRI Fees
                              </td>
                              <td className="px-6 py-4 font-bold text-gray-900">
                                {college.nriFees}
                              </td>
                            </tr>
                          )}
                        </tbody>
                        <tfoot className="bg-blue-50 font-bold">
                          <tr>
                            <td className="px-6 py-4 text-blue-900">
                              Approx. Annual Total
                            </td>
                            <td className="px-6 py-4 text-blue-600 text-xl">
                              {college.fees}
                            </td>
                          </tr>
                        </tfoot>
                      </table>
                    </div>

                    <div className="p-4 bg-yellow-50 rounded-lg border border-yellow-100 text-yellow-800 text-sm flex gap-3">
                      <Info size={20} className="shrink-0 mt-0.5" />
                      <p>
                        Note: Fee structure is subject to change as per university
                        and government regulations. Additional security deposits
                        (refundable) may apply at the time of admission.
                      </p>
                    </div>
                  </div>
                </div>
              </section>

              <section
                id="admission"
                className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden scroll-mt-32"
              >
                <div className="p-8">
                  <div className="space-y-8">
                    <h3 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                      <GraduationCap className="text-blue-600" />
                      Admission Process
                    </h3>

                    <div className="prose prose-blue max-w-none text-gray-600 leading-relaxed">
                      <p className="text-lg mb-6">
                        {college.admissionProcess ||
                          "Admission to MD/MS programs is based on NEET PG score followed by MCC All India / State counselling."}
                      </p>

                      <div className="bg-blue-50 rounded-2xl p-8 border border-blue-100">
                        <h4 className="text-xl font-bold text-blue-900 mb-6 flex items-center gap-2">
                          <ClipboardList className="text-blue-600" />
                          Step-by-Step Admission Journey
                        </h4>
                        <div className="space-y-6">
                          {[
                            {
                              step: "NEET PG Exam",
                              desc: "Qualify NEET PG with the required percentile for your preferred specialization.",
                            },
                            {
                              step: "Counseling Registration",
                              desc: "Register on MCC (All India) and/or the respective state counselling portal.",
                            },
                            {
                              step: "Choice Filling",
                              desc: "Select and prioritize colleges and branches during choice-filling rounds.",
                            },
                            {
                              step: "Seat Allotment",
                              desc: "Seats are allotted based on merit, category, and choices across rounds.",
                            },
                            {
                              step: "Document Verification",
                              desc: "Report to the allotted college for verification, fee payment, and joining.",
                            },
                          ].map((item, idx) => (
                            <div key={idx} className="flex gap-4">
                              <div className="flex flex-col items-center">
                                <div className="w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold text-sm shrink-0">
                                  {idx + 1}
                                </div>
                                {idx < 4 && (
                                  <div className="w-0.5 h-full bg-blue-200 my-1"></div>
                                )}
                              </div>
                              <div className="pb-4">
                                <h5 className="font-bold text-gray-900">
                                  {item.step}
                                </h5>
                                <p className="text-sm text-gray-600">
                                  {item.desc}
                                </p>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="p-6 border border-gray-100 rounded-xl shadow-sm">
                          <h4 className="font-bold text-gray-900 mb-3 flex items-center gap-2">
                            <Calendar className="text-blue-600" size={18} />
                            Entrance Exams
                          </h4>
                          <div className="flex flex-wrap gap-2">
                            {(college.entranceExams || ["NEET PG"]).map(
                              (exam, idx) => (
                                <span
                                  key={idx}
                                  className="px-3 py-1 bg-gray-100 rounded-lg text-sm font-semibold text-gray-700"
                                >
                                  {exam}
                                </span>
                              )
                            )}
                          </div>
                        </div>
                        <div className="p-6 border border-gray-100 rounded-xl shadow-sm">
                          <h4 className="font-bold text-gray-900 mb-3 flex items-center gap-2">
                            <Users className="text-blue-600" size={18} />
                            Eligibility
                          </h4>
                          <p className="text-sm text-gray-600 leading-relaxed">
                            MBBS degree from an NMC-recognized institution,
                            internship completion, and a valid NEET PG score as
                            per counselling guidelines.
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </section>

              <section
                id="placement"
                className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden scroll-mt-32"
              >
                <div className="p-8">
                  <div className="space-y-8">
                    <h3 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                      <TrendingUp className="text-blue-600" />
                      Placement & Career Highlights
                    </h3>

                    <div className="bg-gradient-to-br from-blue-600 to-blue-800 rounded-2xl p-8 text-white">
                      <p className="text-xl font-medium leading-relaxed mb-6 opacity-90 italic">
                        &ldquo;
                        {college.placements ||
                          "Graduates secure senior residency and clinical roles in leading healthcare systems, with strong pathways into DM/MCh superspecialty programs."}
                        &rdquo;
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                        <div className="text-center p-4 bg-white/10 rounded-xl backdrop-blur-sm border border-white/20">
                          <div className="text-3xl font-bold mb-1">
                            {college.placementStats?.medianSalaryPG || "₹15 LPA"}
                          </div>
                          <div className="text-xs uppercase tracking-wider opacity-70 font-semibold">
                            Median PG Salary
                          </div>
                        </div>
                        <div className="text-center p-4 bg-white/10 rounded-xl backdrop-blur-sm border border-white/20">
                          <div className="text-3xl font-bold mb-1">
                            {college.placementStats?.internshipStipend ||
                              "Competitive"}
                          </div>
                          <div className="text-xs uppercase tracking-wider opacity-70 font-semibold">
                            Stipend
                          </div>
                        </div>
                        <div className="text-center p-4 bg-white/10 rounded-xl backdrop-blur-sm border border-white/20">
                          <div className="text-3xl font-bold mb-1">DM/MCh</div>
                          <div className="text-xs uppercase tracking-wider opacity-70 font-semibold">
                            Superspecialty Path
                          </div>
                        </div>
                      </div>
                    </div>

                    {college.placementStats?.topRecruiters &&
                      college.placementStats.topRecruiters.length > 0 && (
                        <div>
                          <h4 className="text-lg font-bold text-gray-900 mb-4">
                            Top Healthcare Networks
                          </h4>
                          <div className="flex flex-wrap gap-2">
                            {college.placementStats.topRecruiters.map(
                              (recruiter, idx) => (
                                <span
                                  key={idx}
                                  className="px-4 py-2 bg-gray-100 rounded-lg text-sm font-semibold text-gray-700"
                                >
                                  {recruiter}
                                </span>
                              )
                            )}
                          </div>
                        </div>
                      )}
                  </div>
                </div>
              </section>

              <section
                id="documents"
                className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden scroll-mt-32"
              >
                <div className="p-8">
                  <div className="space-y-8">
                    <h3 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                      <FileText className="text-blue-600" />
                      Documents Required
                    </h3>

                    <div className="p-6 bg-gray-50 rounded-2xl border border-gray-100">
                      <p className="text-gray-600 mb-6">
                        Candidates must carry the following original documents
                        along with photocopies at the time of reporting:
                      </p>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {(
                          college.documentsRequired || [
                            "NEET PG Admit Card",
                            "NEET PG Scorecard",
                            "MBBS Degree",
                            "NMC Registration",
                            "Internship Completion Certificate",
                            "Identity Proof (Aadhar/PAN/Passport)",
                            "Allotment Letter",
                            "Passport size photographs",
                          ]
                        ).map((doc, idx) => (
                          <div
                            key={idx}
                            className="flex items-center gap-3 p-4 bg-white rounded-xl border border-gray-100 shadow-sm"
                          >
                            <div className="w-8 h-8 rounded-lg bg-blue-100 text-blue-600 flex items-center justify-center shrink-0">
                              <CheckCircle2 size={16} />
                            </div>
                            <span className="text-sm font-medium text-gray-700">
                              {doc}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="p-4 bg-red-50 rounded-lg border border-red-100 text-red-800 text-sm">
                      <p className="font-bold mb-1 flex items-center gap-2">
                        <Info size={16} />
                        Important:
                      </p>
                      <p>
                        Failure to produce original documents during verification
                        may lead to immediate cancellation of the allotted seat.
                      </p>
                    </div>
                  </div>
                </div>
              </section>
            </div>

            <div className="space-y-6">
              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden sticky top-24">
                <div className="p-6 bg-gradient-to-br from-blue-600 to-blue-700 text-white">
                  <h3 className="text-xl font-bold mb-2">Admission 2026-27</h3>
                  <p className="text-blue-100 text-sm mb-6">
                    Expert guidance for NEET PG counselling and college
                    selection.
                  </p>
                  <button
                    onClick={() => {
                      updateFormData({
                        courseInterest: `${college.name} - MD/MS`,
                      });
                      openPopup();
                    }}
                    className="w-full bg-white text-blue-600 py-4 rounded-xl font-bold hover:shadow-lg transition-all transform hover:-translate-y-0.5"
                  >
                    Apply for Guidance
                  </button>
                </div>

                <div className="p-6">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-500">Fees</span>
                      <span className="font-bold text-blue-600">
                        {college.fees}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-500">Seats</span>
                      <span className="font-bold text-gray-900">
                        {college.seats}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-500">Type</span>
                      <span className="font-bold text-gray-900">
                        {college.type}
                      </span>
                    </div>
                  </div>

                  <div className="mt-8 space-y-3">
                    <h4 className="text-sm font-bold text-gray-900 uppercase tracking-wider mb-4">
                      Quick Links
                    </h4>
                    <Link
                      href="/colleges/md-ms"
                      className="flex items-center gap-3 p-3 text-sm text-gray-600 hover:bg-gray-50 hover:text-blue-600 rounded-lg transition-all"
                    >
                      <BookOpen size={16} />
                      All MD/MS Colleges
                    </Link>
                    <Link
                      href="/"
                      className="flex items-center gap-3 p-3 text-sm text-gray-600 hover:bg-gray-50 hover:text-blue-600 rounded-lg transition-all"
                    >
                      <MapPin size={16} />
                      Home
                    </Link>
                  </div>
                </div>
              </div>

              {relatedColleges.length > 0 && (
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                  <h3 className="text-lg font-bold text-gray-900 mb-6 flex items-center gap-2">
                    <Building2 className="text-blue-600" size={20} />
                    Similar Colleges
                  </h3>
                  <div className="space-y-4">
                    {relatedColleges.map((relatedCollege) => (
                      <Link
                        key={relatedCollege.id}
                        href={`/colleges/md-ms/${getCollegeSlug(relatedCollege.name)}`}
                        className="group block p-4 bg-gray-50 hover:bg-blue-50 rounded-xl transition-all border border-transparent hover:border-blue-100"
                      >
                        <h4 className="text-sm font-bold text-gray-900 group-hover:text-blue-700 transition-colors line-clamp-1">
                          {relatedCollege.name}
                        </h4>
                        <div className="flex items-center justify-between mt-2 text-xs text-gray-500">
                          <span className="flex items-center gap-1">
                            <MapPin size={12} />
                            {relatedCollege.city}
                          </span>
                          <span className="text-blue-600 font-semibold">
                            {relatedCollege.fees}
                          </span>
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return null;
};

interface StateDetailProps {
  stateData: StateData;
  openPopup: () => void;
  updateFormData: (data: { courseInterest: string }) => void;
}

const StateDetailView: React.FC<StateDetailProps> = ({
  stateData,
  openPopup,
  updateFormData,
}) => {
  const govtColleges = stateData.colleges.filter((c) => c.type === "Government");
  const privateColleges = stateData.colleges.filter((c) => c.type === "Private");

  const mdSpecializations = [
    "General Medicine",
    "Pediatrics",
    "Dermatology",
    "Anesthesiology",
    "Radiology",
    "Pathology",
    "Psychiatry",
    "Microbiology",
  ];

  const msSpecializations = [
    "General Surgery",
    "Orthopedics",
    "Ophthalmology",
    "ENT (Ear, Nose, and Throat)",
    "Obstetrics and Gynecology",
    "Plastic Surgery",
  ];

  return (
    <div className="min-h-screen bg-white pb-20">
      <section className="relative pt-32 pb-20 bg-[#0F172A] text-white overflow-hidden">
        <div className="absolute inset-0 opacity-10 bg-[url('/grid.svg')]"></div>
        <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-b from-blue-600/20 to-transparent"></div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Link
            href="/colleges/md-ms"
            className="inline-flex items-center gap-2 text-blue-400 hover:text-white mb-8 transition-all font-bold group text-sm uppercase tracking-widest"
          >
            <FaArrowLeft className="group-hover:-translate-x-1 transition-transform" />{" "}
            Back to MD/MS
          </Link>

          <div className="max-w-4xl">
            <div className="flex items-center gap-3 mb-6">
              <span className="bg-blue-600 text-white px-4 py-1 rounded-full text-xs font-black uppercase tracking-tighter">
                Postgraduate Medical
              </span>
              <div className="h-px w-12 bg-blue-500/50"></div>
            </div>

            <h1 className="text-5xl md:text-7xl font-black mb-8 leading-[1.1] tracking-tight">
              MD / MS in <span className="text-white">{stateData.name}</span>
            </h1>

            <p className="text-xl md:text-2xl text-slate-400 leading-relaxed max-w-3xl font-medium">
              {stateData.description}
            </p>

            <div className="flex flex-wrap gap-6 mt-12">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-white/5 flex items-center justify-center border border-white/10">
                  <FaUniversity className="text-white" />
                </div>
                <div>
                  <div className="text-2xl font-black">
                    {stateData.colleges.length}
                  </div>
                  <div className="text-xs text-slate-500 font-bold uppercase tracking-widest">
                    Colleges
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-white/5 flex items-center justify-center border border-white/10">
                  <FaUserMd className="text-white" />
                </div>
                <div>
                  <div className="text-2xl font-black">
                    {stateData.colleges.reduce(
                      (acc, curr) => acc + (curr.seats || 0),
                      0
                    )}
                    +
                  </div>
                  <div className="text-xs text-slate-500 font-bold uppercase tracking-widest">
                    Total Seats
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-10 relative z-20">
        <div className="space-y-12">
          <div className="bg-white rounded-[40px] shadow-[0_30px_100px_rgba(0,0,0,0.08)] border border-slate-100 overflow-hidden">
            <div className="p-8 md:p-12 border-b border-slate-50 flex flex-col md:flex-row md:items-end justify-between gap-6">
              <div>
                <h2 className="text-3xl md:text-4xl font-black text-slate-900 tracking-tight">
                  Government <span className="text-blue-600">Institutions</span>
                </h2>
                <p className="text-slate-500 mt-2 font-medium">
                  Top-ranked state and central government medical colleges.
                </p>
              </div>
              <button
                onClick={() => {
                  updateFormData({
                    courseInterest: `MD/MS Govt - ${stateData.name}`,
                  });
                  openPopup();
                }}
                className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-4 rounded-2xl font-black transition-all shadow-xl shadow-blue-600/20 active:scale-95"
              >
                Admission Guidance
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[800px]">
                <thead>
                  <tr className="bg-slate-50/50">
                    <th className="py-6 px-10 font-black text-slate-400 uppercase text-xs tracking-widest">
                      College Name & Location
                    </th>
                    <th className="py-6 px-6 font-black text-slate-400 uppercase text-xs tracking-widest">
                      Seats
                    </th>
                    <th className="py-6 px-10 font-black text-slate-400 uppercase text-xs tracking-widest text-right">
                      Fee Structure
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {govtColleges.map((college) => (
                    <tr
                      key={college.id}
                      className="hover:bg-blue-50/40 transition-all group"
                    >
                      <td className="py-8 px-10">
                        <Link
                          href={`/colleges/md-ms/${getCollegeSlug(college.name)}`}
                          className="font-black text-slate-900 text-lg group-hover:text-blue-600 transition-colors"
                        >
                          {college.name}
                        </Link>
                        <div className="flex items-center gap-2 mt-1 text-slate-500 font-bold text-sm uppercase tracking-tighter">
                          <div className="w-1.5 h-1.5 rounded-full bg-blue-500"></div>
                          {college.city}
                        </div>
                      </td>
                      <td className="py-8 px-6">
                        <div className="inline-flex items-center px-4 py-2 rounded-xl bg-slate-100 text-slate-900 font-black text-sm">
                          {college.seats || "N/A"}
                        </div>
                      </td>
                      <td className="py-8 px-10 text-right">
                        <div className="text-blue-600 font-black text-xl tracking-tighter">
                          {college.fees}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="bg-white rounded-[40px] shadow-[0_30px_100px_rgba(0,0,0,0.08)] border border-slate-100 overflow-hidden">
            <div className="p-8 md:p-12 border-b border-slate-50 flex flex-col md:flex-row md:items-end justify-between gap-6">
              <div>
                <h2 className="text-3xl md:text-4xl font-black text-slate-900 tracking-tight">
                  Private <span className="text-blue-600">Universities</span>
                </h2>
                <p className="text-slate-500 mt-2 font-medium">
                  Leading private medical colleges with clinical excellence.
                </p>
              </div>
              <button
                onClick={() => {
                  updateFormData({
                    courseInterest: `MD/MS Private - ${stateData.name}`,
                  });
                  openPopup();
                }}
                className="bg-slate-900 hover:bg-black text-white px-8 py-4 rounded-2xl font-black transition-all shadow-xl active:scale-95"
              >
                Check Cut-off
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[800px]">
                <thead>
                  <tr className="bg-slate-50/50">
                    <th className="py-6 px-10 font-black text-slate-400 uppercase text-xs tracking-widest">
                      College Name & Location
                    </th>
                    <th className="py-6 px-6 font-black text-slate-400 uppercase text-xs tracking-widest">
                      Seats
                    </th>
                    <th className="py-6 px-10 font-black text-slate-400 uppercase text-xs tracking-widest text-right">
                      Fee Range
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {privateColleges.length > 0 ? (
                    privateColleges.map((college) => (
                      <tr
                        key={college.id}
                        className="hover:bg-blue-50/40 transition-all group"
                      >
                        <td className="py-8 px-10">
                          <Link
                            href={`/colleges/md-ms/${getCollegeSlug(college.name)}`}
                            className="font-black text-slate-900 text-lg group-hover:text-blue-600 transition-colors"
                          >
                            {college.name}
                          </Link>
                          <div className="flex items-center gap-2 mt-1 text-slate-500 font-bold text-sm uppercase tracking-tighter">
                            <div className="w-1.5 h-1.5 rounded-full bg-blue-500"></div>
                            {college.city}
                          </div>
                        </td>
                        <td className="py-8 px-6">
                          <div className="inline-flex items-center px-4 py-2 rounded-xl bg-slate-100 text-slate-900 font-black text-sm">
                            {college.seats || "N/A"}
                          </div>
                        </td>
                        <td className="py-8 px-10 text-right">
                          <div className="text-blue-600 font-black text-xl tracking-tighter">
                            {college.fees}
                          </div>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={3} className="py-20 text-center">
                        <div className="max-w-xs mx-auto">
                          <div className="text-slate-300 mb-4">
                            <FaUniversity className="text-6xl mx-auto opacity-20" />
                          </div>
                          <div className="text-slate-400 font-bold">
                            No private colleges data available for this state.
                          </div>
                        </div>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-8 pt-12">
          <div className="lg:col-span-1 bg-slate-900 rounded-[40px] p-10 text-white flex flex-col justify-center relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-blue-600/20 rounded-full -mr-16 -mt-16 blur-2xl"></div>
            <h3 className="text-4xl font-black mb-6 leading-tight">
              Available <br />
              <span className="text-white">Clinical Courses</span>
            </h3>
            <p className="text-slate-400 font-medium leading-relaxed mb-8">
              Explore the wide range of specializations available for MD and MS
              programs in {stateData.name}.
            </p>
            <div className="mt-auto">
              <button
                onClick={() => openPopup()}
                className="w-full py-4 rounded-2xl bg-white text-black font-black hover:bg-blue-500 hover:text-white transition-all"
              >
                Specialization Inquiry
              </button>
            </div>
          </div>

          <div className="lg:col-span-2 grid md:grid-cols-2 gap-8">
            <div className="bg-white rounded-[40px] p-10 shadow-xl border border-slate-100">
              <div className="flex items-center gap-4 mb-8">
                <div className="w-14 h-14 bg-blue-100 rounded-2xl flex items-center justify-center">
                  <FaUserMd className="text-blue-600 text-2xl" />
                </div>
                <h4 className="text-2xl font-black text-slate-900">MD Courses</h4>
              </div>
              <ul className="space-y-4">
                {mdSpecializations.map((spec, i) => (
                  <li
                    key={i}
                    className="flex items-center gap-3 text-slate-600 font-bold text-sm"
                  >
                    <FaCheckCircle className="text-green-500 flex-shrink-0" />
                    {spec}
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-white rounded-[40px] p-10 shadow-xl border border-slate-100">
              <div className="flex items-center gap-4 mb-8">
                <div className="w-14 h-14 bg-blue-50 rounded-2xl flex items-center justify-center">
                  <FaUniversity className="text-blue-600 text-2xl" />
                </div>
                <h4 className="text-2xl font-black text-slate-900">MS Courses</h4>
              </div>
              <ul className="space-y-4">
                {msSpecializations.map((spec, i) => (
                  <li
                    key={i}
                    className="flex items-center gap-3 text-slate-600 font-bold text-sm"
                  >
                    <FaCheckCircle className="text-green-500 flex-shrink-0" />
                    {spec}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default MdMsSlugPage;
