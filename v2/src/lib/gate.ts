/** Whether this device should be given the live 3D model straight away. "ask": it probably can, but slowly, so the visitor decides. */
export function gate(): "yes" | "ask" | "no" {
  if (new URLSearchParams(window.location.search).has("3d") || sessionStorage.getItem("jawhara:3d") === "1") return "yes";
  const c = document.createElement("canvas"), gl = c.getContext("webgl2", { failIfMajorPerformanceCaveat: false }); if (!gl) return "no";
  const info = gl.getExtension("WEBGL_debug_renderer_info"), name = String(info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER)); gl.getExtension("WEBGL_lose_context")?.loseContext();
  const n = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
  if (/swiftshader|llvmpipe|software|basic render/i.test(name) || (n.deviceMemory ?? 8) <= 2 || n.connection?.saveData) return "ask";
  return "yes";
}
