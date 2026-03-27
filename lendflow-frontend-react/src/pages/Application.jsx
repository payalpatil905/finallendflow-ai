// import { useState, useEffect, useCallback, useMemo } from "react";
// import { useNavigate, Link } from "react-router-dom";
// import { useLoan } from "../context/LoanContext";
// import ApplicationNavbar from "../components/ApplicationNavbar";
// import ApplicationHeader from "../components/ApplicationHeader";
// import { analyzeLoanApplication, MIN_CREDIT_SCORE, MAX_CREDIT_SCORE } from "../services/loanAnalysisService";

// // Domain-level validation constants
// const PHONE_DIGITS = 10;
// const MIN_LOAN_TENURE = 1; // months
// const MIN_WORK_EXPERIENCE = 0;
// const MIN_DEBT = 0;

// const initialFormData = {
//   name: "",
//   email: "",
//   phone: "",
//   employmentType: "Salaried",
//   employerName: "",
//   workExperience: "",
//   income: "",
//   existingDebt: "",
//   creditScore: "",
//   loanAmount: "",
//   loanPurpose: "Home",
//   loanTenure: "",
// };

// const initialToast = { type: "", message: "" };

// function FormField({ id, label, type = "text", value, onChange, placeholder = "", error, min, max, required = false, ...props }) {
//   return (
//     <div>
//       <label htmlFor={id} className="block text-sm font-medium text-on-surface">
//         {label} {required && <span aria-hidden="true">*</span>}
//       </label>
//       <input
//         id={id}
//         type={type}
//         name={id}
//         value={value}
//         onChange={onChange}
//         placeholder={placeholder}
//         min={min}
//         max={max}
//         required={required}
//         aria-invalid={!!error}
//         aria-describedby={error ? `${id}-error` : undefined}
//         className="mt-1 block w-full border border-gray-300 rounded-md p-2"
//         {...props}
//       />
//       {error && (
//         <p id={`${id}-error`} className="text-red-500 text-sm mt-1" role="alert">
//           {error}
//         </p>
//       )}
//     </div>
//   );
// }

// function Toast({ type, message }) {
//   if (!message) return null;

//   const styles =
//     type === "success"
//       ? "bg-green-100 text-green-800 border border-green-200"
//       : "bg-red-100 text-red-800 border border-red-200";

//   return (
//     <div role="status" aria-live="polite" className={`rounded-md px-4 py-3 mb-4 ${styles}`}>
//       {message}
//     </div>
//   );
// }

// export default function Application({ setIsAuthenticated }) {
//   const navigate = useNavigate();
//   const { isAnalysisStarted, submitAnalysis, resetAnalysis: contextResetAnalysis, startAnalysis } = useLoan();

//   const [formData, setFormData] = useState(initialFormData);
//   const [formErrors, setFormErrors] = useState({});
//   const [isSubmitting, setIsSubmitting] = useState(false);
//   const [isSubmitted, setIsSubmitted] = useState(false);
//   const [analysisResult, setAnalysisResult] = useState(null);
//   const [toast, setToast] = useState(initialToast);

//   useEffect(() => {
//     const pendingAnalysis = localStorage.getItem("pendingAnalysis");
//     if (pendingAnalysis === "true") {
//       localStorage.removeItem("pendingAnalysis");
//       startAnalysis();
//     }
//   }, [startAnalysis]);

//   const resetState = useCallback(() => {
//     setFormData(initialFormData);
//     setFormErrors({});
//     setIsSubmitted(false);
//     setAnalysisResult(null);
//     setToast(initialToast);
//     if (typeof contextResetAnalysis === "function") {
//       contextResetAnalysis();
//     }
//   }, [contextResetAnalysis]);

//   const handleLogout = useCallback(() => {
//     localStorage.removeItem("user");
//     localStorage.removeItem("isLoggedIn");
//     setIsAuthenticated(false);
//     resetState();
//     navigate("/login");
//   }, [navigate, setIsAuthenticated, resetState]);

//   const handleInputChange = useCallback((event) => {
//     const { name, value } = event.target;
//     setFormData((prev) => ({ ...prev, [name]: value }));
//   }, []);

//   const validateForm = useCallback(() => {
//     const errors = {};
//     const value = (key) => formData[key]?.toString().trim();
//     const number = (key) => Number(value(key));

//     if (!value("name")) errors.name = "Name is required.";
//     if (!value("email") || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) errors.email = "Valid email is required.";

//     const phoneNormalized = (formData.phone || "").replace(/\D/g, "");
//     if (!phoneNormalized || phoneNormalized.length !== PHONE_DIGITS) {
//       errors.phone = "Phone number must be exactly 10 digits.";
//     }

//     if (!formData.income || number("income") <= 0) {
//       errors.income = "Income must be a number greater than 0.";
//     }

//     if (formData.existingDebt === "" || number("existingDebt") < MIN_DEBT) {
//       errors.existingDebt = "Existing debt must be 0 or positive.";
//     }

//     if (!formData.loanAmount || number("loanAmount") <= 0) {
//       errors.loanAmount = "Loan amount must be greater than 0.";
//     }

//     const creditScore = number("creditScore");
//     if (!formData.creditScore || isNaN(creditScore) || creditScore < MIN_CREDIT_SCORE || creditScore > MAX_CREDIT_SCORE) {
//       errors.creditScore = `Credit score must be between ${MIN_CREDIT_SCORE} and ${MAX_CREDIT_SCORE}.`;
//     }

//     const loanTenure = number("loanTenure");
//     if (!formData.loanTenure || isNaN(loanTenure) || loanTenure < MIN_LOAN_TENURE) {
//       errors.loanTenure = "Loan tenure must be at least 1 month.";
//     }

//     const workExperience = number("workExperience");
//     if (formData.workExperience === "" || isNaN(workExperience) || workExperience < MIN_WORK_EXPERIENCE) {
//       errors.workExperience = "Work experience must be 0 or more years.";
//     }

//     return errors;
//   }, [formData]);

//   const handleReset = useCallback(() => {
//     resetState();
//   }, [resetState]);

//   const handleFormSubmit = useCallback(
//     async (event) => {
//       event.preventDefault();
//       setToast(initialToast);

//       const errors = validateForm();
//       setFormErrors(errors);

//       if (Object.keys(errors).length > 0) {
//         setToast({ type: "error", message: "Please correct the highlighted fields before submitting." });
//         return;
//       }

//       setIsSubmitting(true);

//       const payload = {
//         name: formData.name.trim(),
//         email: formData.email.trim(),
//         phone: formData.phone.replace(/\D/g, ""),
//         employmentType: formData.employmentType,
//         employerName: formData.employerName.trim(),
//         workExperience: Number(formData.workExperience),
//         income: Number(formData.income),
//         existingDebt: Number(formData.existingDebt),
//         creditScore: Number(formData.creditScore),
//         loanAmount: Number(formData.loanAmount),
//         loanPurpose: formData.loanPurpose,
//         loanTenure: Number(formData.loanTenure),
//       };

//       try {
//         const data = await analyzeLoanApplication(payload);

//         setAnalysisResult(data);
//         setIsSubmitted(true);
//         submitAnalysis(payload);
//         setToast({ type: "success", message: `Application successfully submitted for ${payload.name}.` });
//       } catch (err) {
//         console.error("Error submitting application:", err);
//         setToast({
//           type: "error",
//           message: err?.message?.includes("failed")
//             ? "Unable to submit the application due to server issue. Please try again later."
//             : "Unexpected error during submission. Please retry.",
//         });
//       } finally {
//         setIsSubmitting(false);
//       }
//     },
//     [formData, submitAnalysis, validateForm]
//   );

//   const status = analysisResult?.status ?? "Unknown";
//   const confidence = Number(analysisResult?.confidence ?? 0);

//   const displayConfidence = useMemo(() => Math.max(0, Math.min(100, confidence)), [confidence]);
//   const circleStroke = 364.4;
//   const circleDashoffset = useMemo(() => circleStroke - (displayConfidence / 100) * circleStroke, [displayConfidence]);

//   if (!isAnalysisStarted) {
//     return (
//       <div className="bg-surface font-body text-on-surface antialiased min-h-screen flex items-center justify-center">
//         <div className="bg-white rounded-xl shadow-md p-8 text-center max-w-md">
//           <span className="material-symbols-outlined text-4xl text-secondary mb-4">info</span>
//           <h2 className="text-2xl font-bold mb-4">Loan Application</h2>
//           <p className="text-secondary mb-6">Ready to start your loan application analysis?</p>
//           <button
//             onClick={startAnalysis}
//             className="inline-block bg-primary text-white px-6 py-3 rounded-lg font-semibold hover:bg-primary-container transition-colors mr-4"
//           >
//             Start New Analysis
//           </button>
//           <Link to="/" className="inline-block bg-secondary text-on-secondary px-6 py-3 rounded-lg font-semibold hover:bg-secondary-container transition-colors">
//             Back to Home
//           </Link>
//         </div>
//       </div>
//     );
//   }

//   return (
//     <div className="bg-surface font-body text-on-surface antialiased">
//       <div className="flex min-h-screen">
//         <ApplicationNavbar />

//         <main className="flex-1 ml-64 min-h-screen relative pb-20">
//           <ApplicationHeader onLogout={handleLogout} />

//           <div className="px-10 mt-8 max-w-7xl mx-auto">
//             <section className="bg-white rounded-xl shadow-md p-6 mb-8 relative" aria-busy={isSubmitting}>
//               <Toast type={toast.type} message={toast.message} />

//               {isSubmitting && (
//                 <div className="absolute inset-0 bg-white/70 z-10 flex items-center justify-center">
//                   <div className="animate-spin h-10 w-10 border-4 border-primary border-t-transparent rounded-full" aria-label="Loading"></div>
//                 </div>
//               )}

//               <h2 className="text-2xl font-bold mb-4">{isSubmitted ? "Decision Explained" : "Loan Application Details"}</h2>

//               {!isSubmitted && (
//                 <form onSubmit={handleFormSubmit} className="space-y-8">
//                   <div className="bg-white p-6 rounded-xl border border-outline-variant/10 shadow-sm">
//                     <h3 className="text-xl font-bold mb-4">Personal Information</h3>
//                     <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
//                       <FormField id="name" label="Full Name" value={formData.name} onChange={handleInputChange} placeholder="Enter your full name" required error={formErrors.name} />
//                       <FormField id="email" label="Email Address" type="email" value={formData.email} onChange={handleInputChange} placeholder="Enter your email address" required error={formErrors.email} />
//                       <FormField id="phone" label="Phone Number" type="tel" value={formData.phone} onChange={handleInputChange} placeholder="Enter your phone number" required error={formErrors.phone} />
//                     </div>
//                   </div>

//                   <div className="bg-white p-6 rounded-xl border border-outline-variant/10 shadow-sm">
//                     <h3 className="text-xl font-bold mb-4">Employment Details</h3>
//                     <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
//                       <div>
//                         <label htmlFor="employmentType" className="block text-sm font-medium text-on-surface">
//                           Employment Type
//                         </label>
//                         <select
//                           id="employmentType"
//                           name="employmentType"
//                           value={formData.employmentType}
//                           onChange={handleInputChange}
//                           className="mt-1 block w-full border border-gray-300 rounded-md p-2"
//                         >
//                           <option value="Salaried">Salaried</option>
//                           <option value="Self-employed">Self-employed</option>
//                           <option value="Business">Business</option>
//                         </select>
//                       </div>

//                       <FormField id="employerName" label="Employer Name" value={formData.employerName} onChange={handleInputChange} placeholder="Enter employer name" />

//                       <FormField
//                         id="workExperience"
//                         label="Work Experience (years)"
//                         type="number"
//                         value={formData.workExperience}
//                         onChange={handleInputChange}
//                         min={MIN_WORK_EXPERIENCE}
//                         placeholder="e.g. 5"
//                         error={formErrors.workExperience}
//                         required
//                       />
//                     </div>
//                   </div>

//                   <div className="bg-white p-6 rounded-xl border border-outline-variant/10 shadow-sm">
//                     <h3 className="text-xl font-bold mb-4">Financial Information</h3>
//                     <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
//                       <FormField id="income" label="Monthly Income" type="number" value={formData.income} onChange={handleInputChange} placeholder="e.g. 50000" required error={formErrors.income} />

//                       <FormField id="existingDebt" label="Existing Debt" type="number" value={formData.existingDebt} onChange={handleInputChange} placeholder="e.g. 10000" error={formErrors.existingDebt} required min={MIN_DEBT} />

//                       <FormField id="creditScore" label="Credit Score" type="number" value={formData.creditScore} onChange={handleInputChange} placeholder="e.g. 720" required min={MIN_CREDIT_SCORE} max={MAX_CREDIT_SCORE} error={formErrors.creditScore} />
//                     </div>
//                   </div>

//                   <div className="bg-white p-6 rounded-xl border border-outline-variant/10 shadow-sm">
//                     <h3 className="text-xl font-bold mb-4">Loan Details</h3>
//                     <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
//                       <FormField id="loanAmount" label="Loan Amount" type="number" value={formData.loanAmount} onChange={handleInputChange} placeholder="e.g. 250000" required error={formErrors.loanAmount} />

//                       <div>
//                         <label htmlFor="loanPurpose" className="block text-sm font-medium text-on-surface">
//                           Loan Purpose
//                         </label>
//                         <select
//                           id="loanPurpose"
//                           name="loanPurpose"
//                           value={formData.loanPurpose}
//                           onChange={handleInputChange}
//                           className="mt-1 block w-full border border-gray-300 rounded-md p-2"
//                           aria-label="Loan Purpose"
//                         >
//                           <option value="Home">Home</option>
//                           <option value="Car">Car</option>
//                           <option value="Education">Education</option>
//                           <option value="Business">Business</option>
//                           <option value="Personal">Personal</option>
//                         </select>
//                       </div>

//                       <FormField id="loanTenure" label="Loan Tenure (months)" type="number" value={formData.loanTenure} onChange={handleInputChange} placeholder="e.g. 60" required min={MIN_LOAN_TENURE} error={formErrors.loanTenure} />
//                     </div>
//                   </div>

//                   <div className="flex gap-4 items-center">
//                     <button
//                       type="submit"
//                       disabled={isSubmitting}
//                       className="bg-primary text-white px-6 py-2 rounded-md hover:bg-primary-container transition-colors disabled:opacity-50"
//                     >
//                       {isSubmitting ? "Submitting..." : "Submit Application"}
//                     </button>
//                     <button
//                       type="button"
//                       onClick={handleReset}
//                       className="bg-gray-200 text-gray-800 px-6 py-2 rounded-md hover:bg-gray-300 transition-colors"
//                     >
//                       Reset
//                     </button>
//                   </div>
//                 </form>
//               )}
//             </section>

//             {isSubmitted && analysisResult && (
//               <>
//                 <div className="grid grid-cols-12 gap-8 items-start">
//                   <div className="col-span-8 space-y-8">
//                     <div className="bg-surface-container-lowest rounded-xl p-8 shadow-[24px_0_40px_rgba(17,28,44,0.02)] border border-outline-variant/10">
//                       <div className="flex justify-between items-start mb-10">
//                         <div>
//                           <span className="px-3 py-1 bg-on-primary-container text-primary font-label text-[10px] font-bold tracking-widest uppercase rounded-full">Automated Decision</span>
//                           <h3 className="font-headline font-extrabold text-4xl text-on-surface mt-4 tracking-tight">
//                             {status === "Approved"
//                               ? "Full Approval"
//                               : status === "Pending"
//                               ? "Conditional Approval"
//                               : "Application Rejected"}
//                           </h3>
//                           <p className="text-secondary mt-2 max-w-md">LendFlow AI has analyzed 124 data points to reach this decision with high architectural certainty.</p>
//                         </div>
//                         <div className="relative w-32 h-32 flex items-center justify-center">
//                           <svg className="absolute inset-0 w-full h-full -rotate-90">
//                             <circle
//                               className="text-surface-container-high"
//                               cx="64"
//                               cy="64"
//                               fill="transparent"
//                               r="58"
//                               stroke="currentColor"
//                               strokeWidth="8"
//                             />
//                             <circle
//                               className="text-primary"
//                               cx="64"
//                               cy="64"
//                               fill="transparent"
//                               r="58"
//                               stroke="currentColor"
//                               strokeDasharray={circleStroke}
//                               strokeDashoffset={circleDashoffset}
//                               strokeWidth="8"
//                             />
//                           </svg>
//                           <div className="text-center">
//                             <span className="block font-headline font-bold text-2xl text-on-surface leading-none">{displayConfidence}%</span>
//                             <span className="text-[10px] text-secondary font-label uppercase tracking-tighter">Confidence</span>
//                           </div>
//                         </div>
//                       </div>

//                       <div className="grid grid-cols-2 gap-12">
//                         <section>
//                           <div className="flex items-center gap-2 mb-6">
//                             <span className="material-symbols-outlined text-primary" style={{ fontVariationSettings: "'FILL' 1" }}>
//                               check_circle
//                             </span>
//                             <h4 className="font-headline font-bold text-on-surface">Positive Factors</h4>
//                           </div>
//                           <ul className="space-y-6">
//                             <li className="group">
//                               <div className="flex justify-between items-start mb-2">
//                                 <span className="font-body font-semibold text-on-surface">Stable Monthly Income</span>
//                                 <span className="text-[10px] px-2 py-0.5 bg-surface-container text-primary font-bold rounded-sm">HIGH IMPACT</span>
//                               </div>
//                               <p className="text-xs text-secondary leading-relaxed">Verified consistent deposits over the last 24 months exceeding the 3x threshold.</p>
//                             </li>
//                             <li className="group">
//                               <div className="flex justify-between items-start mb-2">
//                                 <span className="font-body font-semibold text-on-surface">Credit Age</span>
//                                 <span className="text-[10px] px-2 py-0.5 bg-surface-container text-primary font-bold rounded-sm">MODERATE</span>
//                               </div>
//                               <p className="text-xs text-secondary leading-relaxed">Average account age of 8.4 years demonstrates long-term credit reliability.</p>
//                             </li>
//                           </ul>
//                         </section>
//                         <section>
//                           <div className="flex items-center gap-2 mb-6">
//                             <span className="material-symbols-outlined text-error">error_outline</span>
//                             <h4 className="font-headline font-bold text-on-surface">Areas for Improvement</h4>
//                           </div>
//                           <ul className="space-y-6">
//                             <li className="group">
//                               <div className="flex justify-between items-start mb-2">
//                                 <span className="font-body font-semibold text-on-surface">Debt-to-Income Ratio</span>
//                                 <span className="text-[10px] px-2 py-0.5 bg-error-container text-on-error-container font-bold rounded-sm">CRITICAL</span>
//                               </div>
//                               <p className="text-xs text-secondary leading-relaxed">Current DTI of 42% is above the enterprise threshold of 36%.</p>
//                             </li>
//                             <li className="group">
//                               <div className="flex justify-between items-start mb-2">
//                                 <span className="font-body font-semibold text-on-surface">Credit Utilization</span>
//                                 <span className="text-[10px] px-2 py-0.5 bg-secondary-container text-on-secondary-container font-bold rounded-sm">HIGH IMPACT</span>
//                               </div>
//                               <p className="text-xs text-secondary leading-relaxed">Utilization at 68% across revolving accounts is negatively affecting the score.</p>
//                             </li>
//                           </ul>
//                         </section>
//                       </div>
//                     </div>

//                     <div className="grid grid-cols-2 gap-8">
//                       <div className="bg-surface-variant/30 rounded-xl p-6 border border-outline-variant/10">
//                         <h4 className="font-headline font-bold text-on-surface mb-4">Model Interpretability</h4>
//                         <div className="space-y-3">
//                           <div className="flex justify-between text-xs font-label">
//                             <span className="text-secondary">Historical Peer Similarity</span>
//                             <span className="text-on-surface font-semibold">88%</span>
//                           </div>
//                           <div className="w-full bg-surface-container-high h-1.5 rounded-full overflow-hidden">
//                             <div className="bg-primary h-full w-[88%]"></div>
//                           </div>
//                           <div className="flex justify-between text-xs font-label">
//                             <span className="text-secondary">Feature Contribution Score</span>
//                             <span className="text-on-surface font-semibold">91%</span>
//                           </div>
//                           <div className="w-full bg-surface-container-high h-1.5 rounded-full overflow-hidden">
//                             <div className="bg-primary h-full w-[91%]"></div>
//                           </div>
//                         </div>
//                       </div>
//                       <div className="bg-surface-container-low rounded-xl p-6 flex flex-col justify-center border border-outline-variant/5">
//                         <div className="flex items-center gap-4">
//                           <div className="w-12 h-12 rounded-full bg-white flex items-center justify-center text-primary shadow-sm">
//                             <span className="material-symbols-outlined">security</span>
//                           </div>
//                           <div>
//                             <p className="text-xs font-label text-secondary uppercase tracking-wider">Audit Trail</p>
//                             <p className="font-body font-semibold text-on-surface">ISO-27001 Compliant</p>
//                           </div>
//                         </div>
//                         <button className="mt-4 text-xs font-bold text-primary flex items-center gap-1 hover:underline">
//                           Download Full Risk Report <span className="material-symbols-outlined text-sm">download</span>
//                         </button>
//                       </div>
//                     </div>
//                   </div>
//                   <div className="col-span-4 sticky top-24">
//                     <div className="bg-inverse-surface rounded-xl p-8 text-inverse-on-surface shadow-xl relative overflow-hidden">
//                       <div className="absolute -top-24 -right-24 w-48 h-48 bg-primary/20 blur-[60px] rounded-full"></div>
//                       <h3 className="font-headline font-bold text-2xl mb-2">What's Next</h3>
//                       <p className="text-sm opacity-70 mb-8 font-label">Follow these steps to transition from Conditional to Full Approval.</p>
//                       <div className="space-y-8 relative z-10">
//                         <div className="flex gap-4">
//                           <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center shrink-0 font-bold text-xs">1</div>
//                           <div>
//                             <h5 className="font-semibold text-sm">Consolidate Debt</h5>
//                             <p className="text-xs opacity-60 mt-1">Combine high-interest balances into a single, lower-rate installment loan.</p>
//                           </div>
//                         </div>
//                         <div className="flex gap-4">
//                           <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center shrink-0 font-bold text-xs">2</div>
//                           <div>
//                             <h5 className="font-semibold text-sm">Verify Assets</h5>
//                             <p className="text-xs opacity-60 mt-1">Upload recent brokerage statements to improve liquid reserve scoring.</p>
//                           </div>
//                         </div>
//                         <div className="flex gap-4 opacity-50">
//                           <div className="w-8 h-8 rounded-full bg-surface-variant/20 flex items-center justify-center shrink-0 font-bold text-xs">3</div>
//                           <div>
//                             <h5 className="font-semibold text-sm">Automate Repayments</h5>
//                             <p className="text-xs opacity-60 mt-1">Enable LendFlow Smart-Pay to guarantee on-time payments.</p>
//                           </div>
//                         </div>
//                       </div>
//                       <button className="w-full mt-10 bg-primary text-white py-4 rounded-xl font-headline font-bold text-sm transition-all hover:bg-primary-container active:scale-95 shadow-lg shadow-primary/20">
//                         Start Consolidation Plan
//                       </button>
//                     </div>
//                     <div className="mt-8 bg-surface-container-highest rounded-xl p-6 border border-outline-variant/20">
//                       <h5 className="font-headline font-bold text-on-surface mb-2">Need a Human View?</h5>
//                       <p className="text-xs text-secondary mb-4 leading-relaxed">Our senior risk analysts are available to review the AI's findings with you.</p>
//                       <div className="flex items-center gap-3 bg-white p-3 rounded-lg">
//                         <img alt="Expert" className="w-8 h-8 rounded-full bg-surface-container" src="https://lh3.googleusercontent.com/aida-public/AB6AXuDcujX4npjBtrFe9LVWH7WLT2cPKWOkyCKot7K-xAnphJdz8j5nrbponpQjY0HVgDuMFjrStEfK-LFk8L1N-hY-rqUZHJAxUl6_0yEBfDOkuZopfpcF47meMlpsYNq4XXt7DjTjq2Um3DJAfCZKUzOsz_Sw_QKWPqL6HVLBQj_N9ZKt9CkfXhMljW3KXlB0iQrN-MHUlHjdlsh08CMLRqtWvaMoOmo0JS5FiPmQKQl5YeWr8SrhdBcxlfnrYhN0hrhx-kJCRhO1" />
//                         <div className="flex-1">
//                           <p className="text-[10px] font-bold text-primary uppercase tracking-wider">Risk Specialist</p>
//                           <p className="text-xs font-semibold">Schedule a 15-min call</p>
//                         </div>
//                         <span className="material-symbols-outlined text-secondary">calendar_month</span>
//                       </div>
//                     </div>
//                   </div>
//                 </div>
//                 <div className="mt-12">
//                   <h4 className="font-headline font-bold text-on-surface mb-6">Decision Variance Over Time</h4>
//                   <div className="bg-surface-container-lowest p-8 rounded-xl border border-outline-variant/10 h-64 flex flex-col justify-end">
//                     <div className="flex items-end gap-2 h-full">
//                       <div className="flex-1 bg-surface-container-high rounded-t-lg relative group h-[40%] transition-all hover:bg-primary/20">
//                         <div className="absolute -top-8 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity bg-inverse-surface text-white text-[10px] py-1 px-2 rounded">42%</div>
//                       </div>
//                       <div className="flex-1 bg-surface-container-high rounded-t-lg relative group h-[55%] transition-all hover:bg-primary/20"></div>
//                       <div className="flex-1 bg-surface-container-high rounded-t-lg relative group h-[48%] transition-all hover:bg-primary/20"></div>
//                       <div className="flex-1 rounded-t-lg relative group shadow-[0_0_20px_rgba(0,102,65,0.2)]" style={{ height: `${Math.min(displayConfidence, 94)}%` }}>
//                         <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-primary text-white text-[10px] font-bold py-1 px-2 rounded">CURRENT</div>
//                       </div>
//                       <div className="flex-1 bg-surface-container-high rounded-t-lg relative group h-[60%] transition-all hover:bg-primary/20"></div>
//                       <div className="flex-1 bg-surface-container-high rounded-t-lg relative group h-[72%] transition-all hover:bg-primary/20"></div>
//                       <div className="flex-1 bg-surface-container-high rounded-t-lg relative group h-[65%] transition-all hover:bg-primary/20"></div>
//                     </div>
//                     <div className="flex justify-between mt-4 px-2 text-[10px] font-label text-secondary uppercase tracking-widest">
//                       <span>Q1 2023</span>
//                       <span>Q2 2023</span>
//                       <span>Q3 2023</span>
//                       <span>Current Decision</span>
//                       <span>Forecast Q1</span>
//                       <span>Forecast Q2</span>
//                       <span>Forecast Q3</span>
//                     </div>
//                   </div>
//                 </div>
//               </>
//             )}

//             <div className="mt-8 flex gap-4">
//               <Link to="/" className="bg-primary text-white px-6 py-3 rounded-lg font-semibold hover:bg-primary-container transition-colors">
//                 Back to Home
//               </Link>
//               {isSubmitted && (
//                 <button onClick={handleReset} className="bg-secondary text-on-secondary px-6 py-3 rounded-lg font-semibold hover:bg-secondary-container transition-colors">
//                   Start New Analysis
//                 </button>
//               )}
//             </div>
//           </div>
//         </main>
//       </div>
//     </div>
//   );
// }


// //./pages/Application.jsx
// // export default function Application() {
// //   return <div className="p-6 text-xl">Application Page</div>;
// // }



// import { useState, useEffect, useCallback, useMemo } from "react";
// import { useNavigate, Link } from "react-router-dom";
// import { useLoan } from "../context/LoanContext";
// import ApplicationNavbar from "../components/ApplicationNavbar";
// import ApplicationHeader from "../components/ApplicationHeader";
// import { analyzeLoanApplication, MIN_CREDIT_SCORE, MAX_CREDIT_SCORE } from "../services/loanAnalysisService";

// // Constants
// const PHONE_DIGITS = 10;
// const MIN_LOAN_TENURE = 1;
// const MIN_WORK_EXPERIENCE = 0;
// const MIN_DEBT = 0;

// const initialFormData = {
//   name: "",
//   email: "",
//   phone: "",
//   employmentType: "Salaried",
//   employerName: "",
//   workExperience: "",
//   income: "",
//   existingDebt: "",
//   creditScore: "",
//   loanAmount: "",
//   loanPurpose: "Home",
//   loanTenure: "",
// };

// const initialToast = { type: "", message: "" };

// // FormField component
// function FormField({ id, label, type = "text", value, onChange, placeholder = "", error, min, max, required = false, ...props }) {
//   return (
//     <div className="mb-4">
//       <label htmlFor={id} className="block text-sm font-medium text-on-surface">
//         {label} {required && <span className="text-red-500">*</span>}
//       </label>
//       <input
//         id={id}
//         type={type}
//         name={id}
//         value={value}
//         onChange={onChange}
//         placeholder={placeholder}
//         min={min}
//         max={max}
//         required={required}
//         aria-invalid={!!error}
//         aria-describedby={error ? `${id}-error` : undefined}
//         className="mt-1 block w-full border border-gray-300 rounded-md p-2"
//         {...props}
//       />
//       {error && (
//         <p id={`${id}-error`} className="text-red-500 text-sm mt-1" role="alert">
//           {error}
//         </p>
//       )}
//     </div>
//   );
// }

// // Toast component
// function Toast({ type, message }) {
//   if (!message) return null;
//   const styles =
//     type === "success"
//       ? "bg-green-100 text-green-800 border border-green-200"
//       : "bg-red-100 text-red-800 border border-red-200";

//   return (
//     <div role="status" aria-live="polite" className={`rounded-md px-4 py-3 mb-4 ${styles}`}>
//       {message}
//     </div>
//   );
// }

// export default function Application({ setIsAuthenticated }) {
//   const navigate = useNavigate();

//   const loanContext = useLoan() || {};
//   const { isAnalysisStarted = false, submitAnalysis = () => {}, resetAnalysis: contextResetAnalysis = () => {}, startAnalysis = () => {} } = loanContext;

//   const [formData, setFormData] = useState(initialFormData);
//   const [formErrors, setFormErrors] = useState({});
//   const [isSubmitting, setIsSubmitting] = useState(false);
//   const [isSubmitted, setIsSubmitted] = useState(false);
//   const [analysisResult, setAnalysisResult] = useState(null);
//   const [toast, setToast] = useState(initialToast);

//   useEffect(() => {
//     const pendingAnalysis = localStorage.getItem("pendingAnalysis");
//     if (pendingAnalysis === "true") {
//       localStorage.removeItem("pendingAnalysis");
//       startAnalysis();
//     }
//   }, [startAnalysis]);

//   const resetState = useCallback(() => {
//     setFormData(initialFormData);
//     setFormErrors({});
//     setIsSubmitted(false);
//     setAnalysisResult(null);
//     setToast(initialToast);
//     contextResetAnalysis();
//   }, [contextResetAnalysis]);

//   const handleLogout = useCallback(() => {
//     localStorage.removeItem("user");
//     localStorage.removeItem("isLoggedIn");
//     setIsAuthenticated(false);
//     resetState();
//     navigate("/login");
//   }, [navigate, setIsAuthenticated, resetState]);

//   const handleInputChange = useCallback((event) => {
//     const { name, value } = event.target;
//     setFormData((prev) => ({ ...prev, [name]: value }));
//   }, []);

//   const validateForm = useCallback(() => {
//     const errors = {};
//     const value = (key) => (formData[key] ?? "").toString().trim();
//     const number = (key) => Number(value(key));

//     if (!value("name")) errors.name = "Name is required.";
//     if (!value("email") || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) errors.email = "Valid email is required.";

//     const phoneNormalized = (formData.phone || "").replace(/\D/g, "");
//     if (!phoneNormalized || phoneNormalized.length !== PHONE_DIGITS) {
//       errors.phone = "Phone number must be exactly 10 digits.";
//     }

//     if (!formData.income || number("income") <= 0) errors.income = "Income must be a number greater than 0.";
//     if (formData.existingDebt === "" || number("existingDebt") < MIN_DEBT) errors.existingDebt = "Existing debt must be 0 or positive.";
//     if (!formData.loanAmount || number("loanAmount") <= 0) errors.loanAmount = "Loan amount must be greater than 0.";

//     const creditScore = number("creditScore");
//     if (!formData.creditScore || isNaN(creditScore) || creditScore < MIN_CREDIT_SCORE || creditScore > MAX_CREDIT_SCORE) {
//       errors.creditScore = `Credit score must be between ${MIN_CREDIT_SCORE} and ${MAX_CREDIT_SCORE}.`;
//     }

//     const loanTenure = number("loanTenure");
//     if (!formData.loanTenure || isNaN(loanTenure) || loanTenure < MIN_LOAN_TENURE) {
//       errors.loanTenure = "Loan tenure must be at least 1 month.";
//     }

//     const workExperience = number("workExperience");
//     if (formData.workExperience === "" || isNaN(workExperience) || workExperience < MIN_WORK_EXPERIENCE) {
//       errors.workExperience = "Work experience must be 0 or more years.";
//     }

//     return errors;
//   }, [formData]);

//   const handleReset = useCallback(() => {
//     resetState();
//   }, [resetState]);

//   const handleFormSubmit = useCallback(
//     async (event) => {
//       event.preventDefault();
//       setToast(initialToast);

//       const errors = validateForm();
//       setFormErrors(errors);

//       if (Object.keys(errors).length > 0) {
//         setToast({ type: "error", message: "Please correct the highlighted fields before submitting." });
//         return;
//       }

//       setIsSubmitting(true);

//       const payload = {
//         name: formData.name.trim(),
//         email: formData.email.trim(),
//         phone: formData.phone.replace(/\D/g, ""),
//         employmentType: formData.employmentType,
//         employerName: formData.employerName.trim(),
//         workExperience: Number(formData.workExperience),
//         income: Number(formData.income),
//         existingDebt: Number(formData.existingDebt),
//         creditScore: Number(formData.creditScore),
//         loanAmount: Number(formData.loanAmount),
//         loanPurpose: formData.loanPurpose,
//         loanTenure: Number(formData.loanTenure),
//       };

//       try {
//         const data = await analyzeLoanApplication(payload);
//         setAnalysisResult(data);
//         setIsSubmitted(true);
//         submitAnalysis(payload);
//         setToast({ type: "success", message: `Application successfully submitted for ${payload.name}.` });
//       } catch (err) {
//         console.error("Error submitting application:", err);
//         setToast({
//           type: "error",
//           message: err?.message?.includes("failed")
//             ? "Unable to submit the application due to server issue. Please try again later."
//             : "Unexpected error during submission. Please retry.",
//         });
//       } finally {
//         setIsSubmitting(false);
//       }
//     },
//     [formData, submitAnalysis, validateForm]
//   );

//   // Chart calculations
//   const status = analysisResult?.status ?? "Unknown";
//   const confidence = Number(analysisResult?.confidence ?? 0);
//   const displayConfidence = useMemo(() => (isNaN(confidence) ? 0 : Math.max(0, Math.min(100, confidence))), [confidence]);
//   const circleStroke = 364.4;
//   const circleDashoffset = useMemo(() => circleStroke - (displayConfidence / 100) * circleStroke, [displayConfidence]);

//   // Early return if analysis not started
//   if (!isAnalysisStarted) {
//     return (
//       <div className="bg-surface font-body text-on-surface antialiased min-h-screen flex items-center justify-center">
//         <div className="bg-white rounded-xl shadow-md p-8 text-center max-w-md">
//           <span className="material-symbols-outlined text-4xl text-secondary mb-4">info</span>
//           <h2 className="text-2xl font-bold mb-4">Loan Application</h2>
//           <p className="text-secondary mb-6">Ready to start your loan application analysis?</p>
//           <button
//             onClick={startAnalysis}
//             className="inline-block bg-primary text-white px-6 py-3 rounded-lg font-semibold hover:bg-primary-container transition-colors mr-4"
//           >
//             Start New Analysis
//           </button>
//           <Link to="/" className="inline-block bg-secondary text-on-secondary px-6 py-3 rounded-lg font-semibold hover:bg-secondary-container transition-colors">
//             Back to Home
//           </Link>
//         </div>
//       </div>
//     );
//   }

//   // Main Application return JSX
//   return (
//     <div className="min-h-screen bg-surface font-body text-on-surface antialiased">
//       <ApplicationNavbar onLogout={handleLogout} />
//       <ApplicationHeader />
//       <div className="max-w-6xl mx-auto p-6">
//         <Toast type={toast.type} message={toast.message} />

//         <form onSubmit={handleFormSubmit} className="bg-white rounded-xl shadow-md p-6 mb-8">
//           <h2 className="text-xl font-bold mb-4">Applicant Information</h2>
//           <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//             <FormField id="name" label="Full Name" value={formData.name} onChange={handleInputChange} error={formErrors.name} required />
//             <FormField id="email" label="Email Address" type="email" value={formData.email} onChange={handleInputChange} error={formErrors.email} required />
//             <FormField id="phone" label="Phone Number" value={formData.phone} onChange={handleInputChange} error={formErrors.phone} required />
//             <FormField id="employmentType" label="Employment Type" type="text" value={formData.employmentType} onChange={handleInputChange} error={formErrors.employmentType} />
//             <FormField id="employerName" label="Employer Name" type="text" value={formData.employerName} onChange={handleInputChange} error={formErrors.employerName} />
//             <FormField id="workExperience" label="Work Experience (Years)" type="number" value={formData.workExperience} onChange={handleInputChange} error={formErrors.workExperience} min={MIN_WORK_EXPERIENCE} />
//             <FormField id="income" label="Monthly Income" type="number" value={formData.income} onChange={handleInputChange} error={formErrors.income} min={0} />
//             <FormField id="existingDebt" label="Existing Debt" type="number" value={formData.existingDebt} onChange={handleInputChange} error={formErrors.existingDebt} min={0} />
//             <FormField id="creditScore" label="Credit Score" type="number" value={formData.creditScore} onChange={handleInputChange} error={formErrors.creditScore} min={MIN_CREDIT_SCORE} max={MAX_CREDIT_SCORE} />
//             <FormField id="loanAmount" label="Loan Amount" type="number" value={formData.loanAmount} onChange={handleInputChange} error={formErrors.loanAmount} min={0} />
//             <FormField id="loanTenure" label="Loan Tenure (Months)" type="number" value={formData.loanTenure} onChange={handleInputChange} error={formErrors.loanTenure} min={MIN_LOAN_TENURE} />
//           </div>
//           <div className="flex justify-end mt-6">
//             <button type="button" onClick={handleReset} className="mr-4 px-6 py-2 rounded-lg border border-gray-300 hover:bg-gray-50 transition">
//               Reset
//             </button>
//             <button type="submit" disabled={isSubmitting} className="px-6 py-2 rounded-lg bg-primary text-white hover:bg-primary-container transition">
//               {isSubmitting ? "Submitting..." : "Submit Application"}
//             </button>
//           </div>
//         </form>

//         {isSubmitted && analysisResult && (
//           <div className="bg-white rounded-xl shadow-md p-6 flex flex-col md:flex-row items-center md:items-start justify-between gap-6">
//             <div className="flex flex-col items-center md:items-start">
//               <h3 className="text-lg font-bold mb-2">Decision</h3>
//               <p className="text-on-surface">Status: <span className="font-semibold">{status}</span></p>
//               <p className="text-on-surface">Confidence: <span className="font-semibold">{displayConfidence.toFixed(1)}%</span></p>
//             </div>
//             <div className="relative w-40 h-40">
//               <svg className="w-full h-full rotate-[-90deg]" viewBox="0 0 120 120">
//                 <circle cx="60" cy="60" r="58" stroke="#e5e7eb" strokeWidth="4" fill="none" />
//                 <circle
//                   cx="60"
//                   cy="60"
//                   r="58"
//                   stroke="#3b82f6"
//                   strokeWidth="4"
//                   fill="none"
//                   strokeDasharray={circleStroke}
//                   strokeDashoffset={circleDashoffset}
//                   strokeLinecap="round"
//                 />
//               </svg>
//               <div className="absolute inset-0 flex items-center justify-center text-xl font-bold">{displayConfidence.toFixed(0)}%</div>
//             </div>
//           </div>
//         )}
//       </div>
//     </div>
//   );
// }


import { useState, useEffect, useCallback, useMemo } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useLoan } from "../context/LoanContext";
import ApplicationNavbar from "../components/ApplicationNavbar";
import ApplicationHeader from "../components/ApplicationHeader";
import SideBar from "../components/SideBar";

// Constants for validation
const PHONE_DIGITS = 10;
const MIN_LOAN_TENURE = 1;
const MIN_WORK_EXPERIENCE = 0;
const MIN_DEBT = 0;
const MIN_CREDIT_SCORE = 300;
const MAX_CREDIT_SCORE = 850;

const initialFormData = {
  name: "", email: "", phone: "", employmentType: "Salaried",
  employerName: "", workExperience: "", income: "", existingDebt: "",
  creditScore: "", loanAmount: "", loanPurpose: "Home", loanTenure: "",
};

const initialToast = { type: "", message: "" };

// --- UI COMPONENTS ---

function FormField({ id, label, type = "text", value, onChange, placeholder = "", error, required = false, ...props }) {
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium text-slate-700 mb-1">
        {label} {required && <span className="text-red-500">*</span>}
      </label>
      <input
        id={id} name={id} type={type} value={value} onChange={onChange}
        placeholder={placeholder} required={required}
        className={`w-full p-2.5 border rounded-lg transition-all focus:ring-2 focus:ring-blue-500 outline-none ${
          error ? "border-red-500 bg-red-50" : "border-slate-200 bg-white"
        }`}
        {...props}
      />
      {error && <p className="text-red-500 text-xs mt-1 font-medium">{error}</p>}
    </div>
  );
}

function Toast({ type, message }) {
  if (!message) return null;
  const styles = type === "success" 
    ? "bg-emerald-50 text-emerald-800 border-emerald-200" 
    : "bg-red-50 text-red-800 border-red-200";
  return (
    <div className={`rounded-xl px-4 py-3 mb-6 border shadow-sm flex items-center gap-3 ${styles}`}>
      <span className="material-symbols-outlined text-xl">{type === 'success' ? 'check_circle' : 'error'}</span>
      <p className="text-sm font-medium">{message}</p>
    </div>
  );
}

// --- MAIN APPLICATION COMPONENT ---

export default function Application({ setIsAuthenticated }) {
  const navigate = useNavigate();
  const { isAnalysisStarted, submitAnalysis, resetAnalysis, startAnalysis, result } = useLoan();

  const [formData, setFormData] = useState(initialFormData);
  const [formErrors, setFormErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [toast, setToast] = useState(initialToast);

  // Sync internal state with Context logic
  useEffect(() => {
    if (localStorage.getItem("pendingAnalysis") === "true") {
      localStorage.removeItem("pendingAnalysis");
      startAnalysis();
    }
  }, [startAnalysis]);

  const handleInputChange = useCallback((e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  }, []);

  const handleLogout = useCallback(() => {
    localStorage.removeItem("user");
    localStorage.removeItem("isLoggedIn");
    if (setIsAuthenticated) setIsAuthenticated(false);
    navigate("/login");
  }, [navigate, setIsAuthenticated]);

  const validateForm = () => {
    const errors = {};
    if (!formData.name.trim()) errors.name = "Full name is required";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) errors.email = "Valid email is required";
    if (formData.phone.replace(/\D/g, "").length !== PHONE_DIGITS) errors.phone = "10-digit phone required";
    if (Number(formData.creditScore) < MIN_CREDIT_SCORE || Number(formData.creditScore) > MAX_CREDIT_SCORE) {
        errors.creditScore = `Score must be ${MIN_CREDIT_SCORE}-${MAX_CREDIT_SCORE}`;
    }
    return errors;
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setToast(initialToast);
    const errors = validateForm();
    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      setToast({ type: "error", message: "Please correct the highlighted fields." });
      return;
    }

    setIsSubmitting(true);
    try {
      await submitAnalysis(formData);
      setIsSubmitted(true);
      setToast({ type: "success", message: "Analysis complete! View your results below." });
    } catch (err) {
      setToast({ type: "error", message: "Network error. Please try again." });
    } finally {
      setIsSubmitting(false);
    }
  };

  // UI Calculations
  const displayConfidence = Math.max(0, Math.min(100, result?.confidence || 0));
  const circleStroke = 364.4;
  const circleDashoffset = circleStroke - (displayConfidence / 100) * circleStroke;

  // --- RENDER START VIEW ---
  if (!isAnalysisStarted) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <div className="bg-white rounded-3xl shadow-xl p-10 text-center max-w-md w-full border border-slate-100">
          <div className="w-16 h-16 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-6">
             <span className="material-symbols-outlined text-4xl">account_balance_wallet</span>
          </div>
          <h2 className="text-3xl font-extrabold text-slate-900 mb-2">Loan Analysis</h2>
          <p className="text-slate-500 mb-8">Click below to begin your automated creditworthiness assessment.</p>
          <button onClick={startAnalysis} className="w-full bg-blue-600 text-white py-4 rounded-xl font-bold shadow-lg shadow-blue-200 hover:bg-blue-700 transition-all">
            Start New Analysis
          </button>
          <Link to="/" className="block mt-4 text-slate-400 hover:text-slate-600 font-medium">Cancel and return home</Link>
        </div>
      </div>
    );
  }

  // --- RENDER MAIN APPLICATION ---
  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      <div className="max-w-6xl mx-auto mt-6">

        <div className="max-w-6xl mx-auto mt-10">
          <Toast type={toast.type} message={toast.message} />

          {!isSubmitted ? (
            /* --- FORM SECTION --- */
            <section className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8">
              <h2 className="text-2xl font-bold text-slate-900 mb-8">Application Details</h2>
              <form onSubmit={handleFormSubmit} className="space-y-10">
                
                {/* Personal Information */}
                <div>
                  <h3 className="text-sm font-bold text-blue-600 uppercase tracking-widest mb-4">Personal Details</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    <FormField id="name" label="Full Name" value={formData.name} onChange={handleInputChange} placeholder="John Doe" required error={formErrors.name} />
                    <FormField id="email" label="Email" type="email" value={formData.email} onChange={handleInputChange} placeholder="john@company.com" required error={formErrors.email} />
                    <FormField id="phone" label="Phone" type="tel" value={formData.phone} onChange={handleInputChange} placeholder="1234567890" required error={formErrors.phone} />
                  </div>
                </div>

                {/* Financial Details */}
                <div>
                  <h3 className="text-sm font-bold text-blue-600 uppercase tracking-widest mb-4">Financial Markers</h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <FormField id="income" label="Monthly Income ($)" type="number" value={formData.income} onChange={handleInputChange} required />
                    <FormField id="creditScore" label="Credit Score" type="number" value={formData.creditScore} onChange={handleInputChange} required error={formErrors.creditScore} />
                    <FormField id="loanAmount" label="Requested Amount" type="number" value={formData.loanAmount} onChange={handleInputChange} required />
                  </div>
                </div>

                <div className="pt-6 border-t border-slate-100 flex gap-4">
                  <button type="submit" disabled={isSubmitting} className="bg-blue-600 text-white px-10 py-3.5 rounded-xl font-bold hover:bg-blue-700 disabled:opacity-50 transition-all shadow-lg shadow-blue-100">
                    {isSubmitting ? "Running AI Engine..." : "Analyze Application"}
                  </button>
                  <button type="button" onClick={() => setFormData(initialFormData)} className="px-6 py-3 text-slate-500 font-semibold hover:bg-slate-50 rounded-xl transition">
                    Reset
                  </button>
                </div>
              </form>
            </section>
          ) : (
            /* --- RESULT DASHBOARD SECTION --- */
            <div className="grid grid-cols-12 gap-8 items-start animate-in fade-in duration-500">
              
              {/* Left Column: Decision Summary */}
              <div className="col-span-12 lg:col-span-8 space-y-6">
                <div className="bg-white rounded-3xl p-8 shadow-sm border border-slate-100">
                  <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                    <div>
                      <span className="px-3 py-1 bg-blue-50 text-blue-600 font-bold text-[10px] tracking-widest uppercase rounded-full">LendFlow Analysis</span>
                      <h3 className="text-4xl font-black text-slate-900 mt-4 tracking-tight">
                        {result?.status === 'Approved' ? 'Full Approval' : result?.status === 'Pending' ? 'Conditional' : 'Rejected'}
                      </h3>
                      <p className="text-slate-500 mt-2 max-w-sm">Our AI analyzed 124 data points to reach this decision with high certainty.</p>
                    </div>

                    {/* Circular Chart */}
                    <div className="relative w-32 h-32 flex items-center justify-center shrink-0">
                      <svg className="absolute inset-0 w-full h-full -rotate-90">
                        <circle cx="64" cy="64" r="58" fill="transparent" stroke="#F1F5F9" strokeWidth="10" />
                        <circle cx="64" cy="64" r="58" fill="transparent" stroke="#2563EB" strokeWidth="10" 
                          strokeDasharray={circleStroke} strokeDashoffset={circleDashoffset} strokeLinecap="round" 
                        />
                      </svg>
                      <div className="text-center">
                        <span className="block font-bold text-2xl text-slate-900 leading-none">{displayConfidence}%</span>
                        <span className="text-[10px] text-slate-400 font-bold uppercase tracking-tighter">Certainty</span>
                      </div>
                    </div>
                  </div>

                  <hr className="my-10 border-slate-100" />

                  {/* Factor Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                    <section>
                      <h4 className="flex items-center gap-2 font-bold text-slate-900 mb-4">
                        <span className="material-symbols-outlined text-emerald-500">check_circle</span> Positive Factors
                      </h4>
                      <div className="space-y-4">
                        <div className="p-4 bg-slate-50 rounded-xl border border-slate-100">
                           <div className="flex justify-between items-center mb-1">
                             <span className="text-xs font-bold text-slate-700">Income Stability</span>
                             <span className="text-[9px] px-2 py-0.5 bg-emerald-100 text-emerald-700 font-bold rounded">HIGH</span>
                           </div>
                           <p className="text-xs text-slate-500">Monthly deposits exceed the 3x threshold consistently.</p>
                        </div>
                      </div>
                    </section>

                    <section>
                      <h4 className="flex items-center gap-2 font-bold text-slate-900 mb-4">
                        <span className="material-symbols-outlined text-amber-500">warning</span> Improvement Areas
                      </h4>
                      <div className="space-y-4">
                        <div className="p-4 bg-slate-50 rounded-xl border border-slate-100">
                           <div className="flex justify-between items-center mb-1">
                             <span className="text-xs font-bold text-slate-700">Credit Utilization</span>
                             <span className="text-[9px] px-2 py-0.5 bg-amber-100 text-amber-700 font-bold rounded">MEDIUM</span>
                           </div>
                           <p className="text-xs text-slate-500">Usage at 62% is slightly above the enterprise benchmark.</p>
                        </div>
                      </div>
                    </section>
                  </div>
                </div>
                
                <button onClick={() => { resetAnalysis(); setIsSubmitted(false); }} className="text-sm font-bold text-blue-600 hover:underline">
                   ← Start another application analysis
                </button>
              </div>

              {/* Right Column: "What's Next" sidebar */}
                  {/* Right Column: "What's Next" sidebar - Original Greenish/Teal Theme */}
          <div className="col-span-12 lg:col-span-4 sticky top-10">
            <div className="bg-[#004D40] rounded-3xl p-8 text-white shadow-xl shadow-emerald-900/10 relative overflow-hidden">
              {/* Subtle decorative glow */}
              <div className="absolute -top-10 -right-10 w-40 h-40 bg-emerald-500/10 blur-3xl rounded-full"></div>
              
              <div className="relative z-10">
                <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
                  <span className="material-symbols-outlined text-emerald-400">auto_awesome</span>
                  Recommendations
                </h3>
                
                <div className="space-y-6">
                  <div className="flex gap-4 items-start">
                    <div className="w-8 h-8 rounded-lg bg-[#00695C] flex items-center justify-center shrink-0 text-xs font-bold border border-emerald-700/50">1</div>
                    <p className="text-sm text-emerald-50/80 leading-relaxed">
                      Consolidate high-interest debt to lower your <span className="text-emerald-300 font-semibold">DTI ratio</span>.
                    </p>
                  </div>
                  
                  <div className="flex gap-4 items-start">
                    <div className="w-8 h-8 rounded-lg bg-[#00695C] flex items-center justify-center shrink-0 text-xs font-bold border border-emerald-700/50">2</div>
                    <p className="text-sm text-emerald-50/80 leading-relaxed">
                      Verify additional liquid assets for a <span className="text-emerald-300 font-semibold">score boost</span>.
                    </p>
                  </div>
      </div>

      {/* --- THE GREEN DOWNLOAD BUTTON --- */}
      <button 
        className="w-full mt-10 bg-[#00BFA5] text-white py-4 rounded-xl font-bold hover:bg-[#1DE9B6] hover:scale-[1.02] active:scale-[0.98] transition-all shadow-lg shadow-emerald-900/20 flex items-center justify-center gap-2"
      >
        <span className="material-symbols-outlined">picture_as_pdf</span>
        Download PDF Report
      </button>
      
      <p className="text-[10px] text-emerald-200/40 text-center mt-4 uppercase tracking-widest font-medium">
        LendFlow AI Analysis System
      </p>
    </div>
  </div>
</div>

            </div>
          )}
        </div>
      </div>
    </div>
  );
}

