/**
 * Shader Spiral Carousel PACKAGED v:1.0
 * Spiral vertex shader – Horizontal Spiral Version.
 * Author: Tibi - FWDesign [https://webdesign-flash.ro/]
 * Copyright © Since 2006 All Rights Reserved.
 */

uniform float uRGBDistortionProgress; // Scroll distortion intensity
uniform float uVerticalGap; // Controls the curve interpolation (now acts as horizontal gap)
uniform float uRadius; // Base radius of the spiral
uniform float uCentralAngle; // Central angle of the segment
uniform vec2 uvScale; // UV scaling
uniform float uIntroTransition; // Intro transition
uniform float uHover; // Hover effect
uniform float uReflectionSplit; // Reflection split
uniform float uDistortion; // Distortion
uniform float uOpacity; // Opacity
uniform float uMeshIndex; // Mesh index
uniform float uIsReflection; // Is reflection
uniform float uTotalMeshes; // Total meshes for animation
uniform float uFlipped; // Flipped effect
uniform float uCurveDistortionStrength; // Curve distortion strength

varying vec2 vUv; // Pass UVs to fragment shader

#include utils.glsl;

void main() {

    // Pass UVs to fragment shader
    vUv = uv;

    // Base position of the vertex
    vec3 newPos = position;

    // Calculate the angle for this vertex based on the x component.
    float angle = uCentralAngle + (newPos.x / uRadius);

    // Instead of using the y value for vertical offset,
    // combine the original y position with a gap based on the angle,
    // so that it contributes to the radial offset.
    float radialOffset = newPos.y + (uVerticalGap * (angle / (2.0 * PI)));

    // Increase the base radius by the computed radial offset to "unwind" the spiral horizontally.
    float currentRadius = uRadius + radialOffset;

    // Compute the spiral's position in the horizontal (x-z) plane.
    // All meshes lie on the same height (y = 0), forming a flat spiral.
    vec3 bentPosition = vec3(
        cos(angle) * currentRadius, // X: horizontal circular arrangement
        0.0,                        // Y: constant height (flat)
        sin(angle) * currentRadius   // Z: horizontal circular arrangement
    );

    // Add scroll distortion along the X-axis
    float newDistortion = uDistortion;
    float scrollCurve = sin(PI * vUv.y) * newDistortion * uCurveDistortionStrength; // Sinusoidal curve based on vUv.y

    if (uReflectionSplit >= 0.5) {
        // Apply skew effect directly based on UV y-coordinate
        bentPosition.x += vUv.y * newDistortion * uCurveDistortionStrength;
        bentPosition.x += scrollCurve * -0.9;
    } 

    // Final vertex position transformation
    gl_Position = projectionMatrix * modelViewMatrix * vec4(bentPosition, 1.0);
}
