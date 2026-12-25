import React, { useEffect, useState } from "react";
import QRCode from "qrcode";

function QRAttendance() {
  const [qrCode, setQrCode] = useState("");

  useEffect(() => {
    const attendanceURL =
      window.location.origin + "/attendance";

    QRCode.toDataURL(attendanceURL)
      .then((url) => {
        setQrCode(url);
      })
      .catch((error) => {
        console.error("QR Error:", error);
      });
  }, []);

  return (
    <div>
      <h2>Event Attendance QR Code</h2>

      {qrCode ? (
        <img
          src={qrCode}
          alt="Attendance QR Code"
          width="200"
        />
      ) : (
        <p>QR Code Loading...</p>
      )}
    </div>
  );
}

export default QRAttendance;