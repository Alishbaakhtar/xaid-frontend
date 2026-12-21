import React, { useEffect, useMemo, useState } from "react";

const DAYS_OF_WEEK = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];

const ERROR_DISMISS_MS = 6000;
const STATUS_DISMISS_MS = 4000;

function isValidTime(value) {
  return /^([01]\d|2[0-3]):([0-5]\d)$/.test(String(value || "").trim());
}

function extractAvailabilitySlots(data) {
  if (Array.isArray(data?.availabilitySchedule)) return data.availabilitySchedule;
  if (Array.isArray(data?.doctor?.availabilitySchedule)) {
    return data.doctor.availabilitySchedule;
  }
  if (Array.isArray(data?.slots)) return data.slots;
  if (Array.isArray(data?.schedule)) return data.schedule;
  return [];
}

function normalizeDay(dayValue) {
  const normalized = String(dayValue || "").trim().toLowerCase();
  return DAYS_OF_WEEK.find((d) => d.toLowerCase() === normalized) || "";
}

export default function DoctorScheduleManager({
  currentUser,
  apiBaseUrl = process.env.REACT_APP_API_URL || "http://localhost:5000",
}) {
  const [slots, setSlots] = useState([]);
  const [approvalStatus, setApprovalStatus] = useState(
    currentUser?.doctorApprovalStatus || "approved"
  );
  const [rejectionReason, setRejectionReason] = useState(
    currentUser?.rejectionReason || ""
  );
  const [day, setDay] = useState("Monday");
  const [startTime, setStartTime] = useState("09:00");
  const [endTime, setEndTime] = useState("13:00");
  const [note, setNote] = useState("");
  const [editingSlotId, setEditingSlotId] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [statusMessage, setStatusMessage] = useState("");

  const userEmail = String(currentUser?.email || "").trim().toLowerCase();
  const userName = String(currentUser?.username || "").trim().toLowerCase();
  const userToken = currentUser?.token || "";

  const doctorHeaders = useMemo(() => {
    const headers = { "Content-Type": "application/json" };
    if (userEmail) headers["x-user-email"] = userEmail;
    if (userName) headers["x-user-username"] = userName;
    if (userToken) {
      headers.Authorization = `Bearer ${userToken}`;
    }
    return headers;
  }, [userEmail, userName, userToken]);

  const loadSchedule = async () => {
    if (!userEmail && !userName && !userToken) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError("");
    try {
      const res = await fetch(`${apiBaseUrl}/api/doctor/schedule`, {
        headers: doctorHeaders,
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        if (data.code === "DOCTOR_NOT_APPROVED") {
          setApprovalStatus(data.doctorApprovalStatus || "pending");
          setRejectionReason(data.rejectionReason || "");
        }
        throw new Error(data.message || "Failed to load availability schedule.");
      }

      setSlots(extractAvailabilitySlots(data));
      if (data.doctorApprovalStatus) {
        setApprovalStatus(data.doctorApprovalStatus);
      }
      if (typeof data.rejectionReason === "string") {
        setRejectionReason(data.rejectionReason);
      }
    } catch (err) {
      setError(err?.message || "Could not load schedule.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSchedule();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [apiBaseUrl, userEmail, userName, userToken]);

  // Auto-dismiss validation/error alerts so they do not linger
  useEffect(() => {
    if (!error) return;
    const timer = setTimeout(() => setError(""), ERROR_DISMISS_MS);
    return () => clearTimeout(timer);
  }, [error]);

  // Auto-dismiss status/confirmation banners
  useEffect(() => {
    if (!statusMessage) return;
    const timer = setTimeout(() => setStatusMessage(""), STATUS_DISMISS_MS);
    return () => clearTimeout(timer);
  }, [statusMessage]);

  const resetForm = () => {
    setEditingSlotId("");
    setDay("Monday");
    setStartTime("09:00");
    setEndTime("13:00");
    setNote("");
  };

  const handleEditSlot = (slot) => {
    setEditingSlotId(slot._id || "");
    setDay(normalizeDay(slot.day) || "Monday");
    setStartTime(slot.startTime || "09:00");
    setEndTime(slot.endTime || "13:00");
    setNote(slot.note || "");
    setError("");
    setStatusMessage("");
  };

  const handleSubmitSlot = async (e) => {
    e.preventDefault();
    setError("");
    setStatusMessage("");

    if (!isValidTime(startTime) || !isValidTime(endTime)) {
      setError("Use valid 24-hour HH:MM times (e.g., 09:00 to 13:00).");
      return;
    }
    if (startTime >= endTime) {
      setError("End time must be later than start time.");
      return;
    }

    setSaving(true);
    try {
      const url = editingSlotId
        ? `${apiBaseUrl}/api/doctor/schedule/${editingSlotId}`
        : `${apiBaseUrl}/api/doctor/schedule`;
      const method = editingSlotId ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: doctorHeaders,
        body: JSON.stringify({
          day,
          startTime: startTime.trim(),
          endTime: endTime.trim(),
          note: note.trim(),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.message || "Failed to save availability slot.");
      }

      const extracted = extractAvailabilitySlots(data);
      if (extracted.length > 0 || Array.isArray(data?.availabilitySchedule)) {
        setSlots(extracted);
      } else {
        await loadSchedule();
      }
      setStatusMessage(
        data.message ||
          (editingSlotId ? "Availability slot updated." : "Availability slot added.")
      );
      resetForm();
    } catch (err) {
      setError(err?.message || "Failed to save availability slot.");
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteSlot = async (slotId) => {
    if (!slotId) return;
    setSaving(true);
    setError("");
    setStatusMessage("");
    try {
      const res = await fetch(`${apiBaseUrl}/api/doctor/schedule/${slotId}`, {
        method: "DELETE",
        headers: doctorHeaders,
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.message || "Failed to remove availability slot.");
      }

      const extracted = extractAvailabilitySlots(data);
      if (extracted.length > 0 || Array.isArray(data?.availabilitySchedule)) {
        setSlots(extracted);
      } else {
        await loadSchedule();
      }
      if (editingSlotId === slotId) resetForm();
      setStatusMessage(data.message || "Availability slot removed.");
    } catch (err) {
      setError(err?.message || "Failed to remove availability slot.");
    } finally {
      setSaving(false);
    }
  };

  const groupedSlots = useMemo(() => {
    const map = {};
    DAYS_OF_WEEK.forEach((d) => {
      map[d] = [];
    });
    slots.forEach((slot) => {
      const matchedDay = normalizeDay(slot?.day);
      if (matchedDay) {
        map[matchedDay].push(slot);
      }
    });
    return map;
  }, [slots]);

  return (
    <div className="space-y-6">
      <div className="rounded-2xl bg-white border border-[#c5d7f2] p-5 shadow-2xs flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-[#111c44]">
            Doctor Availability Schedule
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Manage your weekly consultation slots. Admins can view these slots read-only.
          </p>
        </div>

        <button
          type="button"
          onClick={loadSchedule}
          disabled={loading}
          className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-white border border-[#c5d7f2] text-[#253b8b] hover:bg-[#f5f9ff] cursor-pointer"
        >
          {loading ? "Refreshing..." : "Refresh"}
        </button>
      </div>

      {approvalStatus !== "approved" && (
        <div
          role="alert"
          className="rounded-2xl bg-amber-50 border border-amber-300 p-4 text-sm text-amber-900 space-y-1"
        >
          <div className="font-bold">
            Schedule editing is{" "}
            {approvalStatus === "rejected" ? "unavailable" : "pending approval"}.
          </div>
          <p className="text-xs">
            {approvalStatus === "rejected"
              ? `Your doctor registration was rejected${
                  rejectionReason ? `: ${rejectionReason}` : "."
                }`
              : "An administrator must approve your doctor account before you can publish availability slots."}
          </p>
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="rounded-xl bg-red-50 border border-red-300 px-4 py-3 text-sm font-semibold text-red-700 flex items-center justify-between gap-3"
        >
          <span>{error}</span>
          <button
            type="button"
            onClick={() => setError("")}
            aria-label="Dismiss error"
            className="text-xs underline hover:no-underline cursor-pointer shrink-0"
          >
            Dismiss
          </button>
        </div>
      )}

      {statusMessage && (
        <div
          role="status"
          className="rounded-xl bg-emerald-50 border border-emerald-300 px-4 py-3 text-sm font-semibold text-emerald-700 flex items-center justify-between gap-3"
        >
          <span>{statusMessage}</span>
          <button
            type="button"
            onClick={() => setStatusMessage("")}
            aria-label="Dismiss notice"
            className="text-xs underline hover:no-underline cursor-pointer shrink-0"
          >
            Dismiss
          </button>
        </div>
      )}

      <form
        onSubmit={handleSubmitSlot}
        className="rounded-2xl bg-white border border-[#c5d7f2] p-5 shadow-2xs space-y-4"
      >
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-[#111c44]">
            {editingSlotId ? "Edit Availability Slot" : "Add Availability Slot"}
          </h3>
          {editingSlotId && (
            <button
              type="button"
              onClick={resetForm}
              className="text-xs font-semibold text-slate-500 hover:text-slate-800 cursor-pointer"
            >
              Cancel Edit
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Day
            </label>
            <select
              value={day}
              onChange={(e) => setDay(e.target.value)}
              className="w-full rounded-xl border border-[#c5d7f2] px-3 py-2 text-sm bg-white"
            >
              {DAYS_OF_WEEK.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Start Time (24h)
            </label>
            <input
              type="time"
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
              className="w-full rounded-xl border border-[#c5d7f2] px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              End Time (24h)
            </label>
            <input
              type="time"
              value={endTime}
              onChange={(e) => setEndTime(e.target.value)}
              className="w-full rounded-xl border border-[#c5d7f2] px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Note (Optional)
            </label>
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="e.g. Clinic / Telehealth"
              className="w-full rounded-xl border border-[#c5d7f2] px-3 py-2 text-sm"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={saving || approvalStatus !== "approved"}
          className="rounded-xl bg-[#253b8b] hover:bg-[#1c2e6e] text-white px-4 py-2 text-xs font-semibold disabled:opacity-60 cursor-pointer"
        >
          {saving ? "Saving..." : editingSlotId ? "Update Slot" : "Add Slot"}
        </button>
      </form>

      <div className="rounded-2xl bg-white border border-[#c5d7f2] p-5 shadow-2xs space-y-4">
        <h3 className="text-sm font-bold text-[#111c44]">Weekly Slots</h3>

        {loading ? (
          <p className="text-sm text-slate-500">Loading schedule...</p>
        ) : slots.length === 0 ? (
          <p className="text-sm text-slate-500">
            No availability slots added yet.
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {DAYS_OF_WEEK.filter((d) => groupedSlots[d].length > 0).map((d) => (
              <div
                key={d}
                className="rounded-xl border border-slate-200 p-3.5 space-y-2"
              >
                <div className="text-xs font-bold uppercase tracking-wide text-[#253b8b]">
                  {d}
                </div>
                <div className="space-y-2">
                  {groupedSlots[d].map((slot) => (
                    <div
                      key={slot._id || `${slot.day}-${slot.startTime}`}
                      className="flex items-center justify-between gap-2 rounded-lg bg-[#f5f9ff] border border-[#c5d7f2] px-3 py-2 text-xs"
                    >
                      <div>
                        <span className="font-semibold text-[#111c44]">
                          {slot.startTime} – {slot.endTime}
                        </span>
                        {slot.note && (
                          <span className="ml-2 text-slate-600">
                            - {slot.note}
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          disabled={saving || approvalStatus !== "approved"}
                          onClick={() => handleEditSlot(slot)}
                          className="rounded-md border border-[#c5d7f2] bg-white px-2 py-1 font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50 cursor-pointer"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          disabled={saving || approvalStatus !== "approved"}
                          onClick={() => handleDeleteSlot(slot._id)}
                          className="rounded-md border border-red-200 bg-white px-2 py-1 font-semibold text-red-700 hover:bg-red-50 disabled:opacity-50 cursor-pointer"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}