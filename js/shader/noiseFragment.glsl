precision highp float;

uniform float uNoiseSize;
uniform vec2 uResolution;
uniform sampler2D tDiffuse;
uniform sampler2D uNoiseTex;
uniform float uBlurStrength;
uniform float uTime;
uniform float uMoveDiff;
uniform float uCurrMoveDiff;
uniform float uOpacity;
uniform vec3 uFadeColor;
uniform vec2 uNoiseFadeSize;
uniform float noiseBlurStrength;
uniform float uCenterY;
uniform float uSlideRatio;
uniform vec2 uQuadSize;
uniform float uIsMobile;

varying vec2 vUv;

float clamp01(float f) {
    return max(0.0, min(1.0, f));
}
vec2 clamp01(vec2 v) {
    return max(vec2(0.0), min(vec2(1.0), v));
}
float rand(float n) {
    return fract(sin(n) * 43758.5453123);
}
float rand(vec2 n) {
    return fract(sin(dot(n, vec2(12.9898, 4.1414))) * 43758.5453);
}
float noise(float p) {
    float fl = floor(p);
    float fc = fract(p);
    return mix(rand(fl), rand(fl + 1.0), fc);
}
float noise(vec2 n) {
    const vec2 d = vec2(0.0, 1.0);
    vec2 b = floor(n), f = smoothstep(vec2(0.0), vec2(1.0), fract(n));
    return mix(mix(rand(b), rand(b + d.yx), f.x), mix(rand(b + d.xy), rand(b + d.yy), f.x), f.y);
}
float sdBox(in vec2 p, in vec2 b) {
    vec2 d = abs(p)-b;
    return length(max(d, 0.0)) + min(max(d.x, d.y), 0.0);
}
float sdEllipse(in vec2 p, in vec2 ab) {
    p = abs(p);
    if (p.x > p.y) {
        p = p.yx;
        ab = ab.yx;
    }
    float l = ab.y * ab.y - ab.x * ab.x;
    float m = ab.x * p.x / l;
    float m2 = m * m;
    float n = ab.y * p.y / l;
    float n2 = n * n;
    float c = (m2 + n2 - 1.0) / 3.0;
    float c3 = c * c * c;
    float q = c3 + m2 * n2 * 2.0;
    float d = c3 + m2 * n2;
    float g = m + m * n2;
    float co;
    if (d < 0.0) {
        float h = acos(q / c3) / 3.0;
        float s = cos(h);
        float t = sin(h) * sqrt(3.0);
        float rx = sqrt(-c * (s + t + 2.0) + m2);
        float ry = sqrt(-c * (s - t + 2.0) + m2);
        co = (ry + sign(l) * rx + abs(g) / (rx * ry) - m) / 2.0;
    } else {
        float h = 2.0 * m * n * sqrt(d);
        float s = sign(q + h) * pow(abs(q + h), 1.0 / 3.0);
        float u = sign(q - h) * pow(abs(q - h), 1.0 / 3.0);
        float rx = -s - u - c * 4.0 + 2.0 * m2;
        float ry = (s - u) * sqrt(3.0);
        float rm = sqrt(rx * rx + ry * ry);
        co = (ry / sqrt(rm - rx) + 2.0 * g / rm - m) / 2.0;
    }
    vec2 r = ab * vec2(co, sqrt(1.0 - co * co));
    return length(r - p) * sign(p.y - r.y);
}

vec4 blur13(sampler2D image, vec2 uv, vec2 resolution, vec2 direction) {
    vec4 color = vec4(0.0);
    vec2 off1 = vec2(1.411764705882353) * direction;
    vec2 off2 = vec2(3.2941176470588234) * direction;
    vec2 off3 = vec2(5.176470588235294) * direction;
    color += texture2D(image, uv) * 0.1964825501511404;
    color += texture2D(image, uv + (off1 / resolution)) * 0.2969069646728344;
    color += texture2D(image, uv - (off1 / resolution)) * 0.2969069646728344;
    color += texture2D(image, uv + (off2 / resolution)) * 0.09447039785044732;
    color += texture2D(image, uv - (off2 / resolution)) * 0.09447039785044732;
    color += texture2D(image, uv + (off3 / resolution)) * 0.010381362401148057;
    color += texture2D(image, uv - (off3 / resolution)) * 0.010381362401148057;
    return color;
}

void main() {

   
    float appear = uOpacity;
    float invAppear = 1.0 - appear;
    vec2 uv = gl_FragCoord.xy / uResolution;
    float screenRatio = uResolution.x / uResolution.y;


    float height = uNoiseSize;
    float width = height * uSlideRatio;
    float s = 0.4 * min((uQuadSize.x - 40.0) / 390.0, uQuadSize.y / (390.0 / uSlideRatio));
    vec2 size = mix(vec2(width, height), vec2(s, s / uSlideRatio), uIsMobile);

    float round = 0.1;
    float centerX = uv.x - 0.5;
    centerX *= screenRatio;
    float distCenterBorderX = max(0.0, abs(centerX) - width * 0.5);
    distCenterBorderX /= 0.5 * (screenRatio - width);
    float signedDragSpeed = clamp(uCurrMoveDiff / 30.0, -1.0, 1.0);
    float dragSpeed = abs(signedDragSpeed);
    size *= 1.0 + 1.0 * dragSpeed;

    vec2 p = (2.0 * gl_FragCoord.xy - uResolution.xy) / uResolution.y;
    p.y += uCenterY;

    float d = mix(sdBox(p, size - round) - round, sdEllipse(p, size * vec2(0.7, 1.0) * (1.0 - 0.5 * dragSpeed)), 0.8);
    d *= mix(1.0, 0.8, uIsMobile);

    vec2 noiseUV = uv - 0.5;
    noiseUV.x += -sign(noiseUV.x);
    float xx = abs((uv.x - 0.5) / 0.5);
    noiseUV.x *= 1.0 - pow(xx, 0.5) * 0.8;
    noiseUV.y *= 1.0 - 0.6 * pow(abs(uv.x - 0.5) / 0.5, 1.5);
    noiseUV += 0.5;

    float noiseTime = uTime + uMoveDiff * 0.001;
    vec2 noiseUV2 = noiseUV * uResolution.y * 0.1;
    noiseUV2.x += noiseTime * -sign(uv.x - 0.5);
    noiseUV.x += noiseTime * 0.1 * -sign(uv.x - 0.5);

    float n = noise(noiseUV * 10.0);
    float n3 = noise(noiseUV2 * 100.0);
    n += n3 * 0.25;
    n *= smoothstep(0.0, 0.1, abs(p.x));

    float ssNoise = rand(mod(gl_FragCoord.xy + uTime, 1000.0));
    vec2 uvuv = uv - 0.5;
    float cx = abs(uv.x - 0.5) / 0.5;
    float r = -(cos(3.14159265359 * cx) - 1.0) * 0.5;
    uvuv.y *= 1.0 - mix(0.2, 0.03, uIsMobile) * smoothstep(0.0, 1.0, pow(cx, 1.5));
    uv = uvuv + vec2(0.5);

    float angle = smoothstep(0.0, 1.0, n) * 6.28318530718;
    vec2 dir = vec2(cos(angle), sin(angle));
    d = max(0.0, d);
    float dist = max(0.0, min(0.05, d * d * 0.05));
    vec2 colorUV = clamp01(uv + dir * dist);

    angle = smoothstep(0.0, 1.0, ssNoise) * 6.28318530718;
    dir = vec2(cos(angle), sin(angle));
    colorUV = clamp01(colorUV + dir * 0.01 * invAppear);

    vec4 color = texture2D(tDiffuse, colorUV);
    vec4 blurH = blur13(tDiffuse, colorUV, uResolution, vec2(uBlurStrength, 0.0)); // horizontal blur
    vec4 blurV = blur13(tDiffuse, colorUV, uResolution, vec2(0.0,uBlurStrength)); // vertical blur
    vec4 blurColor = mix(blurH, blurV, 0.5);


    float blurPower = clamp01(d * 9.0 + 1.0 * invAppear + 10.3 * dragSpeed);
    vec4 result = mix(color, blurColor, blurPower);

    result.rgb = mix(uFadeColor, result.rgb, 1.0 - 0.8 * ssNoise * mix(1.0, distCenterBorderX * 2.0, appear));

    vec4 prevColor = texture2D(tDiffuse, colorUV);
    float fadeStrength = 0.85;
    prevColor.rgb *= fadeStrength;
    prevColor.a *= fadeStrength;

    float motionPower = clamp01(1.0 - 0.5 * distCenterBorderX);
    result.rgb = mix(prevColor.rgb, result.rgb, motionPower);
    result.a = mix(prevColor.a, result.a, motionPower);

    vec2 borderSize = mix(uResolution, uNoiseFadeSize, appear);
    vec2 borderPower = clamp01((0.5 - abs(gl_FragCoord.xy / uResolution - 0.5)) / (borderSize / uResolution));
    borderPower = sin(borderPower * 3.14159265359 * 0.5);
    float border = borderPower.x * borderPower.y;
    result.rgb = mix(uFadeColor, result.rgb, border);

    result.rgb *= clamp01(pow(appear, 0.5));
    gl_FragColor = result;

}