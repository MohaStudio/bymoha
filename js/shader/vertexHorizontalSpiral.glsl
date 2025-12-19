/**
 * Shader Spiral Carousel PACKAGED v:1.0
 * Horizontal Inverted Spiral Vertex Shader.
 * (Spiral bending remains as-is; final position is used directly so that the spiral is oriented left-to-right)
 *
 * Author: Tibi - FWDesign [https://webdesign-flash.ro/]
 * Copyright © Since 2006 All Rights Reserved.
 */

uniform sampler2D uTexture; // Texture
uniform float uVerticalGap; // Vertical gap between segments
uniform float uNoiseSpeed; // Distortion
uniform float uRGBDistortionProgress; // Scroll distortion intensity
uniform float uCurveOffset; // Controls the curve interpolation
uniform float uRadius; // Bend radius
uniform float uCentralAngle; // Central angle of the segment
uniform vec2 uvScale; // UV scaling
uniform vec2 uQuadSize; // Quad size
uniform vec2 uTextureSize; // Texture size
uniform float uIntroTransition; // Intro transition
uniform float uHover; // Hover effect
uniform float uReflectionSplit; // Reflection split
uniform float uDistortion; // Distortion
uniform float uLiquidDisotrionStrength; // Liquid distortion strength
uniform float uCurveDistortionStrength;
uniform float uOpacity; // Opacity
uniform float uTime; // Time for animation
uniform float uNoiseFrequency; // Noise frequency
uniform float uNoiseAmplitude; // Noise amplitude

varying vec2 vUv; // Pass UVs to fragment shader
varying float vNoise;

#include utils.glsl;

void main() {

    // Pass UV coordinates.
    vUv = uv;

    // Get the original local vertex position.
    vec3 newPos = position;

    // Calculate the angle for this vertex (using newPos.x to drive the spiral).
    float angle = uCentralAngle + (newPos.x / uRadius);

    // Compute a cumulative offset using newPos.y plus a gap based on the angle.
    float cumulativeOffset = uVerticalGap * (angle / (2.0 * PI));
    float horizontalOffset = newPos.y + cumulativeOffset;

    // Compute the bent position.
    // • X: horizontal offset (progression along the spiral)
    // • Y: sin(angle)*uRadius (circular bending component)
    // • Z: cos(angle)*uRadius (circular bending component)
    newPos = vec3(
        horizontalOffset,         // X: horizontal progression remains in X
        sin(angle) * uRadius,     // Y: circular (vertical oscillation)
        cos(angle) * uRadius      // Z: depth (circular component)
    );

    // Add scroll distortion along the X-axis
    float newDistortion = uDistortion;
    float scrollCurveY = sin(PI * (1.0 - vUv.y)) * uCurveDistortionStrength * newDistortion;
    if(uReflectionSplit < 0.5) {
        newPos.y += vUv.y * newDistortion; // Skew based on vUv.y
        newPos.y += scrollCurveY * 0.9;
    }
     
    float noiseFreq = uNoiseFrequency;
    float noiseAmp = uNoiseAmplitude; 
    vec3 noisePos = vec3(newPos.x * noiseFreq + uTime * uNoiseSpeed, newPos.y, newPos.z);
    newPos.z += snoise(noisePos) * noiseAmp;

    vNoise = 0.5 + 0.5 * sin(newPos.x * 0.2 + newPos.y  * 0.2);
    
    // Update position with distortion
    gl_Position = projectionMatrix * modelViewMatrix * vec4(newPos, 1.0);
}
