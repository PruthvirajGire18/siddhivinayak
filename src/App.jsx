import React, {
  useState,
  useEffect,
  useCallback,
  useMemo,
} from "react";

import AuthPage from "./components/AuthPage.jsx";
import TrustyForm from "./components/TrustyForm.jsx";
import TrustyDashboard from "./components/TrustyDashboard.jsx";
import TrustyTicket from "./components/TrustyTicket.jsx";
import ProScanner from "./components/ProScanner.jsx";
import ConfirmationModal from "./components/ConfirmationModal.jsx";

import {
  TRUSTEE_EMAIL,
  TRUSTEE_PASSWORD,
  PRO_EMAIL,
  PRO_PASSWORD,
} from "./utils/constants.js";

import { getInitialData } from "./utils/storage.js";
import { generateUniqueId } from "./utils/qrHelpers.js";
import { showMessage } from "./utils/messages.js";

const App = () => {
  const [auth, setAuth] = useState(
    getInitialData("appAuth", { isLoggedIn: false, role: null, email: "" })
  );
  const [requests, setRequests] = useState(getInitialData("appRequests", []));
  const [currentPage, setCurrentPage] = useState("login");
  const [selectedRequestId, setSelectedRequestId] = useState(null);
  const [loginError, setLoginError] = useState("");
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [itemToDelete, setItemToDelete] = useState(null);

  useEffect(() => {
    localStorage.setItem("appAuth", JSON.stringify(auth));
  }, [auth]);

  useEffect(() => {
    localStorage.setItem("appRequests", JSON.stringify(requests));
  }, [requests]);

  const selectedRequest = useMemo(
    () => requests.find((r) => r.id === selectedRequestId),
    [requests, selectedRequestId]
  );

  const trusteeRequests = useMemo(
    () =>
      requests
        .filter((r) => r.email === auth.email)
        .sort((a, b) => b.timestamp - a.timestamp),
    [requests, auth.email]
  );

  const handleLogin = (email, password, role) => {
  let requiredPassword = "";
  let requiredEmail = "";

  if (role === "trustee") {
    requiredEmail = TRUSTEE_EMAIL;
    requiredPassword = TRUSTEE_PASSWORD;
  } else if (role === "pro") {
    requiredEmail = PRO_EMAIL;
    requiredPassword = PRO_PASSWORD;
  }

  if (email === requiredEmail && password === requiredPassword) {
    setAuth({ isLoggedIn: true, role, email });
    setLoginError("");
    if (role === "trustee") setCurrentPage("list");
    if (role === "pro") setCurrentPage("scan");
  } else {
    // Yahi change hai 👇
    setLoginError("Invalid email or password.");
  }
};


  const handleLogout = () => {
    setAuth({ isLoggedIn: false, role: null, email: "" });
    setCurrentPage("login");
    setSelectedRequestId(null);
  };

  const goToTicket = useCallback((id) => {
    setSelectedRequestId(id);
    setCurrentPage("ticket");
  }, []);

  const goToList = useCallback(() => {
    setCurrentPage("list");
    setSelectedRequestId(null);
  }, []);

  const handleNewRequestSubmit = useCallback(
    (formState) => {
      const newRequest = {
        ...formState,
        id: generateUniqueId(),
        timestamp: Date.now(),
        status: "Pending",
        entryGate: "C",
      };

      setRequests((prev) => [...prev, newRequest]);
      showMessage("Request submitted successfully!", "success");
      goToList();
    },
    [goToList]
  );

  const handleDeleteRequest = useCallback(
    (id) => {
      setRequests((prev) => prev.filter((req) => req.id !== id));
      showMessage("Request successfully removed.", "success");
      goToList();
    },
    [goToList]
  );

  const openDeleteModal = (id) => {
    setItemToDelete(id);
    setShowConfirmation(true);
  };

  const executeDelete = () => {
    if (itemToDelete) {
      handleDeleteRequest(itemToDelete);
      setItemToDelete(null);
    }
    setShowConfirmation(false);
  };

  const handleVerification = useCallback(
    (requestId) => {
      setRequests((prev) =>
        prev.map((req) =>
          req.id === requestId ? { ...req, status: "Done" } : req
        )
      );
      showMessage("Request marked as Darshan Done!", "success");
    },
    []
  );

  const renderPage = () => {
    if (!auth.isLoggedIn) {
      return <AuthPage onLogin={handleLogin} loginError={loginError} />;
    }

    if (auth.role === "trustee") {
      switch (currentPage) {
        case "form":
          return (
            <TrustyForm
              onSubmit={handleNewRequestSubmit}
              onBack={goToList}
              onLogout={handleLogout}
              authEmail={auth.email}
            />
          );
        case "list":
          return (
            <TrustyDashboard
              auth={auth}
              trusteeRequests={trusteeRequests}
              onLogout={handleLogout}
              onNewRequest={() => setCurrentPage("form")}
              onOpenTicket={goToTicket}
            />
          );
        case "ticket":
          return (
            <TrustyTicket
              selectedRequest={selectedRequest}
              onBackToList={goToList}
              onLogout={handleLogout}
              onDeleteClick={() =>
                selectedRequest && openDeleteModal(selectedRequest.id)
              }
            />
          );
        default:
          return (
            <TrustyDashboard
              auth={auth}
              trusteeRequests={trusteeRequests}
              onLogout={handleLogout}
              onNewRequest={() => setCurrentPage("form")}
              onOpenTicket={goToTicket}
            />
          );
      }
    }

    if (auth.role === "pro") {
      return (
        <ProScanner
          requests={requests}
          onLogout={handleLogout}
          onVerify={handleVerification}
        />
      );
    }

    return <AuthPage onLogin={handleLogin} loginError={loginError} />;
  };

  return (
    <div className="min-h-screen font-sans">
      <div id="message-container"></div>

      <ConfirmationModal
        isOpen={showConfirmation}
        title="Confirm Deletion"
        message="Are you sure you want to delete this request? This action cannot be undone."
        onConfirm={executeDelete}
        onCancel={() => setShowConfirmation(false)}
      />

      {renderPage()}
    </div>
  );
};

export default App;
