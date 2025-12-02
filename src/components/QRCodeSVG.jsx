import React, { useMemo } from "react";

const QRCodeSVG = ({
  value, // not used in pseudo QR but kept for API
  size = 160,
  foreground = "#c2410c",
  background = "#ffffff",
}) => {
  const qrcode = useMemo(() => {
    const blocks = [];
    const moduleSize = size / 29; // Use 29x29 grid for better visual complexity

    for (let i = 0; i < 29; i++) {
      for (let j = 0; j < 29; j++) {
        const isFinder =
          ((i < 7 || i > 21) && j < 7) ||
          (i < 7 && j > 21) ||
          (i > 21 && j > 21);

        let isBlock = (i % 5 === 0 || j % 5 === 0) ^ ((i * j) % 7 < 3);

        if (isFinder) {
          isBlock = (i < 2 || i > 4) && (j < 2 || j > 4);
          if (i > 21) isBlock = (i - 22 < 2 || i - 22 > 4) && (j < 2 || j > 4);
          if (j > 21) isBlock = (i < 2 || i > 4) && (j - 22 < 2 || j - 22 > 4);
          if (i > 21 && j > 21)
            isBlock =
              (i - 22 < 2 || i - 22 > 4) && (j - 22 < 2 || j - 22 > 4);
        }

        if (isBlock) {
          blocks.push(
            <rect
              key={`${i}-${j}`}
              x={j * moduleSize}
              y={i * moduleSize}
              width={moduleSize}
              height={moduleSize}
              fill={foreground}
            />
          );
        }
      }
    }

    return (
      <svg
        id="qr-svg-export"
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        xmlns="http://www.w3.org/2000/svg"
      >
        <rect width={size} height={size} fill={background} />
        {blocks}
      </svg>
    );
  }, [value, size, foreground, background]);

  return qrcode;
};

export default QRCodeSVG;
