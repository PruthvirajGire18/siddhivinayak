import React, { useState } from "react";
import { LogOut, Camera, QrCode, XCircle, CheckCircle, Zap } from "lucide-react";
import { showMessage } from "../utils/messages.js";

const ProScanner = ({ requests, onLogout, onVerify }) => {
  const [scanValue, setScanValue] = useState("");
  const [scanResult, setScanResult] = useState(null);
  const [cameraStatus, setCameraStatus] = useState(null);

  const handleCameraClick = async () => {
    setCameraStatus("Attempting to access camera...");

    if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true });
        stream.getTracks().forEach((track) => track.stop());
        setCameraStatus("Camera access simulated successfully! Ready to scan.");
      } catch (err) {
        if (err.name === "NotAllowedError" || err.name === "SecurityError") {
          setCameraStatus("Camera access blocked. Please grant camera permission manually.");
        } else if (err.name === "NotFoundError") {
          setCameraStatus("No camera found on this device.");
        } else {
          setCameraStatus(`Error accessing camera: ${err.name}`);
        }
        console.error("Camera access error:", err);
      }
    } else {
      setCameraStatus("getUserMedia is not supported by this browser.");
    }
  };

  const handleSimulatedScan = () => {
    if (scanResult === undefined) setScanResult(null);

    if (scanValue.startsWith("REQ-")) {
      const foundRequest = requests.find((r) => r.id === scanValue);
      setScanResult(foundRequest !== undefined ? foundRequest : undefined);
    } else {
      setScanResult(undefined);
    }
  };

  const handleVerifyClick = (requestId) => {
    onVerify(requestId);
    setScanResult((prev) => (prev ? { ...prev, status: "Done" } : prev));
  };

  const isDone = scanResult?.status === "Done";

  return (
    <div className="min-h-screen bg-orange-50 p-3 sm:p-4">
      <header className="flex justify-end items-center mb-3">
        <button
          onClick={onLogout}
          className="p-1 text-red-500 hover:bg-red-50 rounded-full transition"
        >
          <LogOut className="w-4 h-4 sm:w-5 sm:h-5" />
        </button>
      </header>

      <div className="max-w-md mx-auto bg-white p-4 sm:p-5 rounded-xl shadow-2xl border-t-4 border-orange-500">
        <h1 className="text-xl sm:text-2xl font-extrabold text-orange-950 mb-4 text-center">
          Visitor Verification (Pro Team)
        </h1>

        <div
          className="relative h-40 sm:h-48 bg-orange-50 rounded-xl flex flex-col items-center justify-center border-4 border-dashed border-orange-300 mb-4 cursor-pointer hover:bg-orange-100 transition duration-200"
          onClick={handleCameraClick}
        >
          <Camera className="w-10 h-10 sm:w-12 sm:h-12 text-orange-400 opacity-50 mb-1" />
          <p className="text-xs text-gray-500">Click here to open camera view</p>
          {cameraStatus && (
            <p
              className={`absolute bottom-1 text-[10px] px-2 py-0.5 rounded-full ${
                cameraStatus.includes("successfully")
                  ? "bg-green-100 text-green-700"
                  : cameraStatus.includes("blocked") ||
                    cameraStatus.includes("Error")
                  ? "bg-red-100 text-red-700"
                  : "bg-gray-100 text-gray-600"
              }`}
            >
              {cameraStatus}
            </p>
          )}
        </div>

        <div className="space-y-2.5 bg-white p-4 rounded-xl shadow-sm border border-orange-100">
          <label htmlFor="qrInput" className="block text-sm font-medium text-gray-700">
            Scan QR Code (Enter Request ID)
          </label>
          <input
            id="qrInput"
            type="text"
            value={scanValue}
            onChange={(e) => setScanValue(e.target.value)}
            placeholder="e.g., REQ-12345-ABCDE"
            className="w-full px-3 py-2 bg-white text-orange-950 rounded-lg border border-gray-300 focus:ring-orange-500 focus:border-orange-500 text-sm"
          />
          <button
            onClick={handleSimulatedScan}
            className="w-full py-2.5 bg-orange-600 text-white font-semibold rounded-lg shadow-md hover:bg-orange-700 transition duration-200 text-sm"
          >
            <QrCode className="w-4 h-4 inline mr-2" />
            Simulate Scan & Fetch Info
          </button>
        </div>

        {scanResult === undefined && scanValue && (
          <div className="mt-3 p-3 bg-red-100 rounded-xl text-center shadow-lg border border-red-300 text-red-700">
            <XCircle className="w-5 h-5 mx-auto mb-1 text-red-600" />
            <p className="text-xs font-semibold">
              Error: Request ID not found in database or invalid format.
            </p>
          </div>
        )}

        {scanResult && scanResult !== undefined && (
          <div
            className={`mt-3 p-3 rounded-xl shadow-2xl ${
              isDone ? "bg-green-600" : "bg-orange-600"
            }`}
          >
            <div className="flex items-center justify-center mb-2">
              {isDone ? (
                <CheckCircle className="w-7 h-7 text-white" />
              ) : (
                <Zap className="w-7 h-7 text-white" />
              )}
            </div>

            <h2 className="text-lg font-bold text-white text-center mb-2">
              {scanResult.name}
            </h2>
            <div className="text-center mb-3">
              <span
                className={`px-3 py-1 rounded-full text-xs font-bold ${
                  isDone ? "bg-green-800 text-white" : "bg-orange-800 text-white"
                }`}
              >
                Status: {scanResult.status === "Done" ? "Darshan Done" : "Pending"}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2 text-[10px] sm:text-xs bg-orange-950 bg-opacity-10 p-3 rounded-lg">
              <div className="col-span-2">
                <p className="font-medium text-white uppercase opacity-80">
                  Request ID
                </p>
                <p className="text-sm font-semibold text-white">{scanResult.id}</p>
              </div>
              <div>
                <p className="font-medium text-white uppercase opacity-80">
                  Category
                </p>
                <p className="text-sm font-semibold text-white">
                  {scanResult.category}
                </p>
              </div>
              <div>
                <p className="font-medium text-white uppercase opacity-80">
                  Guests
                </p>
                <p className="text-sm font-semibold text-white">
                  {scanResult.guests}
                </p>
              </div>

              {scanResult.trusteeReferenceId && (
                <div className="col-span-2">
                  <p className="font-medium text-white uppercase opacity-80">
                    Ref. Trustee ID
                  </p>
                  <p className="text-sm font-semibold text-white">
                    {scanResult.trusteeReferenceId}
                  </p>
                </div>
              )}

              {scanResult.vastraCount > 0 && (
                <div className="col-span-2">
                  <p className="font-medium text-white uppercase opacity-80">
                    Vastra Count
                  </p>
                  <p className="text-sm font-semibold text-white mb-0.5">
                    {scanResult.vastraCount}
                  </p>
                  <p className="font-medium text-white uppercase opacity-80">
                    Vastra Recipients
                  </p>
                  <ul className="text-sm font-semibold text-white list-disc list-inside space-y-0.5 mt-0.5">
                    {scanResult.vastraRecipients.map((name, index) => (
                      <li key={index}>{name}</li>
                    ))}
                  </ul>
                </div>
              )}

              <div>
                <p className="font-medium text-white uppercase opacity-80">
                  Date/Time
                </p>
                <p className="text-sm font-semibold text-white">
                  {scanResult.date} at {scanResult.timeSlot}
                </p>
              </div>
              <div>
                <p className="font-medium text-white uppercase opacity-80">
                  Gate
                </p>
                <p className="text-sm font-semibold text-white">
                  {scanResult.entryGate}
                </p>
              </div>
            </div>

            {!isDone && (
              <button
                onClick={() => handleVerifyClick(scanResult.id)}
                className="w-full mt-3 py-2.5 bg-white text-orange-600 font-bold rounded-lg hover:bg-orange-50 transition text-sm"
              >
                Confirm Darshan Done
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default ProScanner;
