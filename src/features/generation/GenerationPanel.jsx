import { useState } from "react";
import { Alert, Button, Paper, Typography } from "@mui/material";
import { Download, FileText, Image } from "lucide-react";

import useVCardQR from "./useVCardQR";
import { createCardPng, createCardSvg } from "./cardExport";

function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function getCardPreviewNode() {
  return document.querySelector('[data-card-export-root="true"]');
}

export default function GenerationPanel() {
  const { vCard, generationError, qr } = useVCardQR();
  const [exporting, setExporting] = useState("");
  const [exportError, setExportError] = useState("");

  const handleDownloadVCard = () => {
    if (!vCard) return;
    downloadBlob(
      new Blob([vCard], { type: "text/vcard;charset=utf-8" }),
      "contact.vcf",
    );
  };

  const prepareCard = () => {
    if (!qr.dataUrl) {
      throw new Error("The QR code is not ready yet. Wait for it to finish generating.");
    }

    const node = getCardPreviewNode();
    if (!node) {
      throw new Error("The complete card preview could not be found. Make sure the Business Card Preview is visible.");
    }
    return node;
  };

  const handleDownloadPng = async () => {
    setExportError("");
    setExporting("png");
    try {
      const blob = await createCardPng(prepareCard(), 3);
      downloadBlob(blob, "business-card.png");
    } catch (error) {
      setExportError(error.message || "Unable to export the complete card as PNG.");
    } finally {
      setExporting("");
    }
  };

  const handleDownloadSvg = async () => {
    setExportError("");
    setExporting("svg");
    try {
      const blob = await createCardSvg(prepareCard());
      downloadBlob(blob, "business-card.svg");
    } catch (error) {
      setExportError(error.message || "Unable to export the complete card as SVG.");
    } finally {
      setExporting("");
    }
  };

  const busy = Boolean(exporting);

  return (
    <section className="space-y-4">
      <div>
        <Typography variant="h5" fontWeight={600}>
          Generate &amp; Download
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Download your contact information or your complete designed business card.
        </Typography>
      </div>

      {generationError && <Alert severity="warning">{generationError}</Alert>}
      {qr.error && <Alert severity="error">{qr.error}</Alert>}
      {exportError && <Alert severity="error">{exportError}</Alert>}

      <div className="grid grid-cols-1 items-stretch gap-4 lg:grid-cols-2">
        <Paper variant="outlined" className="flex h-full flex-col rounded-xl p-4 sm:p-5">
          <div className="flex flex-1 flex-col gap-3">
            <div>
              <Typography variant="h6" fontWeight={600}>
                Contact Information
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Download the QR-enabled contact details as a VCF file. The recipient can import them into their phone's contacts.
              </Typography>
            </div>
            <div className="flex-1" />
            <Button
              fullWidth
              variant="contained"
              startIcon={<FileText size={17} />}
              onClick={handleDownloadVCard}
              disabled={!vCard || busy}
            >
              Download Contact VCF
            </Button>
          </div>
        </Paper>

        <Paper variant="outlined" className="flex h-full flex-col rounded-xl p-4 sm:p-5">
          <div className="flex flex-1 flex-col gap-3">
            <div>
              <Typography variant="h6" fontWeight={600}>
                Complete Business Card
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Export the entire card design, including its contact fields, QR code, colours, borders, and decorative elements.
              </Typography>
            </div>
            <div className="flex-1" />
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <Button
                fullWidth
                variant="outlined"
                startIcon={<Image size={17} />}
                onClick={handleDownloadPng}
                disabled={busy || !qr.dataUrl}
              >
                {exporting === "png" ? "Creating PNG..." : "Download Card PNG"}
              </Button>
              <Button
                fullWidth
                variant="outlined"
                startIcon={<Download size={17} />}
                onClick={handleDownloadSvg}
                disabled={busy || !qr.dataUrl}
              >
                {exporting === "svg" ? "Creating SVG..." : "Download Card SVG"}
              </Button>
            </div>
          </div>
        </Paper>
      </div>

      {busy && (
        <Typography variant="caption" color="text.secondary">
          Preparing your complete business card...
        </Typography>
      )}

      {qr.loading && (
        <Typography variant="caption" color="text.secondary">
          Preparing your QR code...
        </Typography>
      )}

      <Typography variant="caption" color="text.secondary">
        VCF contains importable contact information. PNG and SVG contain the visual card. A compatible phone can scan the QR code to recognize and save the contact.
      </Typography>
    </section>
  );
}
