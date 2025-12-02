import React from "react";
import {
  ChevronLeft,
  LogOut,
  CheckCircle,
  Zap,
  Users,
  Calendar,
  Clock,
  Download,
  Mail,
  Share2,
  Link as LinkIcon,
  Trash2,
} from "lucide-react";
import QRCodeSVG from "./QRCodeSVG.jsx";
import { svgToPngDataURL } from "../utils/qrHelpers.js";
import { showMessage } from "../utils/messages.js";

const TrustyTicket = ({
  selectedRequest,
  onBackToList,
  onLogout,
  onDeleteClick,
}) => {
  if (!selectedRequest) return null;

  const qrData = selectedRequest.id;

  const getStatusDisplay = (status) => {
    if (status === "Done") {
      return {
        text: "Darshan is Done",
        className: "bg-green-100 text-green-700",
        icon: <CheckCircle className="w-4 h-4 mr-1" />,
      };
    }
    return {
      text: "Pending",
      className: "bg-yellow-100 text-yellow-700",
      icon: <Zap className="w-4 h-4 mr-1" />,
    };
  };

  const statusDisplay = getStatusDisplay(selectedRequest.status);

  const StatusBadge = () => (
    <div
      className={`inline-flex items-center px-3 py-1 rounded-full font-bold text-sm sm:text-base ${statusDisplay.className}`}
    >
      {statusDisplay.icon}
      {statusDisplay.text}
    </div>
  );

  const handleCopyId = () => {
    const idToCopy = selectedRequest.id;

    const input = document.createElement("input");
    input.value = idToCopy;
    document.body.appendChild(input);
    input.select();
    document.execCommand("copy");
    document.body.removeChild(input);
    showMessage("Request ID copied to clipboard!", "success");
  };

  const handleDownloadPng = () => {
    const svgElement = document.getElementById("qr-svg-export");
    if (!svgElement) {
      showMessage("Error: QR code element not found for download.", "error");
      return;
    }

    svgToPngDataURL(svgElement, (pngDataUrl) => {
      const link = document.createElement("a");
      link.href = pngDataUrl;
      link.download = `Pass_QR_${selectedRequest.id}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      showMessage("QR Code saved as PNG!", "success");
    });
  };

  const handleShareEmail = () => {
    const recipientEmail = selectedRequest.optionalEmail || selectedRequest.email;
    const subject = `Your Digital Pass ID: ${selectedRequest.id}`;

    const body = [
      `Hello ${selectedRequest.name},`,
      "",
      `Your Digital Pass ID is: ${selectedRequest.id}.`,
      `Please use the attached ID or the QR code image (downloaded separately) at the entry point.`,
      "",
      "--- Details ---",
      `Date: ${selectedRequest.date}`,
      `Time: ${selectedRequest.timeSlot}`,
      `Category: ${selectedRequest.category}`,
      `Guests: ${selectedRequest.guests}`,
      selectedRequest.vastraCount > 0
        ? `Vastra Count: ${selectedRequest.vastraCount}`
        : null,
      selectedRequest.vastraCount > 0
        ? `Recipients: ${selectedRequest.vastraRecipients.join(", ")}`
        : null,
    ]
      .filter((line) => line !== null)
      .join("\n");

    const mailtoLink = `mailto:${recipientEmail}?subject=${encodeURIComponent(
      subject
    )}&body=${encodeURIComponent(body)}`;

    window.open(mailtoLink, "_self");
    showMessage(
      "Email client opened. Remember to attach the downloaded QR code image!",
      "success"
    );
  };

  const handleShareWhatsapp = () => {
    const phoneNumber = selectedRequest.phone;
    const message = `*Digital Pass ID:*\n${
      selectedRequest.id
    }\n\n*Name:*\n${selectedRequest.name}\n\n*Details:*\nDate: ${
      selectedRequest.date
    }\nTime: ${selectedRequest.timeSlot}\nCategory: ${
      selectedRequest.category
    }\n\n_Please use the ID or the downloaded QR code image at the entry point._`;

    const whatsappLink = `https://wa.me/${phoneNumber}?text=${encodeURIComponent(
      message
    )}`;

    window.open(whatsappLink, "_blank");
    showMessage(
      "WhatsApp client opened. Remember to share the downloaded QR code image!",
      "success"
    );
  };

  return (
    <div className="min-h-screen bg-orange-100 p-4 sm:p-5 flex justify-center items-center">
      <div className="w-full max-w-sm bg-white p-5 rounded-xl shadow-2xl border-t-8 border-orange-500">
        <header className="flex justify-between items-center mb-4">
          <button
            onClick={onBackToList}
            className="flex items-center text-orange-600 text-sm font-medium hover:underline"
          >
            <ChevronLeft className="w-4 h-4 mr-1" />
            Back to List
          </button>
          <button
            onClick={onLogout}
            className="text-red-500 hover:text-red-700 transition"
          >
            <LogOut className="w-5 h-5" />
          </button>
        </header>

        <h1 className="text-xl sm:text-2xl font-extrabold text-orange-950 text-center mb-2">
          Digital Pass
        </h1>
        <p className="text-orange-600 font-semibold text-xs text-center mb-4">
          Present this QR code at the entry point.
        </p>

        <div className="bg-gradient-to-br from-orange-100 to-orange-200 p-4 rounded-xl flex justify-center shadow-inner border border-orange-300">
          <div className="p-3 bg-white rounded-lg shadow-xl">
            <QRCodeSVG value={qrData} size={150} />
          </div>
        </div>

        <div className="mt-4 text-center">
          <h2 className="text-xl sm:text-2xl font-bold text-orange-950 mb-2">
            {selectedRequest.name}
          </h2>
          <StatusBadge />

          <div className="grid grid-cols-2 gap-2 mt-4 pt-4 border-t border-gray-200">
            <div className="text-left">
              <p className="text-xs font-medium text-gray-500 uppercase">
                Category
              </p>
              <p className="text-sm sm:text-base font-semibold text-orange-950">
                {selectedRequest.category}
              </p>
            </div>
            <div className="text-right">
              <p className="text-xs font-medium text-gray-500 uppercase">
                Guests
              </p>
              <p className="text-sm sm:text-base font-semibold text-orange-950">
                {selectedRequest.guests} Visitor
                {selectedRequest.guests !== 1 ? "s" : ""}
              </p>
            </div>

            {selectedRequest.trusteeReferenceId &&
              selectedRequest.category === "VIP (Reference)" && (
                <div className="col-span-2 text-left">
                  <p className="text-xs font-medium text-gray-500 uppercase">
                    Trustee Reference ID
                  </p>
                  <p className="text-sm font-semibold text-orange-950">
                    {selectedRequest.trusteeReferenceId}
                  </p>
                </div>
              )}

            {selectedRequest.vastraCount > 0 && (
              <>
                <div className="col-span-2 text-left mt-3 border-t border-gray-200 pt-3">
                  <p className="text-xs font-medium text-gray-500 uppercase">
                    Vastra Count
                  </p>
                  <p className="text-sm sm:text-base font-semibold text-orange-950">
                    {selectedRequest.vastraCount}
                  </p>
                </div>
                <div className="col-span-2 text-left">
                  <p className="text-xs font-medium text-gray-500 uppercase">
                    Vastra Recipients
                  </p>
                  <ul className="text-sm font-semibold text-orange-950 list-disc list-inside space-y-0.5 mt-1">
                    {selectedRequest.vastraRecipients.map((name, index) => (
                      <li key={index}>{name}</li>
                    ))}
                  </ul>
                </div>
              </>
            )}

            <div className="text-left">
              <p className="text-xs font-medium text-gray-500 uppercase">
                Date
              </p>
              <p className="text-sm sm:text-base font-semibold text-orange-950">
                {selectedRequest.date}
              </p>
            </div>
            <div className="text-right">
              <p className="text-xs font-medium text-gray-500 uppercase">
                Time Slot
              </p>
              <p className="text-sm sm:text-base font-semibold text-orange-950">
                {selectedRequest.timeSlot}
              </p>
            </div>
          </div>
        </div>

        <div className="mt-4 space-y-2">
          <button
            onClick={handleDownloadPng}
            className="w-full flex items-center justify-center py-2.5 bg-orange-600 text-white text-sm font-semibold rounded-lg shadow-xl hover:bg-orange-700 transition duration-200"
          >
            <Download className="w-4 h-4 mr-2" />
            Save QR Code (PNG)
          </button>
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={handleShareEmail}
              className="flex items-center justify-center py-2.5 bg-orange-100 text-orange-700 text-sm font-semibold rounded-lg hover:bg-orange-200 transition duration-200 border border-orange-300"
            >
              <Mail className="w-4 h-4 mr-2" />
              Email
            </button>
            <button
              onClick={handleShareWhatsapp}
              className="flex items-center justify-center py-2.5 bg-green-500 text-white text-sm font-semibold rounded-lg hover:bg-green-600 transition duration-200"
            >
              <Share2 className="w-4 h-4 mr-2" />
              WhatsApp
            </button>
          </div>
          <button
            onClick={handleCopyId}
            className="w-full flex items-center justify-center py-2.5 border border-orange-300 text-orange-800 text-sm font-semibold rounded-lg hover:bg-orange-50 transition duration-200"
          >
            <LinkIcon className="w-4 h-4 mr-2" />
            Copy ID
          </button>
        </div>

        <button
          onClick={onDeleteClick}
          className="w-full mt-4 py-2.5 flex items-center justify-center bg-red-50 text-red-600 text-sm font-semibold rounded-lg border-2 border-red-300 hover:bg-red-100 transition duration-200 shadow-md hover:shadow-lg"
        >
          <Trash2 className="w-4 h-4 mr-2" />
          Delete Request
        </button>
      </div>
    </div>
  );
};

export default TrustyTicket;
