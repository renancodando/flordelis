export const vertice = `#version 300 es
in vec2 centro, meia, rumo;
in vec4 resto; // profundidade, lado, giro, distância da ponta
in float corrida;
uniform vec2 tela;
uniform float sombra;
out vec2 vRumo;
out vec4 vResto;
out float vCorrida, vMeia;
void main() {
  vec2 p = centro + meia * mix(1.0, 1.4, sombra) + sombra * vec2(0.012, 0.02) * min(tela.y, 900.0);
  gl_Position = vec4(p.x / tela.x * 2.0 - 1.0, 1.0 - p.y / tela.y * 2.0, -resto.x * 0.5 - corrida * 0.02, 1.0);
  vRumo = rumo; vResto = resto; vCorrida = corrida; vMeia = length(meia);
}`

export const pixel = `#version 300 es
precision highp float;
in vec2 vRumo;
in vec4 vResto;
in float vCorrida, vMeia;
uniform vec3 cor;
uniform vec2 tela;
uniform vec4 buque;
uniform float sombra, densidade, temBuque;
uniform sampler2D flor;
out vec4 saida;
void main() {
  float m = abs(vResto.y);
  if (vResto.w < (1.0 - m) * vMeia * 1.3) discard;
  vec2 aqui = vec2(gl_FragCoord.x, tela.y * densidade - gl_FragCoord.y) / densidade;
  if (temBuque > 0.5 && vResto.x < 0.0) {
    vec2 uv = (aqui - buque.xy) / buque.zw;
    if (all(greaterThan(uv, vec2(0.0))) && all(lessThan(uv, vec2(1.0))) && texture(flor, uv).a > 0.45) discard;
  }
  if (sombra > 0.5) {
    saida = vec4(vec3(0.02, 0.0, 0.06), 1.0) * 0.26 * (1.0 - smoothstep(0.1, 1.0, m));
    return;
  }
  vec2 t = normalize(vRumo);
  float giro = clamp(vResto.z, -1.0, 1.0);
  vec2 lado = vec2(-t.y, t.x);
  float ondinha = sin(vCorrida * 95.0) * 0.1 + sin(vCorrida * 41.0 + 1.3) * 0.12;
  vec3 n = normalize(vec3(lado * (sqrt(1.0 - giro * giro) * 0.85 + vResto.y * 0.42) + t * ondinha, abs(giro) + 0.28));
  vec3 luz = normalize(vec3(-0.5, -0.75, 0.75));
  vec3 meio = normalize(luz + vec3(0.0, 0.0, 1.0));
  float claro = 0.5 + 0.5 * dot(n, luz);
  // cetim brilha atravessado no fio, por isso a faixa de luz corre quando a fita vira
  float fio = dot(normalize(vec3(t, ondinha)), meio);
  float cetim = pow(max(0.0, 1.0 - fio * fio), 22.0) * (0.35 + 0.65 * max(0.0, dot(n, meio)));
  vec3 c = cor * mix(0.34, 1.16, claro * claro * 1.15);
  c = mix(c, mix(cor, vec3(1.0), 0.72), cetim * 0.62);
  if (giro < 0.0) c *= 0.74;
  c *= 1.0 - 0.3 * smoothstep(0.8, 0.98, m);
  saida = vec4(c, 1.0);
}`

// RNCWEB
