import React from "react";
import {
  FileText,
  LogOut,
  Calendar,
  Users,
} from "lucide-react";

const TrustyDashboard = ({
  auth,
  trusteeRequests,
  onLogout,
  onNewRequest,
  onOpenTicket,
}) => {
  if (!auth.isLoggedIn || auth.role !== "trustee") return null;

  const getStatusDisplay = (status) => {
    if (status === "Done") {
      return {
        text: "Darshan is Done",
        className: "bg-green-100 text-green-700",
      };
    }
    return {
      text: "Pending",
      className: "bg-yellow-100 text-yellow-700",
    };
  };

  return (
    <div className="min-h-screen bg-orange-50 p-3 sm:p-4">
      <div className="max-w-xl mx-auto">
        <header className="flex justify-between items-center border-b border-orange-200 pb-2 mb-3">
          <h1 className="text-xl sm:text-2xl font-extrabold text-orange-950">
            My Requests ({trusteeRequests.length})
          </h1>
          <div className="flex space-x-2">
            <button
              onClick={onNewRequest}
              className="flex items-center px-3 py-1 bg-orange-600 text-white text-xs sm:text-sm font-medium rounded-full shadow-lg hover:bg-orange-700 transition"
            >
              <FileText className="w-3 h-3 sm:w-4 sm:h-4 mr-1 sm:mr-2" />
              New Request
            </button>
            <button
              onClick={onLogout}
              className="p-1 text-red-500 hover:bg-red-50 rounded-full transition"
            >
              <LogOut className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>
          </div>
        </header>

        <div className="space-y-3">
          {trusteeRequests.length === 0 ? (
            <div className="p-5 text-center bg-white rounded-xl shadow-lg mt-5">
              <p className="text-sm sm:text-base text-gray-500">
                You haven't submitted any requests yet.
              </p>
              <button
                onClick={onNewRequest}
                className="mt-2 text-orange-600 font-medium text-xs sm:text-sm hover:underline"
              >
                Start filling the request form now!
              </button>
            </div>
          ) : (
            trusteeRequests.map((req) => {
              const status = getStatusDisplay(req.status);
              return (
                <div
                  key={req.id}
                  onClick={() => onOpenTicket(req.id)}
                  className="bg-white p-4 rounded-xl shadow-md hover:shadow-lg transition cursor-pointer border-l-4 border-orange-500 relative"
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="text-base sm:text-lg font-semibold text-orange-950">
                        {req.name}
                      </h3>
                      <p className="text-xs text-gray-500">
                        {req.category} Request
                        {req.vastraCount > 0 && (
                          <span className="ml-1 text-[10px] font-bold text-orange-700">
                            ({req.vastraCount} Vastra)
                          </span>
                        )}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm sm:text-base font-bold text-orange-900">
                        {req.timeSlot}
                      </p>
                      <span
                        className={`text-[10px] sm:text-xs font-medium px-2 py-0.5 rounded-full ${status.className}`}
                      >
                        {status.text}
                      </span>
                    </div>
                  </div>
                  {req.vastraRecipients && req.vastraRecipients.length > 0 && (
                    <p className="text-xs text-gray-700 mt-1 flex items-start">
                      Recipients:{" "}
                      <span className="font-medium ml-1 text-orange-950 truncate">
                        {req.vastraRecipients.join(", ")}
                      </span>
                    </p>
                  )}
                  <div className="mt-2 pt-2 border-t border-gray-100 flex flex-col sm:flex-row justify-between text-xs text-gray-600">
                    <p className="flex items-center mb-0.5 sm:mb-0">
                      <Calendar className="w-3 h-3 mr-1" /> {req.date}
                    </p>
                    <p className="flex items-center font-medium text-orange-950">
                      <Users className="w-3 h-3 mr-1" /> {req.guests} Visitor
                      {req.guests !== 1 ? "s" : ""}
                    </p>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};

export default TrustyDashboard;
