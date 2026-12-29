import surface from "./press.frag?raw";

const vertex = `
  attribute vec2 xy;
  varying vec2 point;
  void main() {
    point = xy;
    gl_Position = vec4(xy, 0., 1.);
  }
`;

// The CSS pressing underneath is also the no-WebGL version.
export function createPress(canvas) {
  const gl = canvas.getContext("webgl", { alpha: false, antialias: false });
  if (!gl) return null;
  const program = gl.createProgram();
  for (const [type, code] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, surface],
  ]) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, code);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return null;
  }
  gl.useProgram(program);
  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 3, -1, -1, 3]),
    gl.STATIC_DRAW,
  );
  const coord = gl.getAttribLocation(program, "xy");
  gl.enableVertexAttribArray(coord);
  gl.vertexAttribPointer(coord, 2, gl.FLOAT, false, 0, 0);
  const time = gl.getUniformLocation(program, "seconds");
  const pointer = gl.getUniformLocation(program, "pointer");
  const pixel = gl.getUniformLocation(program, "pixel");
  const size = Math.min(
    1050,
    Math.round(canvas.clientWidth * window.devicePixelRatio),
  );
  canvas.width = canvas.height = size;
  gl.viewport(0, 0, size, size);
  gl.uniform1f(pixel, 2.58 / size);
  return {
    draw(seconds, x, y) {
      gl.uniform1f(time, seconds);
      gl.uniform2f(pointer, x, y);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      canvas.style.visibility = "visible";
    },
    dispose() {
      gl.deleteBuffer(buffer);
      gl.useProgram(null);
      gl.deleteProgram(program);
    },
  };
}
