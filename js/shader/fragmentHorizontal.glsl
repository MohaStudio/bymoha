/**
 * Spiral + WATER-DROP (cover-mapped, center-rotated) — Y FLIPPED + LINEAR SATURATION
 * Author: Tibi - FWDesign
 */

uniform sampler2D uTexture;
uniform float uDistortion;
uniform vec2  uvScale;
uniform vec2  uTextureSize;
uniform vec2  uQuadSize;
uniform vec2  uResolution;
uniform float uVisibility;
uniform float uOpacity;
uniform float uIntroOpacity;
uniform float uTime;
uniform vec3 uGradientColor;

uniform sampler2D uDistortionTexture;
uniform float uLiquidDisotrionStrength;
uniform vec2  uDistortionTextureSize;

uniform float uHover;   // 0..1
uniform vec2  uMouse;   // unused
uniform float uDarken;  // 0..1
uniform float uDarkenOpacity; // 0..1

varying vec2 vUv;

// --- utils ---
vec2 mirrored(vec2 uv){
    vec2 f = floor(uv);
    vec2 fracv = fract(uv);
    vec2 isOdd = mod(f, 2.0);
    return mix(fracv, 1.0 - fracv, isOdd);
}
vec2 rotate(vec2 uv, float a){
    float s = sin(a), c = cos(a);
    return vec2(uv.x*c - uv.y*s, uv.x*s + uv.y*c);
}
vec2 rotateAround(vec2 uv, vec2 pivot, float a){
    return rotate(uv - pivot, a) + pivot;
}
// COVER mapping (same as "twirl removed")
vec2 getUV(vec2 uv, vec2 texSize, vec2 quadSize){
    float texRatio  = texSize.y  > 0.0 ? (texSize.x / texSize.y) : 1.0;
    float quadRatio = quadSize.y > 0.0 ? (quadSize.x / quadSize.y) : 1.0;
    vec2 scale = vec2(1.0);
    if (texRatio > quadRatio) scale.x = texRatio / quadRatio;
    else                      scale.y = quadRatio / texRatio;
    return (uv - 0.5) * (1.0 / scale) + 0.5;
}

void main(){
    // Spiral orientation (rotate -90° around center) + swapped quad axes
    vec2 rotatedUV   = rotateAround(vUv, vec2(0.5), -3.14159265/2.0);
    vec2 quadSwapped = vec2(uQuadSize.y, uQuadSize.x);

    // COVER UV like the reference shader
    vec2 uvForTexture = getUV(rotatedUV, uTextureSize, quadSwapped);

    // Distortion (x-axis)
    vec2 uvForDistortion = vUv + uDistortion * 0.3;
    vec4 dTex = texture2D(uDistortionTexture, uvForDistortion);
    float distortionX = dTex.r * (10.0 * uLiquidDisotrionStrength) - (5.0 * uLiquidDisotrionStrength);
    vec2 distortedUV = uvForTexture + vec2(distortionX, 0.0) * uDistortion * 0.1;

    // WATER-DROP diffusion (cover-space metric)
    vec2 centered = distortedUV - 0.5;

    float texRatio  = uTextureSize.y  > 0.0 ? (uTextureSize.x / uTextureSize.y) : 1.0;
    float quadRatio = quadSwapped.y   > 0.0 ? (quadSwapped.x   / quadSwapped.y) : 1.0;
    vec2 scale = vec2(1.0);
    if (texRatio > quadRatio) scale.x = texRatio / quadRatio;
    else                      scale.y = quadRatio / texRatio;

    float aspectW = max(quadSwapped.x, 1e-6) / max(quadSwapped.y, 1e-6);
    vec2 metric = vec2(centered.x * scale.x * aspectW, centered.y * scale.y);

    float denom = 0.5 * length(vec2(scale.x * aspectW, scale.y));
    float r = clamp(length(metric) / max(denom, 1e-6), 0.0, 1.0);

    float band = 0.20;
    float influence = clamp((uHover + band - r) / max(band * 2.0, 1e-6), 0.0, 1.0);

    float targetScale = 0.95;
    float perPixelScale = mix(1.0, targetScale, influence);

    vec2 hoveredUV = centered * perPixelScale + 0.5;

    // Y-FLIP
    hoveredUV.y = 1.0 - hoveredUV.y;

    // Sample
    vec4 baseColor = texture2D(uTexture, mirrored(hoveredUV));

    // Gray/color mix by visibility (unchanged)
    float gray = dot(baseColor.rgb, vec3(0.299, 0.587, 0.114));
    vec4 grayColor = vec4(vec3(gray), baseColor.a);
    float aggressiveVisibility = smoothstep(0.5, 1.0, uVisibility);
    vec4 finalColor = mix(grayColor, baseColor, aggressiveVisibility);

    // ----- LINEAR (non-radial) SATURATION based on uHover -----
    // increase saturation uniformly with uHover (no radial mask)
    float satGain = 0.35; // tweak 0.2–0.6
    float luma    = dot(finalColor.rgb, vec3(0.299, 0.587, 0.114));
    vec3  luma3   = vec3(luma);
    finalColor.rgb = mix(luma3, finalColor.rgb, 1.0 + satGain * uHover);
    // ----------------------------------------------------------

    // Alpha & darken gradient
    
    finalColor.a *= uOpacity * uIntroOpacity;
    float gradientT = uDarken * 1.3; // left → right
    finalColor.rgb = mix(finalColor.rgb, uGradientColor, gradientT);

    

    gl_FragColor = finalColor;
}
