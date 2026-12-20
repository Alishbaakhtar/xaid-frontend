import React, { useState } from "react";
import { motion } from "framer-motion";

const API_BASE_URL = process.env.REACT_APP_API_URL || "http://localhost:5000";

const SYMPTOM_OPTIONS = [
  "Fever",
  "Unexplained Weight Loss",
  "Night Sweats",
  "Persistent Cough",
  "Fatigue",
  "Swollen Lymph Nodes",
  "Skin Rash",
  "Chronic Diarrhea",
];

const CHRONIC_DISEASE_OPTIONS = [
  "Tuberculosis",
  "Diabetes",
  "Hypertension",
  "Hepatitis B / C",
  "Asthma",
];

const RISK_FACTOR_OPTIONS = [
  "Unprotected Sexual Contact",
  "Multiple Sexual Partners",
  "Blood Transfusion History",
  "Needle Sharing / IV Drug Use",
  "Occupational Exposure",
  "Perinatal / Mother-to-Child",
];

const MAX_FILE_BYTES = 5 * 1024 * 1024; // 5 MB (BR-4)
const ALLOWED_MIME_TYPES = new Set([
  "application/pdf",
  "image/jpeg",
  "image/png",
]);

function generatePatientId() {
  const randomDigits = Math.floor(1000 + Math.random() * 9000);
  return `XAID-${randomDigits}`;
}

export default function PatientDataEntry({
  onNavigate,
  onPatientCreated,
  doctorId = null,
  doctorName = "",
}) {
  const [patientId, setPatientId] = useState(generatePatientId);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [age, setAge] = useState("");
  const [gender, setGender] = useState("");
  const [occupation, setOccupation] = useState("");

  const [selectedSymptoms, setSelectedSymptoms] = useState([]);
  const [otherSymptoms, setOtherSymptoms] = useState("");

  const [chronicDiseases, setChronicDiseases] = useState([]);
  const [currentMedication, setCurrentMedication] = useState("");
  const [additionalHistory, setAdditionalHistory] = useState("");
  const [riskFactors, setRiskFactors] = useState([]);

  const [labReportFile, setLabReportFile] = useState(null);
  const [isDragging, setIsDragging] = useState(false);

  const [fieldErrors, setFieldErrors] = useState({});
  const [statusMessage, setStatusMessage] = useState(null); // { type: 'success' | 'error', text: string }
  const [submitting, setSubmitting] = useState(false);

  const toggleArrayItem = (setter, value) => {
    setter((prev) =>
      prev.includes(value) ? prev.filter((item) => item !== value) : [...prev, value]
    );
  };

  const validateLabFile = (file) => {
    if (!file) return null;
    if (!ALLOWED_MIME_TYPES.has(file.type)) {
      return "Unsupported file format. Please upload a PDF, JPG, or PNG file.";
    }
    if (file.size > MAX_FILE_BYTES) {
      return "File size exceeds the 5 MB limit.";
    }
    return null;
  };

  const handleFileChange = (file) => {
    if (!file) {
      setLabReportFile(null);
      setFieldErrors((prev) => ({ ...prev, labReport: undefined }));
      return;
    }
    const fileError = validateLabFile(file);
    if (fileError) {
      setLabReportFile(null);
      setFieldErrors((prev) => ({ ...prev, labReport: fileError }));
      return;
    }
    setLabReportFile(file);
    setFieldErrors((prev) => ({ ...prev, labReport: undefined }));
  };

  const validateForm = () => {
    const errors = {};
    const numericAge = Number(age);

    const trimmedEmail = email.trim();
    if (trimmedEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      errors.email = "Please enter a valid patient email address.";
    }

    if (age === "" || Number.isNaN(numericAge) || numericAge < 0 || numericAge > 130) {
      errors.age = "Please enter a valid age between 0 and 130.";
    }

    if (!gender.trim()) {
      errors.gender = "Please select the patient's gender.";
    }

    const hasSymptom =
      selectedSymptoms.length > 0 || otherSymptoms.trim().length > 0;
    if (!hasSymptom) {
      errors.symptoms =
        "Select at least one symptom or enter additional symptoms.";
    }

    if (labReportFile) {
      const fileErr = validateLabFile(labReportFile);
      if (fileErr) errors.labReport = fileErr;
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const resetForm = () => {
    setPatientId(generatePatientId());
    setName("");
    setEmail("");
    setAge("");
    setGender("");
    setOccupation("");
    setSelectedSymptoms([]);
    setOtherSymptoms("");
    setChronicDiseases([]);
    setCurrentMedication("");
    setAdditionalHistory("");
    setRiskFactors([]);
    setLabReportFile(null);
    setFieldErrors({});
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatusMessage(null);

    if (!validateForm()) {
      setStatusMessage({
        type: "error",
        text: "Please fix the highlighted fields before submitting.",
      });
      return;
    }

    try {
      setSubmitting(true);

      const normalizedEmail = email.trim().toLowerCase();
      const formData = new FormData();
      formData.append("patientId", patientId.trim() || generatePatientId());
      formData.append("name", name.trim());
      if (normalizedEmail) {
        formData.append("email", normalizedEmail);
      }
      formData.append("age", String(Number(age)));
      formData.append("gender", gender.trim());
      formData.append("occupation", occupation.trim());
      formData.append("symptoms", JSON.stringify(selectedSymptoms));
      formData.append("otherSymptoms", otherSymptoms.trim());
      formData.append(
        "medicalHistory",
        JSON.stringify({
          chronicDiseases,
          currentMedication: currentMedication.trim(),
          additionalHistory: additionalHistory.trim(),
        })
      );
      formData.append("riskFactors", JSON.stringify(riskFactors));

      if (doctorId) {
        formData.append("doctorId", doctorId);
      }
      if (doctorName && String(doctorName).trim()) {
        formData.append("doctorName", String(doctorName).trim());
      }

      if (labReportFile) {
        formData.append("labReport", labReportFile);
      }

      const response = await fetch(`${API_BASE_URL}/api/patients`, {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Failed to save patient record.");
      }

      setStatusMessage({
        type: "success",
        text: `Patient ${data.patient?.patientId || patientId} saved to database successfully.`,
      });

      if (typeof onPatientCreated === "function") {
        await onPatientCreated(data.patient);
      }

      resetForm();
    } catch (err) {
      setStatusMessage({
        type: "error",
        text: err.message || "Network error while saving patient data.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className="space-y-5"
    >
      {/* Header Card */}
      <div className="bg-white border border-[#c5d7f2] rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4 shadow-xs">
        <div>
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#eef5ff] text-[#084298] border border-[#c5d7f2]">
            Module M-1 • Patient Data Entry
          </span>
          <h2 className="text-xl font-bold text-[#253b8b] mt-1.5">
            New Patient Clinical Assessment Entry
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Enter patient demographics, clinical symptoms, medical history, risk
            factors, and an optional lab report.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={resetForm}
            className="text-sm font-medium px-3.5 py-2 rounded-xl bg-[#f4f8fc] hover:bg-[#eef5ff] text-slate-700 border border-[#dbe4f0] transition cursor-pointer"
          >
            Clear Form
          </button>

          {typeof onNavigate === "function" && (
            <button
              type="button"
              onClick={() => onNavigate("dashboard")}
              className="text-sm font-semibold px-4 py-2 rounded-xl bg-[#eef5ff] hover:bg-[#dbeafe] text-[#084298] border border-[#c5d7f2] transition cursor-pointer"
            >
              Back to Dashboard
            </button>
          )}
        </div>
      </div>

      {/* Clinical Decision-Support Notice */}
      <div className="bg-[#eef5ff] border border-[#c5d7f2] rounded-xl px-4 py-3 text-xs text-[#084298]">
        <strong>Decision Support Notice:</strong> Patient information entered here is
        stored for clinical decision support and analysis—it does not replace
        professional medical diagnosis or clinical judgement.
      </div>

      {/* Status Banner */}
      {statusMessage && (
        <div
          className={`rounded-xl px-4 py-3 text-sm font-medium border flex items-center justify-between gap-3 ${
            statusMessage.type === "success"
              ? "bg-emerald-50 text-emerald-800 border-emerald-200"
              : "bg-rose-50 text-rose-800 border-rose-200"
          }`}
        >
          <span>{statusMessage.text}</span>
          {statusMessage.type === "success" && typeof onNavigate === "function" && (
            <button
              type="button"
              onClick={() => onNavigate("dashboard")}
              className="text-xs font-bold underline shrink-0 cursor-pointer"
            >
              View on Dashboard →
            </button>
          )}
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        {/* Section 1: Personal Information */}
        <section className="bg-white border border-[#c5d7f2] rounded-2xl p-5 shadow-xs">
          <div className="mb-4">
            <h3 className="text-sm font-bold text-[#253b8b]">
              1. Patient Personal Information
            </h3>
            <p className="text-xs text-slate-500">
              Age and gender are required fields. Include email to link the
              report to a verified Patient Portal account.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-4">
            <div>
              <label
                htmlFor="patientId"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Patient ID
              </label>
              <input
                id="patientId"
                type="text"
                value={patientId}
                onChange={(e) => setPatientId(e.target.value)}
                placeholder="XAID-1001"
                className="w-full text-sm bg-[#f4f8fc] border border-[#dbe4f0] rounded-xl px-3.5 py-2.5 text-slate-800 focus:outline-none focus:bg-white focus:border-[#0b5ed7]"
              />
            </div>

            <div>
              <label
                htmlFor="patientName"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Full Name
              </label>
              <input
                id="patientName"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Ayesha Tariq"
                className="w-full text-sm bg-[#f4f8fc] border border-[#dbe4f0] rounded-xl px-3.5 py-2.5 text-slate-800 focus:outline-none focus:bg-white focus:border-[#0b5ed7]"
              />
            </div>

            <div>
              <label
                htmlFor="patientEmail"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Patient Email
              </label>
              <input
                id="patientEmail"
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (fieldErrors.email) {
                    setFieldErrors((prev) => ({ ...prev, email: undefined }));
                  }
                }}
                placeholder="e.g. patient@example.com"
                className={`w-full text-sm bg-[#f4f8fc] border rounded-xl px-3.5 py-2.5 text-slate-800 focus:outline-none focus:bg-white ${
                  fieldErrors.email
                    ? "border-rose-400"
                    : "border-[#dbe4f0] focus:border-[#0b5ed7]"
                }`}
              />
              {fieldErrors.email && (
                <p className="text-xs text-rose-600 mt-1">{fieldErrors.email}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="patientAge"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Age <span className="text-rose-600">*</span>
              </label>
              <input
                id="patientAge"
                type="number"
                min="0"
                max="130"
                value={age}
                onChange={(e) => {
                  setAge(e.target.value);
                  if (fieldErrors.age) {
                    setFieldErrors((prev) => ({ ...prev, age: undefined }));
                  }
                }}
                placeholder="e.g. 28"
                className={`w-full text-sm bg-[#f4f8fc] border rounded-xl px-3.5 py-2.5 text-slate-800 focus:outline-none focus:bg-white ${
                  fieldErrors.age
                    ? "border-rose-400"
                    : "border-[#dbe4f0] focus:border-[#0b5ed7]"
                }`}
              />
              {fieldErrors.age && (
                <p className="text-xs text-rose-600 mt-1">{fieldErrors.age}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="patientGender"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Gender <span className="text-rose-600">*</span>
              </label>
              <select
                id="patientGender"
                value={gender}
                onChange={(e) => {
                  setGender(e.target.value);
                  if (fieldErrors.gender) {
                    setFieldErrors((prev) => ({ ...prev, gender: undefined }));
                  }
                }}
                className={`w-full text-sm bg-[#f4f8fc] border rounded-xl px-3.5 py-2.5 text-slate-800 focus:outline-none focus:bg-white ${
                  fieldErrors.gender
                    ? "border-rose-400"
                    : "border-[#dbe4f0] focus:border-[#0b5ed7]"
                }`}
              >
                <option value="">Select gender</option>
                <option value="Female">Female</option>
                <option value="Male">Male</option>
                <option value="Other">Other</option>
              </select>
              {fieldErrors.gender && (
                <p className="text-xs text-rose-600 mt-1">{fieldErrors.gender}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="patientOccupation"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Occupation
              </label>
              <input
                id="patientOccupation"
                type="text"
                value={occupation}
                onChange={(e) => setOccupation(e.target.value)}
                placeholder="e.g. Teacher"
                className="w-full text-sm bg-[#f4f8fc] border border-[#dbe4f0] rounded-xl px-3.5 py-2.5 text-slate-800 focus:outline-none focus:bg-white focus:border-[#0b5ed7]"
              />
            </div>
          </div>
        </section>

        {/* Section 2: Presenting Symptoms */}
        <section className="bg-white border border-[#c5d7f2] rounded-2xl p-5 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <div>
              <h3 className="text-sm font-bold text-[#253b8b]">
                2. Presenting Symptoms <span className="text-rose-600">*</span>
              </h3>
              <p className="text-xs text-slate-500">
                Select all applicable symptoms or enter additional symptoms below.
              </p>
            </div>
            <span className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-[#eef5ff] text-[#084298]">
              {selectedSymptoms.length} selected
            </span>
          </div>

          <div className="flex flex-wrap gap-2.5 mb-4">
            {SYMPTOM_OPTIONS.map((symptom) => {
              const active = selectedSymptoms.includes(symptom);
              return (
                <button
                  key={symptom}
                  type="button"
                  onClick={() => {
                    toggleArrayItem(setSelectedSymptoms, symptom);
                    if (fieldErrors.symptoms) {
                      setFieldErrors((prev) => ({ ...prev, symptoms: undefined }));
                    }
                  }}
                  className={`text-xs font-semibold px-3.5 py-2 rounded-xl border transition cursor-pointer ${
                    active
                      ? "bg-[#0b5ed7] text-white border-[#0b5ed7] shadow-2xs"
                      : "bg-[#f4f8fc] text-slate-700 border-[#dbe4f0] hover:bg-[#eef5ff] hover:border-[#c5d7f2]"
                  }`}
                >
                  {active ? `✓ ${symptom}` : symptom}
                </button>
              );
            })}
          </div>

          <div>
            <label
              htmlFor="otherSymptoms"
              className="block text-xs font-semibold text-slate-700 mb-1.5"
            >
              Other Symptoms
            </label>
            <input
              id="otherSymptoms"
              type="text"
              value={otherSymptoms}
              onChange={(e) => {
                setOtherSymptoms(e.target.value);
                if (fieldErrors.symptoms) {
                  setFieldErrors((prev) => ({ ...prev, symptoms: undefined }));
                }
              }}
              placeholder="Enter any additional symptoms not listed above..."
              className="w-full text-sm bg-[#f4f8fc] border border-[#dbe4f0] rounded-xl px-3.5 py-2.5 text-slate-800 focus:outline-none focus:bg-white focus:border-[#0b5ed7]"
            />
            {fieldErrors.symptoms && (
              <p className="text-xs text-rose-600 mt-1">{fieldErrors.symptoms}</p>
            )}
          </div>
        </section>

        {/* Section 3: Medical History & Risk Factors */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <section className="bg-white border border-[#c5d7f2] rounded-2xl p-5 shadow-xs space-y-4">
            <div>
              <h3 className="text-sm font-bold text-[#253b8b]">
                3. Medical History
              </h3>
              <p className="text-xs text-slate-500">
                Existing conditions, medications, and relevant clinical notes.
              </p>
            </div>

            <div>
              <span className="block text-xs font-semibold text-slate-700 mb-2">
                Chronic Conditions
              </span>
              <div className="flex flex-wrap gap-2">
                {CHRONIC_DISEASE_OPTIONS.map((condition) => {
                  const active = chronicDiseases.includes(condition);
                  return (
                    <button
                      key={condition}
                      type="button"
                      onClick={() =>
                        toggleArrayItem(setChronicDiseases, condition)
                      }
                      className={`text-xs font-medium px-3 py-1.5 rounded-lg border transition cursor-pointer ${
                        active
                          ? "bg-[#eef5ff] text-[#084298] border-[#0b5ed7] font-semibold"
                          : "bg-[#f4f8fc] text-slate-600 border-[#dbe4f0] hover:bg-[#eef5ff]"
                      }`}
                    >
                      {active ? `✓ ${condition}` : condition}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label
                htmlFor="currentMedication"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Current Medication
              </label>
              <input
                id="currentMedication"
                type="text"
                value={currentMedication}
                onChange={(e) => setCurrentMedication(e.target.value)}
                placeholder="e.g. None, antibiotics, antihypertensives..."
                className="w-full text-sm bg-[#f4f8fc] border border-[#dbe4f0] rounded-xl px-3.5 py-2.5 text-slate-800 focus:outline-none focus:bg-white focus:border-[#0b5ed7]"
              />
            </div>

            <div>
              <label
                htmlFor="additionalHistory"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Additional Medical Notes
              </label>
              <textarea
                id="additionalHistory"
                rows={2}
                value={additionalHistory}
                onChange={(e) => setAdditionalHistory(e.target.value)}
                placeholder="Past hospitalizations, recurring infections, or clinical notes..."
                className="w-full text-sm bg-[#f4f8fc] border border-[#dbe4f0] rounded-xl px-3.5 py-2.5 text-slate-800 focus:outline-none focus:bg-white focus:border-[#0b5ed7]"
              />
            </div>
          </section>

          <section className="bg-white border border-[#c5d7f2] rounded-2xl p-5 shadow-xs flex flex-col justify-between space-y-4">
            <div className="space-y-4">
              <div>
                <h3 className="text-sm font-bold text-[#253b8b]">
                  4. Risk Factors
                </h3>
                <p className="text-xs text-slate-500">
                  Select any applicable risk indicators for the assessment.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {RISK_FACTOR_OPTIONS.map((factor) => {
                  const active = riskFactors.includes(factor);
                  return (
                    <label
                      key={factor}
                      className={`flex items-center gap-2.5 p-3 rounded-xl border text-xs font-medium cursor-pointer transition ${
                        active
                          ? "bg-[#eef5ff] border-[#0b5ed7] text-[#084298]"
                          : "bg-[#f4f8fc] border-[#dbe4f0] text-slate-700 hover:bg-[#eef5ff]/60"
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={active}
                        onChange={() => toggleArrayItem(setRiskFactors, factor)}
                        className="accent-[#0b5ed7] rounded"
                      />
                      <span>{factor}</span>
                    </label>
                  );
                })}
              </div>
            </div>

            {/* Section 5: Optional Lab Report Upload */}
            <div className="pt-2 border-t border-[#dbe4f0]">
              <div className="flex items-center justify-between mb-2">
                <label className="text-xs font-bold text-[#253b8b]">
                  5. Optional Laboratory Report
                </label>
                <span className="text-[11px] text-slate-500">
                  PDF, JPG, PNG • Max 5 MB
                </span>
              </div>

              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setIsDragging(false);
                  const droppedFile = e.dataTransfer.files?.[0];
                  if (droppedFile) handleFileChange(droppedFile);
                }}
                className={`border-2 border-dashed rounded-xl p-4 text-center transition ${
                  isDragging
                    ? "border-[#0b5ed7] bg-[#eef5ff]"
                    : "border-[#c5d7f2] bg-[#f4f8fc]"
                }`}
              >
                {labReportFile ? (
                  <div className="flex items-center justify-between gap-3 text-left">
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-[#253b8b] truncate">
                        {labReportFile.name}
                      </p>
                      <p className="text-[11px] text-slate-500">
                        {(labReportFile.size / (1024 * 1024)).toFixed(2)} MB
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleFileChange(null)}
                      className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-rose-50 text-rose-700 border border-rose-200 hover:bg-rose-100 cursor-pointer shrink-0"
                    >
                      Remove
                    </button>
                  </div>
                ) : (
                  <div className="space-y-1.5">
                    <p className="text-xs text-slate-600">
                      Drag & drop a lab report here, or{" "}
                      <label className="text-[#0b5ed7] font-semibold underline cursor-pointer">
                        browse file
                        <input
                          type="file"
                          accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
                          onChange={(e) => handleFileChange(e.target.files?.[0])}
                          className="hidden"
                        />
                      </label>
                    </p>
                    <p className="text-[11px] text-slate-400">
                      Optional — you can submit without attaching a report.
                    </p>
                  </div>
                )}
              </div>

              {fieldErrors.labReport && (
                <p className="text-xs text-rose-600 mt-1.5">
                  {fieldErrors.labReport}
                </p>
              )}
            </div>
          </section>
        </div>

        {/* Submit Bar */}
        <div className="bg-white border border-[#c5d7f2] rounded-2xl px-5 py-4 flex flex-wrap items-center justify-between gap-3 shadow-xs">
          <p className="text-xs text-slate-500">
            Saving stores the patient record in MongoDB and updates your
            dashboard counts.
          </p>

          <button
            type="submit"
            disabled={submitting}
            className="text-sm font-semibold px-6 py-2.5 rounded-xl bg-[#0b5ed7] hover:bg-[#084298] disabled:opacity-60 text-white shadow-xs transition cursor-pointer"
          >
            {submitting ? "Saving Patient..." : "Save Patient Record"}
          </button>
        </div>
      </form>
    </motion.div>
  );
}