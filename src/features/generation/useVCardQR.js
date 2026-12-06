import { useEffect, useMemo, useState } from "react";
import { useSelector } from "react-redux";
import QRCode from "qrcode";

import { generateVCard } from "./vCardGenerator";

export default function useVCardQR() {
  const fields = useSelector((state) => state.fields.fields);

  const [qr, setQr] = useState({
    dataUrl: "",
    svg: "",
    loading: false,
    error: "",
  });

  const generation = useMemo(() => {
    try {
      return {
        vCard: generateVCard(fields),
        error: "",
      };
    } catch (error) {
      return {
        vCard: "",
        error: error.message || "Unable to generate vCard.",
      };
    }
  }, [fields]);

  useEffect(() => {
    let cancelled = false;

    if (!generation.vCard) {
      setQr({
        dataUrl: "",
        svg: "",
        loading: false,
        error: "",
      });

      return () => {
        cancelled = true;
      };
    }

    setQr({
      dataUrl: "",
      svg: "",
      loading: true,
      error: "",
    });

    const options = {
      errorCorrectionLevel: "M",
      width: 360,
      margin: 2,
      color: {
        dark: "#172033",
        light: "#FFFFFF",
      },
    };

    async function createQR() {
      try {
        const [dataUrl, svg] = await Promise.all([
          QRCode.toDataURL(generation.vCard, options),
          QRCode.toString(generation.vCard, {
            ...options,
            type: "svg",
          }),
        ]);

        if (!cancelled) {
          setQr({
            dataUrl,
            svg,
            loading: false,
            error: "",
          });
        }
      } catch {
        if (!cancelled) {
          setQr({
            dataUrl: "",
            svg: "",
            loading: false,
            error: "Unable to generate the QR code.",
          });
        }
      }
    }

    createQR();

    return () => {
      cancelled = true;
    };
  }, [generation.vCard]);

  return {
    fields,
    vCard: generation.vCard,
    generationError: generation.error,
    qr,
  };
}
