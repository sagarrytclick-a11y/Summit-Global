"use client";

import React, { useState } from "react";
import { usePopup } from "../contexts/PopupContext";
import {
  FaUser,
  FaEnvelope,
  FaPhoneAlt,
  FaGraduationCap,
  FaExclamationCircle,
} from "react-icons/fa";

const EMAIL_REGEX =
  /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

const normalizeMobile = (value: string) => value.replace(/[\s\-()]/g, "");

const getDigits = (value: string) => value.replace(/\D/g, "");

const isValidIndianMobile = (value: string) => {
  const cleaned = normalizeMobile(value);
  // Accept: 9876543210 | 09876543210 | +919876543210 | 919876543210
  const digits = getDigits(cleaned);
  if (/^[6-9]\d{9}$/.test(digits)) return true;
  if (/^0[6-9]\d{9}$/.test(digits)) return true;
  if (/^91[6-9]\d{9}$/.test(digits)) return true;
  return false;
};

const ContactPopup: React.FC = () => {
  const { isOpen, closePopup, formData, updateFormData, resetForm } = usePopup();

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<"idle" | "success" | "error">("idle");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});

  const validateField = (
    field: keyof typeof formData,
    value: string
  ): string => {
    const trimmed = value.trim();

    switch (field) {
      case "name": {
        if (!trimmed) return "Full name is required";
        if (trimmed.length < 2) return "Name must be at least 2 characters";
        if (!/^[a-zA-Z\s.'.]+$/.test(trimmed))
          return "Name can only contain letters";
        return "";
      }
      case "email": {
        if (!trimmed) return "Email is required";
        if (!EMAIL_REGEX.test(trimmed))
          return "Enter a valid email (e.g. name@gmail.com)";
        return "";
      }
      case "mobile": {
        if (!trimmed) return "Mobile number is required";
        if (!isValidIndianMobile(trimmed))
          return "Enter a valid 10-digit Indian mobile number";
        return "";
      }
      case "courseInterest": {
        if (!trimmed) return "Please select a course";
        return "";
      }
      case "neetScore": {
        if (!trimmed) return "NEET score is required";
        if (!/^\d+$/.test(trimmed)) return "NEET score must be a number";
        const score = Number(trimmed);
        if (!Number.isInteger(score)) return "NEET score must be a whole number";
        if (score < 0) return "NEET score cannot be negative";
        if (score > 720) return "NEET score cannot be more than 720";
        return "";
      }
      default:
        return "";
    }
  };

  const validate = (): boolean => {
    const fields: (keyof typeof formData)[] = [
      "name",
      "email",
      "mobile",
      "courseInterest",
      "neetScore",
    ];
    const errs: Record<string, string> = {};

    fields.forEach((field) => {
      const message = validateField(field, formData[field]);
      if (message) errs[field] = message;
    });

    setErrors(errs);
    setTouched({
      name: true,
      email: true,
      mobile: true,
      courseInterest: true,
      neetScore: true,
    });

    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setIsSubmitting(true);
    setSubmitStatus("idle");

    try {
      const digits = getDigits(formData.mobile);
      const mobile =
        digits.length === 12 && digits.startsWith("91")
          ? digits.slice(2)
          : digits.length === 11 && digits.startsWith("0")
            ? digits.slice(1)
            : digits;

      const response = await fetch("/api/send-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          name: formData.name.trim(),
          email: formData.email.trim().toLowerCase(),
          mobile,
          neetScore: String(Number(formData.neetScore)),
        }),
      });

      if (response.ok) {
        setSubmitStatus("success");
        setErrors({});
        setTouched({});

        setTimeout(() => {
          closePopup();
          resetForm();
          setSubmitStatus("idle");
        }, 2000);
      } else {
        setSubmitStatus("error");
      }
    } catch (error) {
      console.error(error);
      setSubmitStatus("error");
    } finally {
      setIsSubmitting(false);
      setTimeout(() => setSubmitStatus("idle"), 3000);
    }
  };

  const handleInputChange = (
    field: "name" | "email" | "mobile" | "courseInterest" | "neetScore",
    value: string
  ) => {
    let next = value;

    if (field === "mobile") {
      // Allow digits, +, spaces, dashes only
      next = value.replace(/[^\d+\s\-]/g, "").slice(0, 16);
    }

    if (field === "neetScore") {
      // Digits only, max 3 chars, clamp visually to 720
      next = value.replace(/\D/g, "").slice(0, 3);
      if (next && Number(next) > 720) next = "720";
    }

    if (field === "email") {
      next = value.replace(/\s/g, "");
    }

    updateFormData({ [field]: next });

    if (touched[field]) {
      setErrors((prev) => ({
        ...prev,
        [field]: validateField(field, next),
      }));
    } else {
      setErrors((prev) => ({ ...prev, [field]: "" }));
    }
  };

  const handleBlur = (
    field: "name" | "email" | "mobile" | "courseInterest" | "neetScore"
  ) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    setErrors((prev) => ({
      ...prev,
      [field]: validateField(field, formData[field]),
    }));
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[999] flex items-center justify-center px-4">
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-md"
        onClick={closePopup}
      />

      <div className="relative w-full max-w-lg overflow-hidden rounded-3xl bg-white shadow-[0_20px_80px_rgba(0,0,0,0.35)] animate-popup">
        <div className="relative overflow-hidden bg-blue-600 px-7 py-7 text-white">
          <div className="absolute -top-10 right-0 h-40 w-40 rounded-lg bg-white/10 blur-3xl" />

          <button
            onClick={closePopup}
            className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-lg bg-white/15 backdrop-blur hover:bg-white/25 transition"
            type="button"
            aria-label="Close"
          >
            ✕
          </button>

          <h2 className="text-3xl font-bold">Free MBBS Counselling</h2>
          <p className="mt-2 text-sm text-blue-100">
            Fill your details and our expert counsellor will contact you shortly.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          noValidate
          className="space-y-5 p-7 max-h-[75vh] overflow-y-auto"
        >
          {/* Name */}
          <div>
            <label className="mb-2 block text-sm font-semibold text-gray-700">
              Full Name
            </label>
            <div
              className={`flex items-center rounded-xl border bg-gray-50 px-4 focus-within:bg-white transition-all ${
                errors.name
                  ? "border-red-400"
                  : "border-gray-200 focus-within:border-blue-500"
              }`}
            >
              <FaUser className="text-gray-400 shrink-0" />
              <input
                type="text"
                value={formData.name}
                onChange={(e) => handleInputChange("name", e.target.value)}
                onBlur={() => handleBlur("name")}
                placeholder="Enter your full name"
                autoComplete="name"
                className="h-12 w-full bg-transparent px-3 outline-none"
              />
            </div>
            {errors.name && (
              <p className="text-red-500 text-xs mt-1.5 flex items-center gap-1.5">
                <FaExclamationCircle className="shrink-0" />
                {errors.name}
              </p>
            )}
          </div>

          {/* Email */}
          <div>
            <label className="mb-2 block text-sm font-semibold text-gray-700">
              Email Address
            </label>
            <div
              className={`flex items-center rounded-xl border bg-gray-50 px-4 focus-within:bg-white transition-all ${
                errors.email
                  ? "border-red-400"
                  : "border-gray-200 focus-within:border-blue-500"
              }`}
            >
              <FaEnvelope className="text-gray-400 shrink-0" />
              <input
                type="email"
                value={formData.email}
                onChange={(e) => handleInputChange("email", e.target.value)}
                onBlur={() => handleBlur("email")}
                placeholder="name@gmail.com"
                autoComplete="email"
                className="h-12 w-full bg-transparent px-3 outline-none"
              />
            </div>
            {errors.email && (
              <p className="text-red-500 text-xs mt-1.5 flex items-center gap-1.5">
                <FaExclamationCircle className="shrink-0" />
                {errors.email}
              </p>
            )}
          </div>

          {/* Mobile */}
          <div>
            <label className="mb-2 block text-sm font-semibold text-gray-700">
              Mobile Number
            </label>
            <div
              className={`flex items-center rounded-xl border bg-gray-50 px-4 focus-within:bg-white transition-all ${
                errors.mobile
                  ? "border-red-400"
                  : "border-gray-200 focus-within:border-blue-500"
              }`}
            >
              <FaPhoneAlt className="text-gray-400 shrink-0" />
              <input
                type="tel"
                inputMode="tel"
                value={formData.mobile}
                onChange={(e) => handleInputChange("mobile", e.target.value)}
                onBlur={() => handleBlur("mobile")}
                placeholder="9876543210"
                autoComplete="tel"
                className="h-12 w-full bg-transparent px-3 outline-none"
              />
            </div>
            {errors.mobile ? (
              <p className="text-red-500 text-xs mt-1.5 flex items-center gap-1.5">
                <FaExclamationCircle className="shrink-0" />
                {errors.mobile}
              </p>
            ) : (
              <p className="text-gray-400 text-xs mt-1.5">
                10-digit Indian mobile (starts with 6–9)
              </p>
            )}
          </div>

          {/* Course */}
          <div>
            <label className="mb-2 block text-sm font-semibold text-gray-700">
              Course Interested
            </label>
            <div
              className={`flex items-center rounded-xl border bg-gray-50 px-4 focus-within:bg-white transition-all ${
                errors.courseInterest
                  ? "border-red-400"
                  : "border-gray-200 focus-within:border-blue-500"
              }`}
            >
              <FaGraduationCap className="text-gray-400 shrink-0" />
              <select
                value={formData.courseInterest}
                onChange={(e) =>
                  handleInputChange("courseInterest", e.target.value)
                }
                onBlur={() => handleBlur("courseInterest")}
                className="h-12 w-full bg-transparent px-3 outline-none"
              >
                <option value="">Select Course</option>
                <option value="mbbs-india">MBBS India</option>
                <option value="mbbs-abroad">MBBS Abroad</option>
                <option value="md-ms-bds">MD / MS / BDS</option>
                <option value="btech">BTech / Engineering</option>
              </select>
            </div>
            {errors.courseInterest && (
              <p className="text-red-500 text-xs mt-1.5 flex items-center gap-1.5">
                <FaExclamationCircle className="shrink-0" />
                {errors.courseInterest}
              </p>
            )}
          </div>

          {/* NEET */}
          <div>
            <label className="mb-2 block text-sm font-semibold text-gray-700">
              NEET Score
            </label>
            <input
              type="text"
              inputMode="numeric"
              value={formData.neetScore}
              onChange={(e) => handleInputChange("neetScore", e.target.value)}
              onBlur={() => handleBlur("neetScore")}
              placeholder="0 – 720"
              className={`h-12 w-full rounded-xl border bg-gray-50 px-4 outline-none transition-all ${
                errors.neetScore
                  ? "border-red-400 focus:border-red-500"
                  : "border-gray-200 focus:border-blue-500 focus:bg-white"
              }`}
            />
            {errors.neetScore ? (
              <p className="text-red-500 text-xs mt-1.5 flex items-center gap-1.5">
                <FaExclamationCircle className="shrink-0" />
                {errors.neetScore}
              </p>
            ) : (
              <p className="text-gray-400 text-xs mt-1.5">
                Maximum score allowed is 720
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="h-13 w-full rounded-xl bg-blue-600 text-white font-semibold shadow-lg transition-all duration-300 hover:scale-[1.02] hover:shadow-blue-300 disabled:opacity-70"
          >
            {isSubmitting
              ? "Submitting..."
              : submitStatus === "success"
                ? "Submitted Successfully ✓"
                : submitStatus === "error"
                  ? "Something Went Wrong"
                  : "Get Free Consultation"}
          </button>

          <p className="text-center text-xs leading-relaxed text-gray-500">
            By continuing, you agree to our privacy policy and terms &
            conditions.
          </p>
        </form>
      </div>

      <style jsx>{`
        @keyframes popup {
          0% {
            opacity: 0;
            transform: scale(0.92) translateY(20px);
          }
          100% {
            opacity: 1;
            transform: scale(1) translateY(0);
          }
        }

        .animate-popup {
          animation: popup 0.3s ease;
        }
      `}</style>
    </div>
  );
};

export default ContactPopup;
