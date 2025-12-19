/**
 * Shader Spiral Carousel PACKAGED v:1.0
 * Buldge fragment.
 * @author Tibi - FWDesign [https://webdesign-flash.ro/]
 * Copyright © Since 2006 All Rights Reserved.
 */

uniform sampler2D tDiffuse; // The input texture
uniform vec2 uResolution;  // The resolution of the viewport
uniform float uTime;       // Time for animations
uniform float uBulgeStrength; // Strength of the buldge effect

varying vec2 vUv;

vec2 distort(vec2 uv, vec2 center, float strength) {

    // Offset from the center
    vec2 offset = uv - center;
    float radius = length(offset);


    // Radial distortion factor
    float factor = smoothstep(0.0, 1.0, 1.0 - radius); // Smooth falloff
    factor = pow(factor, 2.0);  // Exponential falloff for smoother curves


    // Apply distortion
    vec2 distortedUV;
    if (strength > 0.0) {

        // Positive: Pull inward (buldge)
        distortedUV = uv - offset * strength * factor;
    } else {

        // Negative: Push outward (inverse buldge)
        distortedUV = uv + offset * abs(strength) * factor;


        // Adjust UVs to prevent bleeding on edges
        float scaleFactor = 1.0 + abs(strength) * radius * 0.5; // Adjusted scaling
        distortedUV = mix(center, distortedUV, 1.0 / scaleFactor);
    }

    return distortedUV;
}

void main() {

    vec2 center = vec2(0.5); // Center of the texture
    vec2 uv = vUv; // Normalized UV coordinates


    // Apply distortion
    uv = distort(uv, center, uBulgeStrength);


    // Clamp UVs to ensure no bleeding
    uv = clamp(uv, 0.0, 1.0);


    // Sample the texture
    gl_FragColor = texture2D(tDiffuse, uv);
}