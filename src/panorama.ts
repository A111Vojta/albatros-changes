const vertexSource = `
attribute vec2 aPosition;
void main() {
  gl_Position = vec4(aPosition, 0.0, 1.0);
}`;

const fragmentSource = `
precision highp float;
uniform vec2 uResolution;
uniform float uYaw;
uniform samplerCube uSky;
void main() {
  vec2 uv = gl_FragCoord.xy / uResolution;
  float aspect = uResolution.x / uResolution.y;
  float tanHalf = tan(radians(85.0) * 0.5);
  vec3 ray = normalize(vec3(
    (uv.x * 2.0 - 1.0) * tanHalf,
    (uv.y * 2.0 - 1.0) * tanHalf / aspect,
    -1.0
  ));
  vec3 cubeRay = vec3(ray.x, -ray.y, -ray.z);
  float cy = cos(uYaw);
  float sy = sin(uYaw);
  cubeRay = vec3(cubeRay.x * cy - cubeRay.z * sy, cubeRay.y, cubeRay.x * sy + cubeRay.z * cy);
  gl_FragColor = textureCube(uSky, cubeRay);
}`;

function shader(gl: WebGLRenderingContext, kind: number, source: string) {
  const result = gl.createShader(kind);
  if (!result) throw new Error('WebGL shader unavailable');
  gl.shaderSource(result, source);
  gl.compileShader(result);
  if (!gl.getShaderParameter(result, gl.COMPILE_STATUS)) throw new Error('WebGL shader compilation failed');
  return result;
}

async function loadFace(index: number) {
  const image = new Image();
  image.src = import.meta.env.BASE_URL + 'panorama/' + index + '.webp';
  await image.decode();
  return image;
}

export async function startPanorama(
  canvas: HTMLCanvasElement, toggle: HTMLButtonElement, preference: MediaQueryList,
  onPause: (paused: boolean) => void,
) {
  const gl = canvas.getContext('webgl', { antialias: false, alpha: false, depth: false, powerPreference: 'low-power' });
  if (!gl) return;
  const program = gl.createProgram();
  if (!program) return;
  const vertex = shader(gl, gl.VERTEX_SHADER, vertexSource);
  const fragment = shader(gl, gl.FRAGMENT_SHADER, fragmentSource);
  gl.attachShader(program, vertex);
  gl.attachShader(program, fragment);
  gl.linkProgram(program);
  gl.deleteShader(vertex);
  gl.deleteShader(fragment);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;

  const texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_CUBE_MAP, texture);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
  const faces = await Promise.all(Array.from({ length: 6 }, (_, index) => loadFace(index)));
  // Minecraft panorama order is forward, right, back, left, sky, ground.
  const targets = [
    gl.TEXTURE_CUBE_MAP_POSITIVE_Z, gl.TEXTURE_CUBE_MAP_POSITIVE_X,
    gl.TEXTURE_CUBE_MAP_NEGATIVE_Z, gl.TEXTURE_CUBE_MAP_NEGATIVE_X,
    gl.TEXTURE_CUBE_MAP_NEGATIVE_Y, gl.TEXTURE_CUBE_MAP_POSITIVE_Y,
  ];
  for (const [index, face] of faces.entries()) {
    gl.texImage2D(targets[index], 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, face);
  }
  gl.texParameteri(gl.TEXTURE_CUBE_MAP, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_CUBE_MAP, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_CUBE_MAP, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_CUBE_MAP, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  if (gl.getError() !== gl.NO_ERROR) return;

  gl.useProgram(program);
  const triangle = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, triangle);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const position = gl.getAttribLocation(program, 'aPosition');
  gl.enableVertexAttribArray(position);
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
  gl.uniform1i(gl.getUniformLocation(program, 'uSky'), 0);
  const resolution = gl.getUniformLocation(program, 'uResolution');
  const yawUniform = gl.getUniformLocation(program, 'uYaw');
  const smallScreen = matchMedia('(max-width: 680px)');
  const rotationSpeed = 2 * Math.PI / 180_000;
  let yaw = -0.12;
  let frame = 0;
  let lastDraw = 0;
  let paused = false;

  function draw() {
    if (!gl || gl.isContextLost()) return;
    gl.uniform1f(yawUniform, yaw);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  function resize() {
    if (!gl || gl.isContextLost()) return;
    const { clientWidth, clientHeight } = canvas;
    if (!clientWidth || !clientHeight) return;
    const maxPixels = smallScreen.matches ? 500_000 : 1_400_000;
    const scale = Math.min(1.25, Math.sqrt(maxPixels / Math.max(1, clientWidth * clientHeight)));
    const width = Math.max(1, Math.round(clientWidth * scale));
    const height = Math.max(1, Math.round(clientHeight * scale));
    if (canvas.width !== width) canvas.width = width;
    if (canvas.height !== height) canvas.height = height;
    gl.viewport(0, 0, width, height);
    gl.uniform2f(resolution, width, height);
    draw();
  }

  function render(timestamp: number) {
    if (!lastDraw || timestamp - lastDraw >= (smallScreen.matches ? 32 : 15)) {
      yaw = (yaw + (lastDraw ? Math.min(65, timestamp - lastDraw) : 0) * rotationSpeed) % (2 * Math.PI);
      draw();
      lastDraw = timestamp;
    }
    frame = requestAnimationFrame(render);
  }

  function updateMotion() {
    cancelAnimationFrame(frame);
    lastDraw = 0;
    toggle.hidden = preference.matches || !canvas.classList.contains('ready');
    if (!toggle.hidden && !paused && !document.hidden && document.body.dataset.view === 'overview' && canvas.clientWidth) {
      frame = requestAnimationFrame(render);
    }
  }

  toggle.addEventListener('click', () => {
    paused = !paused;
    onPause(paused);
    updateMotion();
  });
  preference.addEventListener('change', updateMotion);
  document.addEventListener('visibilitychange', updateMotion);
  window.addEventListener('resize', resize);
  window.addEventListener('hashchange', () => {
    resize();
    updateMotion();
  });
  canvas.addEventListener('webglcontextlost', () => {
    canvas.classList.remove('ready');
    updateMotion();
  });
  resize();
  canvas.classList.add('ready');
  updateMotion();
}
