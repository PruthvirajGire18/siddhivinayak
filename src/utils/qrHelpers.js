export const generateUniqueId = () =>
  `REQ-${Date.now()}-${Math.random().toString(36).substring(2, 9).toUpperCase()}`;

// Utility for converting SVG to PNG Data URL (Client-side)
// This is used for the Download button.
export const svgToPngDataURL = (svgElement, callback) => {
  const svgData = new XMLSerializer().serializeToString(svgElement);
  const svgBase64 = btoa(unescape(encodeURIComponent(svgData)));
  const img = new Image();

  img.onload = () => {
    const canvas = document.createElement("canvas");
    canvas.width = svgElement.width.baseVal.value;
    canvas.height = svgElement.height.baseVal.value;
    const ctx = canvas.getContext("2d");

    ctx.drawImage(img, 0, 0);
    const pngDataUrl = canvas.toDataURL("image/png");
    callback(pngDataUrl);
  };

  img.src = `data:image/svg+xml;base64,${svgBase64}`;
};
