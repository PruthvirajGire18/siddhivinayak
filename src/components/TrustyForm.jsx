import React, { useState, useCallback, useEffect } from "react";
import {
  ChevronLeft,
  LogOut,
  Zap,
  Briefcase,
  User,
  Users,
  Minus,
  Plus,
  Calendar,
  Clock,
} from "lucide-react";
import { showMessage } from "../utils/messages.js";

const TrustyForm = ({ onSubmit, onBack, onLogout, authEmail }) => {
  const [isSubmitted, setIsSubmitted] = useState(false);

  const today = new Date();
  const maxDate = new Date();
  maxDate.setDate(today.getDate() + 2);

  const todayString = today.toISOString().substring(0, 10);
  const maxDateString = maxDate.toISOString().substring(0, 10);

  const categories = [
    { key: "VIP (Vastra)", icon: <Zap className="w-3 h-3" />, label: "VIP (Vastra)" },
    { key: "VIP (Reference)", icon: <Briefcase className="w-3 h-3" />, label: "VIP (Reference)" },
    { key: "Medical", icon: <User className="w-3 h-3" />, label: "Medical" },
    { key: "Senior Citizen", icon: <Users className="w-3 h-3" />, label: "Senior Citizen" },
  ];

  const [form, setForm] = useState(() => {
    const initialState = {
      name: "",
      phone: "",
      optionalEmail: "",
      guests: 1,
      category: "VIP (Vastra)",
      date: todayString,
      timeHour: "09",
      timeMinute: "00",
      timePeriod: "AM",
      vastraCount: 1,
      vastraRecipients: [""],
    };
    initialState.vastraRecipients[0] = initialState.name;
    return initialState;
  });

  const formatTimeSlot = () =>
    `${form.timeHour}:${form.timeMinute} ${form.timePeriod}`;

  const validateEmail = (email) => {
    if (!email) return true;
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(String(email).toLowerCase());
  };

  useEffect(() => {
    if (form.category === "VIP (Vastra)" && form.vastraRecipients.length > 0) {
      if (form.vastraRecipients[0] !== form.name) {
        setForm((prev) => {
          const newRecipients = [...prev.vastraRecipients];
          newRecipients[0] = prev.name;
          return { ...prev, vastraRecipients: newRecipients };
        });
      }
    }
  }, [form.name, form.category, form.vastraRecipients.length]);

  const handleChange = useCallback((e) => {
    const { name, value } = e.target;
    setForm((prev) => {
      let newState = { ...prev, [name]: value };

      if (
        name === "name" &&
        prev.category === "VIP (Vastra)" &&
        prev.vastraRecipients.length > 0
      ) {
        const newRecipients = [...prev.vastraRecipients];
        newRecipients[0] = value;
        newState.vastraRecipients = newRecipients;
      }

      return newState;
    });
  }, []);

  const handlePhoneChange = useCallback((e) => {
    const value = e.target.value.replace(/[^0-9]/g, "");
    if (value.length <= 10) {
      setForm((prev) => ({ ...prev, phone: value }));
    }
  }, []);

  const handleGuestChange = useCallback((amount) => {
    setForm((prev) => {
      const newGuests = Math.max(1, prev.guests + amount);
      const newVastraCount = Math.min(prev.vastraCount, newGuests);

      let newRecipients = Array.from({ length: newVastraCount }, (_, i) =>
        i === 0 && prev.category === "VIP (Vastra)"
          ? prev.name
          : prev.vastraRecipients[i] || ""
      );

      return {
        ...prev,
        guests: newGuests,
        vastraCount: newVastraCount,
        vastraRecipients: newRecipients,
      };
    });
  }, []);

  const handleVastraChange = useCallback((amount) => {
    setForm((prev) => {
      const newVastraCount = Math.max(0, prev.vastraCount + amount);
      const finalCount = Math.min(newVastraCount, prev.guests);

      let newRecipients = Array.from({ length: finalCount }, (_, i) =>
        i === 0 && prev.category === "VIP (Vastra)"
          ? prev.name
          : prev.vastraRecipients[i] || ""
      );

      return {
        ...prev,
        vastraCount: finalCount,
        vastraRecipients: newRecipients,
      };
    });
  }, []);

  const handleRecipientNameChange = useCallback((index, name) => {
    setForm((prev) => {
      const newRecipients = [...prev.vastraRecipients];
      newRecipients[index] = name;
      return { ...prev, vastraRecipients: newRecipients };
    });
  }, []);

  const handleCategoryChange = useCallback((newCategory) => {
    setForm((prev) => {
      let updates = { category: newCategory };

      if (newCategory === "VIP (Vastra)") {
        const defaultVastraCount = Math.min(1, prev.guests);
        const newRecipients = Array(defaultVastraCount).fill("");
        if (defaultVastraCount > 0) {
          newRecipients[0] = prev.name;
        }

        updates.vastraCount = defaultVastraCount;
        updates.vastraRecipients = newRecipients;
      } else {
        updates.vastraCount = 0;
        updates.vastraRecipients = [];
      }
      return { ...prev, ...updates };
    });
  }, []);

  const handleTimeChange = (name, value) => {
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const hours = Array.from({ length: 12 }, (_, i) =>
    String(i + 1).padStart(2, "0")
  );
  const minutes = Array.from({ length: 12 }, (_, i) =>
    String(i * 5).padStart(2, "0")
  );

  const isRequiredInvalid = (name) => {
    if (!isSubmitted) return "";

    if (name === "name" && !form.name) return "border-red-500";
    if (name === "phone" && form.phone.length !== 10) return "border-red-500";
    if (name === "date" && !form.date) return "border-red-500";

    if (
      name.startsWith("vastraRecipient") &&
      form.category === "VIP (Vastra)" &&
      form.vastraCount > 0
    ) {
      const index = parseInt(name.split("-")[1], 10);
      if (!form.vastraRecipients[index]?.trim()) return "border-red-500";
    }

    return "";
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setIsSubmitted(true);

    let isValid = true;

    if (
      !form.name ||
      form.phone.length !== 10 ||
      !form.date ||
      !form.category ||
      form.guests < 1
    ) {
      isValid = false;
    }

    if (form.category === "VIP (Vastra)" && form.vastraCount > 0) {
      if (form.vastraRecipients.some((name) => !name.trim())) {
        isValid = false;
      }
    }

    if (!isValid) {
      showMessage("Please fill all mandatory fields (marked with red).", "error");
      return;
    }

    const selectedDate = new Date(form.date);
    const todayStart = new Date(todayString);
    const maxDateEnd = new Date(maxDateString);

    if (selectedDate < todayStart || selectedDate > maxDateEnd) {
      showMessage(
        `Date must be between today (${todayString}) and ${maxDateString}.`,
        "error"
      );
      return;
    }

    const timeSlot = formatTimeSlot();

    let hour24 = parseInt(form.timeHour, 10);
    if (form.timePeriod === "PM" && hour24 !== 12) {
      hour24 += 12;
    } else if (form.timePeriod === "AM" && hour24 === 12) {
      hour24 = 0;
    }
    const minute = parseInt(form.timeMinute, 10);
    const totalMinutes = hour24 * 60 + minute;

    const START_TIME_MINUTES = 210; // 3:30 AM
    const END_TIME_MINUTES = 1260; // 9:00 PM

    if (totalMinutes < START_TIME_MINUTES || totalMinutes > END_TIME_MINUTES) {
      showMessage("Time must be between 3:30 AM and 9:00 PM.", "error");
      return;
    }

    onSubmit({
      ...form,
      timeSlot,
      email: authEmail,
      trusteeReferenceId: authEmail,
    });
  };

  return (
    <div className="min-h-screen bg-orange-50 p-3 sm:p-4">
      <header className="flex justify-between items-center mb-2 sm:mb-3">
        <button
          onClick={onBack}
          className="flex items-center text-orange-600 text-xs sm:text-sm font-medium hover:text-orange-800 transition"
        >
          <ChevronLeft className="w-3 h-3 sm:w-4 sm:h-4 mr-1" />
          My Requests
        </button>
        <button
          onClick={onLogout}
          className="text-red-500 hover:text-red-700 transition"
        >
          <LogOut className="w-4 h-4 sm:w-5 sm:h-5" />
        </button>
      </header>

      <div className="max-w-md mx-auto bg-white p-4 sm:p-5 rounded-xl shadow-2xl border-t-4 border-orange-500">
        <h2 className="text-lg sm:text-xl font-extrabold text-orange-950 border-b pb-1 mb-3">
          Special Request Form
        </h2>
        <p className="text-gray-500 text-xs mb-3">
          Please fill all mandatory fields (
          <span className="text-red-500">*</span>).
        </p>

        <form onSubmit={handleSubmit} className="space-y-3">
          <label className="block">
            <span className="text-gray-700 font-semibold flex items-center text-sm">
              Full Name <span className="text-red-500 ml-1">*</span>
            </span>
            <input
              type="text"
              name="name"
              value={form.name}
              onChange={handleChange}
              className={`mt-0.5 block w-full rounded-lg border-gray-300 shadow-sm focus:border-orange-500 focus:ring-orange-500 p-2 text-sm text-orange-950 ${isRequiredInvalid(
                "name"
              )}`}
              placeholder="Enter your full name"
              required
            />
          </label>

          <div className="grid grid-cols-2 gap-3">
            <label className="block md:col-span-1">
              <span className="text-gray-700 font-semibold flex items-center text-sm">
                Phone Number <span className="text-red-500 ml-1">*</span>
              </span>
              <input
                type="tel"
                name="phone"
                value={form.phone}
                onChange={handlePhoneChange}
                className={`mt-0.5 block w-full rounded-lg border-gray-300 shadow-sm focus:border-orange-500 focus:ring-orange-500 p-2 text-sm text-orange-950 ${isRequiredInvalid(
                  "phone"
                )}`}
                placeholder="10-digit number"
                maxLength="10"
                required
              />
            </label>

            <label className="block md:col-span-1">
              <span className="text-gray-700 font-semibold flex items-center text-sm">
                Email
              </span>
              <input
                type="email"
                name="optionalEmail"
                value={form.optionalEmail}
                onChange={handleChange}
                className={`mt-0.5 block w-full rounded-lg border-gray-300 shadow-sm focus:border-orange-500 focus:ring-orange-500 p-2 text-sm text-orange-950 ${
                  form.optionalEmail && !validateEmail(form.optionalEmail)
                    ? "border-red-500"
                    : ""
                }`}
                placeholder="email address"
              />
            </label>
          </div>

          <div className="block">
            <span className="text-gray-700 font-semibold block mb-1 text-sm">
              Number of Guests <span className="text-red-500 ml-1">*</span>
            </span>
            <div className="flex items-center w-full max-w-xs">
              <button
                type="button"
                onClick={() => handleGuestChange(-1)}
                disabled={form.guests <= 1}
                className="p-2 bg-orange-100 text-orange-600 rounded-l-lg border border-orange-200 hover:bg-orange-200 disabled:bg-gray-100 disabled:text-gray-400 transition"
              >
                <Minus className="w-3 h-3" />
              </button>
              <input
                type="number"
                name="guests"
                value={form.guests}
                onChange={(e) =>
                  setForm({
                    ...form,
                    guests: Math.max(1, parseInt(e.target.value) || 1),
                  })
                }
                className="flex-1 text-center border-y border-gray-300 shadow-sm focus:border-orange-500 focus:ring-orange-500 p-2 text-sm text-orange-950 [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                min="1"
                required
              />
              <button
                type="button"
                onClick={() => handleGuestChange(1)}
                className="p-2 bg-orange-100 text-orange-600 rounded-r-lg border border-orange-200 hover:bg-orange-200 transition"
              >
                <Plus className="w-3 h-3" />
              </button>
            </div>
          </div>

          <div className="block">
            <span className="text-gray-700 font-semibold block mb-2 text-sm">
              Request Category <span className="text-red-500 ml-1">*</span>
            </span>
            <div className="grid grid-cols-2 gap-3 md:grid-cols-2">
              {categories.map((cat) => (
                <button
                  key={cat.key}
                  type="button"
                  onClick={() => handleCategoryChange(cat.key)}
                  className={`flex items-center justify-center p-3 sm:p-4 rounded-xl transition duration-150 border-2 text-center text-sm ${
                    form.category === cat.key
                      ? "bg-orange-100 border-orange-500 text-orange-700 shadow-sm"
                      : "bg-white border-gray-200 text-gray-600 hover:bg-orange-50 hover:border-orange-200"
                  }`}
                >
                  {cat.icon &&
                    React.cloneElement(cat.icon, {
                      className: "w-3 h-3 mr-1 hidden sm:inline",
                    })}
                  <span className="ml-0 font-medium">{cat.label}</span>
                </button>
              ))}
            </div>
          </div>

          {form.category === "VIP (Vastra)" && (
            <div className="block bg-orange-50 p-3 rounded-lg border border-orange-200 space-y-2.5">
              <span className="text-gray-700 font-semibold block text-xs">
                Guests Who Need Vastra (Max: {form.guests})
              </span>

              <div className="flex items-center w-full max-w-xs">
                <button
                  type="button"
                  onClick={() => handleVastraChange(-1)}
                  disabled={form.vastraCount <= 0}
                  className="p-2 bg-orange-100 text-orange-600 rounded-l-lg border border-orange-200 hover:bg-orange-200 disabled:bg-gray-100 disabled:text-gray-400 transition"
                >
                  <Minus className="w-3 h-3" />
                </button>
                <input
                  type="number"
                  name="vastraCountDisplay"
                  value={form.vastraCount}
                  readOnly
                  className="flex-1 text-center border-y border-gray-300 shadow-sm focus:border-orange-500 focus:ring-orange-500 p-2 text-sm text-orange-950 bg-white [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                />
                <button
                  type="button"
                  onClick={() => handleVastraChange(1)}
                  disabled={form.vastraCount >= form.guests}
                  className="p-2 bg-orange-100 text-orange-600 rounded-r-lg border border-orange-200 hover:bg-orange-200 disabled:bg-gray-100 disabled:text-gray-400 transition"
                >
                  <Plus className="w-3 h-3" />
                </button>
              </div>

              {form.vastraCount > 0 && (
                <div className="pt-2 border-t border-orange-200 space-y-2">
                  <span className="text-gray-700 font-semibold block text-xs">
                    Vastra Recipient Names ({form.vastraCount} Required)
                  </span>
                  {Array.from({ length: form.vastraCount }).map((_, index) => (
                    <input
                      key={index}
                      type="text"
                      name={`vastraRecipient-${index}`}
                      value={form.vastraRecipients[index] || ""}
                      onChange={(e) =>
                        handleRecipientNameChange(index, e.target.value)
                      }
                      className={`mt-0.5 block w-full rounded-lg shadow-sm p-2 text-xs ${
                        index === 0
                          ? "bg-gray-200 text-gray-700 border-gray-400 cursor-default"
                          : `border-gray-300 focus:border-orange-500 focus:ring-orange-500 ${isRequiredInvalid(
                              `vastraRecipient-${index}`
                            )}`
                      }`}
                      placeholder={
                        index === 0
                          ? form.name
                          : `Recipient ${index + 1} Full Name *`
                      }
                      readOnly={index === 0}
                      required
                    />
                  ))}
                </div>
              )}
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <label className="block">
              <span className="text-gray-700 font-semibold flex items-center text-sm mb-1">
                <Calendar className="w-3 h-3 mr-1 text-gray-400" /> Preferred
                Date <span className="text-red-500 ml-1">*</span>
              </span>
              <input
                type="date"
                name="date"
                value={form.date}
                onChange={handleChange}
                min={todayString}
                max={maxDateString}
                className={`block w-full rounded-lg border-gray-300 shadow-sm focus:border-orange-500 focus:ring-orange-500 p-2 text-sm text-orange-950 ${isRequiredInvalid(
                  "date"
                )}`}
                required
              />
            </label>

            <div className="block">
              <span className="text-gray-700 font-semibold flex items-center text-sm mb-1">
                <Clock className="w-3 h-3 mr-1 text-gray-400" /> Preferred Time{" "}
                <span className="text-red-500 ml-1">*</span>
              </span>
              <div className="flex space-x-0.5 items-center">
                <select
                  name="timeHour"
                  value={form.timeHour}
                  onChange={(e) => handleTimeChange("timeHour", e.target.value)}
                  className="flex-1 rounded-lg border-gray-300 shadow-sm focus:border-orange-500 focus:ring-orange-500 p-1.5 text-sm text-orange-950"
                >
                  {hours.map((h) => (
                    <option key={h} value={h}>
                      {h}
                    </option>
                  ))}
                </select>
                <span className="text-base font-bold text-gray-700">:</span>
                <select
                  name="timeMinute"
                  value={form.timeMinute}
                  onChange={(e) =>
                    handleTimeChange("timeMinute", e.target.value)
                  }
                  className="flex-1 rounded-lg border-gray-300 shadow-sm focus:border-orange-500 focus:ring-orange-500 p-1.5 text-sm text-orange-950"
                >
                  {minutes.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>

                <div className="flex border border-gray-300 rounded-lg overflow-hidden shadow-sm">
                  <button
                    type="button"
                    onClick={() =>
                      setForm((prev) => ({ ...prev, timePeriod: "AM" }))
                    }
                    className={`px-1 py-1.5 font-semibold text-xs transition ${
                      form.timePeriod === "AM"
                        ? "bg-orange-600 text-white"
                        : "bg-gray-100 text-gray-700 hover:bg-orange-50"
                    }`}
                  >
                    AM
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setForm((prev) => ({ ...prev, timePeriod: "PM" }))
                    }
                    className={`px-1 py-1.5 font-semibold text-xs transition ${
                      form.timePeriod === "PM"
                        ? "bg-orange-600 text-white"
                        : "bg-gray-100 text-gray-700 hover:bg-orange-50"
                    }`}
                  >
                    PM
                  </button>
                </div>
              </div>
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-2.5 bg-orange-600 text-white font-semibold rounded-lg shadow-xl hover:bg-orange-700 transition duration-200 mt-4 text-sm"
          >
            Submit Request
          </button>
        </form>
      </div>
    </div>
  );
};

export default TrustyForm;
