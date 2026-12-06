import { useState } from "react";
import {
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Maximize2,
  Upload,
  Image as ImageIcon,
} from "lucide-react";

const EXAMPLE_URL = "/data/example_circuit.svg";

export default function ImageViewer() {
  const [imageUrl, setImageUrl] = useState<string>(EXAMPLE_URL);
  const [zoom, setZoom] = useState(1);
  const isExample = imageUrl === EXAMPLE_URL;

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImageUrl(URL.createObjectURL(file));
    setZoom(1);
  };

  const zoomIn = () => setZoom((z) => Math.min(z + 0.25, 4));
  const zoomOut = () => setZoom((z) => Math.max(z - 0.25, 0.25));
  const reset = () => setZoom(1);
  const useExample = () => {
    setImageUrl(EXAMPLE_URL);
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
            {isExample ? "Example schematic" : "Uploaded image"} · Zoom{" "}
            {Math.round(zoom * 100)}%
          </p>
        </div>
        <div className="viewer-toolbar">
          {!isExample && (
            <button className="viewer-button" onClick={useExample}>
              <ImageIcon size={14} /> Use example
            </button>
          )}
          <label className="viewer-button">
            <Upload size={14} /> Upload image
            <input type="file" accept="image/*" onChange={handleFile} hidden />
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
          src={imageUrl}
          alt="Circuit schematic"
          style={{ transform: `scale(${zoom})` }}
        />
      </div>

      <small className="viewer-note">
        {isExample
          ? "Example schematic drawn for this prototype (BAT1, R1, LED1). SW1 is omitted because the data lists no SW1 terminals."
          : "Uploaded image is for viewing only and is not linked to the data."}
      </small>
    </section>
  );
}