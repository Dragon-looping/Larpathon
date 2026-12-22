import { useRef, useEffect } from "react";
import { Doom } from "./Art";
import { voidLayers } from "./pixels";
export function TitleScene() {
  const sky = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    sky.current!.getContext("2d")!.drawImage(voidLayers().sky, 0, 0);
  }, []);
  return (
    <>
      <canvas ref={sky} className="sky" width={512} height={288} aria-hidden />
      <Doom title />
    </>
  );
}
