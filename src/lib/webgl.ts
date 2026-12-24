type Run = (gl: WebGLRenderingContext, program: WebGLProgram) => () => void;

/**
 * Menyiapkan shader tanpa membuat halaman macet: baru dimulai saat kanvas hampir terlihat dan browser
 * sedang senggang, lalu menunggu kartu grafis selesai sebelum `run` dipanggil.
 */
export function whenReady(canvas: HTMLCanvasElement, options: WebGLContextAttributes, vert: string, frag: string, run: Run) {
  let stop: (() => void) | undefined;
  let timer = 0, dead = false;

  const start = () => {
    if (dead) return;
    const gl = canvas.getContext("webgl", { antialias: false, depth: false, stencil: false, powerPreference: "low-power", ...options });
    if (!gl) return;
    const parallel = gl.getExtension("KHR_parallel_shader_compile");
    const program = gl.createProgram()!;
    for (const [type, src] of [[gl.VERTEX_SHADER, vert], [gl.FRAGMENT_SHADER, frag]] as const) {
      const shader = gl.createShader(type)!;
      gl.shaderSource(shader, src);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
    }
    gl.linkProgram(program);
    const check = () => {
      if (dead) return;
      if (parallel && !gl.getProgramParameter(program, parallel.COMPLETION_STATUS_KHR)) {
        timer = window.setTimeout(check, 40);
        return;
      }
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
      gl.useProgram(program);
      stop = run(gl, program);
    };
    timer = window.setTimeout(check, 40);
  };

  const near = new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) return;
    near.disconnect();
    if ("requestIdleCallback" in window) requestIdleCallback(start, { timeout: 1500 });
    else timer = setTimeout(start, 200) as unknown as number;
  }, { rootMargin: "900px" });
  near.observe(canvas);

  return () => {
    dead = true;
    clearTimeout(timer);
    near.disconnect();
    stop?.();
  };
}
