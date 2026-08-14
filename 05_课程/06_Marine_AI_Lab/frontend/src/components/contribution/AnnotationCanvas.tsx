import { useEffect, useRef, useState } from "react";
import Konva from "konva";
import { Image as KonvaImage, Layer, Rect, Stage } from "react-konva";

import type { AnnotationBox } from "../../types/api";

type Props = {
  imageUrl: string;
  imageName: string;
  boxes: AnnotationBox[];
  onChange: (boxes: AnnotationBox[]) => void;
};

type DrawBox = { startX: number; startY: number; x: number; y: number; width: number; height: number };
type ResizeCorner = "nw" | "ne" | "se" | "sw";

export function AnnotationCanvas({ imageUrl, imageName, boxes, onChange }: Props) {
  const wrap = useRef<HTMLDivElement>(null);
  const stage = useRef<Konva.Stage>(null);
  const [image, setImage] = useState<HTMLImageElement>();
  const [canvasWidth, setCanvasWidth] = useState(720);
  const [selectedId, setSelectedId] = useState<string>();
  const [drawing, setDrawing] = useState<DrawBox>();

  useEffect(() => {
    const source = new window.Image();
    source.onload = () => setImage(source);
    source.src = imageUrl;
    return () => { source.onload = null; };
  }, [imageUrl]);
  useEffect(() => {
    const element = wrap.current;
    if (!element) return;
    const update = () => setCanvasWidth(Math.max(280, Math.floor(element.clientWidth)));
    update();
    const observer = new ResizeObserver(update);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  const width = canvasWidth;
  const height = image ? Math.round(width * image.naturalHeight / image.naturalWidth) : Math.round(width * 0.62);
  const imageBoxes = boxes.map((box) => ({ ...box, id: box.id ?? crypto.randomUUID(), x: box.x * width, y: box.y * height, width: box.width * width, height: box.height * height }));

  function point() {
    return stage.current?.getPointerPosition();
  }
  function begin(event: Konva.KonvaEventObject<MouseEvent | TouchEvent>) {
    if (!image || (event.target !== stage.current && event.target.name() !== "annotation-image")) return;
    const next = point();
    if (!next) return;
    setSelectedId(undefined);
    setDrawing({ startX: next.x, startY: next.y, x: next.x, y: next.y, width: 0, height: 0 });
  }
  function draw() {
    if (!drawing) return;
    const next = point();
    if (!next) return;
    const x = clamp(next.x, 0, width);
    const y = clamp(next.y, 0, height);
    setDrawing({ startX: drawing.startX, startY: drawing.startY, x: Math.min(drawing.startX, x), y: Math.min(drawing.startY, y), width: Math.abs(x - drawing.startX), height: Math.abs(y - drawing.startY) });
  }
  function finish() {
    if (!drawing) return;
    if (drawing.width >= 8 && drawing.height >= 8) {
      const box: AnnotationBox = { id: crypto.randomUUID(), class_name: "", x: drawing.x / width, y: drawing.y / height, width: drawing.width / width, height: drawing.height / height };
      onChange([...boxes, box]);
      setSelectedId(box.id);
    }
    setDrawing(undefined);
  }
  function updateBox(id: string, next: AnnotationBox) {
    onChange(boxes.map((box) => (box.id === id ? next : box)));
  }
  function transformEnd(box: AnnotationBox, node: Konva.Rect) {
    const scaleX = node.scaleX();
    const scaleY = node.scaleY();
    node.scaleX(1);
    node.scaleY(1);
    const fitted = fitBox({ x: node.x() / width, y: node.y() / height, width: node.width() * scaleX / width, height: node.height() * scaleY / height });
    updateBox(box.id ?? "", { ...box, ...fitted });
  }
  function resizeEnd(box: AnnotationBox, corner: ResizeCorner, node: Konva.Rect) {
    const absolute = node.getAbsolutePosition();
    const pointX = clamp(absolute.x / width, 0, 1);
    const pointY = clamp(absolute.y / height, 0, 1);
    const right = box.x + box.width;
    const bottom = box.y + box.height;
    const next = corner === "nw"
      ? { x: pointX, y: pointY, width: right - pointX, height: bottom - pointY }
      : corner === "ne"
        ? { x: box.x, y: pointY, width: pointX - box.x, height: bottom - pointY }
        : corner === "se"
          ? { x: box.x, y: box.y, width: pointX - box.x, height: pointY - box.y }
          : { x: pointX, y: box.y, width: right - pointX, height: pointY - box.y };
    const fitted = fitBox(next);
    if (fitted.width * width < 8 || fitted.height * height < 8) return;
    updateBox(box.id ?? "", { ...box, ...fitted });
  }

  return (
    <div className="annotation-canvas" ref={wrap}>
      <Stage ref={stage} width={width} height={height} onMouseDown={begin} onMouseMove={draw} onMouseUp={finish} onTouchStart={begin} onTouchMove={draw} onTouchEnd={finish}>
        <Layer>
          {image ? <KonvaImage image={image} name="annotation-image" width={width} height={height} listening /> : <Rect width={width} height={height} fill="#061523" />}
          {imageBoxes.map((box) => <Rect key={box.id} x={box.x} y={box.y} width={box.width} height={box.height} draggable onClick={() => setSelectedId(box.id)} onTap={() => setSelectedId(box.id)} onDragEnd={(event) => updateBox(box.id, { ...box, ...fitBox({ x: event.target.x() / width, y: event.target.y() / height, width: box.width / width, height: box.height / height }) })} dragBoundFunc={(position) => ({ x: clamp(position.x, 0, width - box.width), y: clamp(position.y, 0, height - box.height) })} stroke={box.class_name ? "#55d9d1" : "#f3b66c"} dash={box.class_name ? undefined : [7, 5]} strokeWidth={selectedId === box.id ? 3 : 2} fill="rgba(85, 217, 209, 0.08)" />)}
          {drawing ? <Rect x={drawing.x} y={drawing.y} width={drawing.width} height={drawing.height} stroke="#55d9d1" strokeWidth={2} dash={[7, 5]} /> : null}
          {imageBoxes.filter((box) => box.id === selectedId).map((box) => (["nw", "ne", "se", "sw"] as ResizeCorner[]).map((corner) => {
            const position = resizeHandlePosition(box, corner);
            const sourceBox = boxes.find((item) => item.id === box.id);
            return sourceBox ? <Rect key={`${box.id}-${corner}`} x={position.x} y={position.y} width={24} height={24} offsetX={12} offsetY={12} draggable fill="#55d9d1" stroke="#061523" strokeWidth={2} onDragEnd={(event) => resizeEnd(sourceBox, corner, event.target as Konva.Rect)} /> : null;
          }))}
        </Layer>
      </Stage>
      {!image ? <p>Loading {imageName}</p> : null}
    </div>
  );
}

function clamp(value: number, minimum: number, maximum: number) {
  return Math.min(maximum, Math.max(minimum, value));
}

function fitBox(box: Pick<AnnotationBox, "x" | "y" | "width" | "height">) {
  const width = Math.min(1, Math.max(0, box.width));
  const height = Math.min(1, Math.max(0, box.height));
  return { x: clamp(box.x, 0, 1 - width), y: clamp(box.y, 0, 1 - height), width, height };
}

function resizeHandlePosition(box: { x: number; y: number; width: number; height: number }, corner: ResizeCorner) {
  return {
    x: corner.includes("e") ? box.x + box.width : box.x,
    y: corner.includes("s") ? box.y + box.height : box.y,
  };
}
