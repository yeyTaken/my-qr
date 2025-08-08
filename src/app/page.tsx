"use client";

import { useState, useEffect, useRef } from "react";
import { Input, Button } from "@heroui/react";
import QRCode from "react-qr-code";
import { TbDownload } from "react-icons/tb";

export default function Home() {
  const [urlInput, setUrlInput] = useState("https://");
  const [qrValue, setQrValue] = useState("");
  const [error, setError] = useState("");
  const [showColorPicker, setShowColorPicker] = useState(false);
  const qrContainerRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  function isValidUrl(str: string) {
    try {
      const prefixed =
        str.startsWith("http://") || str.startsWith("https://")
          ? str
          : "https://" + str;
      new URL(prefixed);
      return prefixed;
    } catch {
      return null;
    }
  }

  function getSiteName(url: string): string {
    try {
      const hostname = new URL(url).hostname;
      const parts = hostname.split(".");
      if (parts.length >= 2) return parts[parts.length - 2];
      return hostname;
    } catch {
      return "qr";
    }
  }

  useEffect(() => {
    setError("");
    setShowColorPicker(false);
    if (!urlInput || urlInput === "https://") {
      setQrValue("");
      return;
    }

    const validUrl = isValidUrl(urlInput);
    if (validUrl) {
      setQrValue(validUrl);
    } else {
      setQrValue("");
      setError("Por favor, insira um link válido.");
    }
  }, [urlInput]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setShowColorPicker(false);
      }
    }

    if (showColorPicker) {
      document.addEventListener("mousedown", handleClickOutside);
    } else {
      document.removeEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [showColorPicker]);

  function downloadQRCode() {
    if (!qrContainerRef.current) return;

    const svg = qrContainerRef.current.querySelector("svg");
    if (!svg) {
      setError("Erro ao encontrar o QR Code para download.");
      return;
    }

    const svgData = new XMLSerializer().serializeToString(svg);
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    const img = new Image();
    const size = 256;
    canvas.width = size;
    canvas.height = size;

    img.onload = () => {
      ctx?.clearRect(0, 0, size, size);
      ctx?.drawImage(img, 0, 0, size, size);
      const pngFile = canvas.toDataURL("image/png");
      const a = document.createElement("a");
      a.href = pngFile;
      a.download = `my-qr-${getSiteName(qrValue)}.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    };

    img.onerror = () => {
      setError("Erro ao gerar imagem do QR Code.");
    };

    img.src = "data:image/svg+xml;base64," + btoa(svgData);
  }

  return (
    <main className="min-h-screen flex flex-col items-center justify-center p-6 bg-gray-50">
      <h1 className="text-3xl font-bold mb-6">Gerador de QR Code</h1>

      <div className="max-w-md w-full space-y-4">
        <Input
          label="Link"
          placeholder="Cole o link aqui"
          value={urlInput}
          onValueChange={setUrlInput}
          isInvalid={!!error}
        />
        {error && (
          <span className="text-red-600 text-sm block mt-1">{error}</span>
        )}

        {qrValue && (
          <div className="flex flex-col items-center gap-4">
            {/* QR Code */}
            <div
              ref={qrContainerRef}
              className="bg-white p-4 rounded shadow"
            >
              <QRCode
                value={qrValue}
                size={256}
                fgColor="#000"
                bgColor="#fff"
              />
            </div>

            {/* Botões lado a lado */}
            <div className="w-[256px] flex items-center gap-3 relative">
              <Button color="default" variant="faded" onPress={downloadQRCode}>
                <TbDownload size={24} /> Baixar
              </Button>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
