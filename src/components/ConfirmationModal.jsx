import React from "react";
import { Trash2 } from "lucide-react";

const ConfirmationModal = ({ isOpen, title, message, onConfirm, onCancel }) => {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 bg-orange-950 bg-opacity-60 flex items-center justify-center z-50 p-4 backdrop-blur-sm"
      onClick={onCancel}
    >
      <div
        className="bg-white rounded-xl w-full max-w-xs shadow-2xl p-5"
        onClick={(e) => e.stopPropagation()}
      >
        <Trash2 className="w-7 h-7 text-red-500 mx-auto mb-2" />
        <h3 className="text-base font-bold text-orange-950 mb-1 text-center">
          {title}
        </h3>
        <p className="text-xs text-gray-600 text-center mb-3">{message}</p>

        <div className="flex space-x-2">
          <button
            onClick={onCancel}
            className="flex-1 py-1.5 text-xs border border-gray-300 text-gray-700 font-semibold rounded-lg hover:bg-orange-50 transition"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            className="flex-1 py-1.5 text-xs bg-red-600 text-white font-semibold rounded-lg shadow-md hover:bg-red-700 transition"
          >
            Confirm Delete
          </button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmationModal;
