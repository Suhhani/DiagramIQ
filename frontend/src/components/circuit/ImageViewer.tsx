
import { useEffect, useState } from "react";
import {
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Maximize2,
  Upload,
  Image as ImageIcon,
} from "lucide-react";

interface ImageViewerProps {
  imageUrl: string;
  circuitId: string;
}

export default function ImageViewer({
  imageUrl,
  circuitId,
}: ImageViewerProps) {
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const [zoom, setZoom] = useState(1);

  const displayedImage = uploadedImage || imageUrl;

  useEffect(() => {
    setUploadedImage(null);
    setZoom(1);
  }, [circuitId]);

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("Please select a valid image file.");
      return;
    }

    if (uploadedImage) {
      URL.revokeObjectURL(uploadedImage);
    }

    setUploadedImage(URL.createObjectURL(file));
    setZoom(1);
    e.target.value = "";
  };

  const zoomIn = () => setZoom((z) => Math.min(z + 0.25, 4));
  const zoomOut = () => setZoom((z) => Math.max(z - 0.25, 0.25));
  const reset = () => setZoom(1);

  const useCircuitImage = () => {
    if (uploadedImage) {
      URL.revokeObjectURL(uploadedImage);
    }

    setUploadedImage(null);
    setZoom(1);
  };

  const fullscreen = () => {
    document.getElementById("image-viewer-box")?.requestFullscreen();
  };

  return (
    <section className="panel">
      <div className="panel-heading">
        <div>
          <h3>Circuit image</h3>
          <p>
            {uploadedImage ? "Uploaded image" : circuitId}
            {" · "}Zoom {Math.round(zoom * 100)}%
          </p>
        </div>

        <div className="viewer-toolbar">
          {uploadedImage && (
            <button
              className="viewer-button"
              onClick={useCircuitImage}
            >
              <ImageIcon size={14} /> Use circuit image
            </button>
          )}

          <label className="viewer-button">
            <Upload size={14} /> Upload image
            <input
              type="file"
              accept="image/*"
              onChange={handleFile}
              hidden
            />
          </label>
        </div>
      </div>

      <div className="viewer-toolbar">
        <button className="viewer-button" onClick={zoomIn}>
          <ZoomIn size={14} /> Zoom in
        </button>

        <button className="viewer-button" onClick={zoomOut}>
          <ZoomOut size={14} /> Zoom out
        </button>

        <button className="viewer-button" onClick={reset}>
          <RotateCcw size={14} /> Reset
        </button>

        <button className="viewer-button" onClick={fullscreen}>
          <Maximize2 size={14} /> Full screen
        </button>
      </div>

      <div className="viewer-box" id="image-viewer-box">
        <img
          src={displayedImage}
          alt={`${circuitId} circuit schematic`}
          style={{
            transform: `scale(${zoom})`,
            maxWidth: "100%",
          }}
        />
      </div>

      <small className="viewer-note">
        {uploadedImage
          ? "Uploaded image is for viewing only and is not linked to the dataset."
          : `Displaying the original dataset image for ${circuitId}.`}
      </small>
    </section>
  );
}
