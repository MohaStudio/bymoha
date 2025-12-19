/**
 * Shader Spiral Carousel PACKAGED v:1.0
 * Spipral vertex.
 * @author Tibi - FWDesign [https://webdesign-flash.ro/]
 * Copyright © Since 2006 All Rights Reserved.
 */

uniform float uRGBDistortionProgress; // Scroll distortion intensity
uniform float uVerticalGap; // Controls the curve interpolation
uniform float uRadius; // Bend radius
uniform float uCentralAngle; // Central angle of the segment
uniform vec2 uvScale; // UV scaling
uniform float uIntroTransition; // Intro transition
uniform float uHover; // Hover effect
uniform float uReflectionSplit; // Reflection split
uniform float uDistortion; // Distortion
uniform float uOpacity; // Opacity
uniform float uMeshIndex; // Mesh index
uniform float uIsReflection; // Is reflection
uniform float uTotalMeshes; // Time for animation
uniform float uFlipped; // Flipped effect
uniform float uCurveDistortionStrength; // Curve distortion strength

varying vec2 vUv; // Pass UVs to fragment shader

#include utils.glsl;

void main() {


    // Pass UVs to fragment shader
    vUv = uv;


    // Base position of the vertex
    vec3 newPos = position;


    // Calculate the angle for this vertex
    float angle = uCentralAngle + (newPos.x / uRadius);


    // Compute the perfect cumulative height
    // This integrates the vertical contributions of all previous meshes in the spiral
    float cumulativeHeight =  uVerticalGap * (angle / (2.0 * PI));


    // Adjust the vertical offset
    float verticalOffset = newPos.y + cumulativeHeight;


    // Compute the spiral's position
    vec3 bentPosition = vec3(
        sin(angle) * uRadius,    // X: Circular arrangement
        verticalOffset,          // Y: Perfectly aligned vertical spacing
        cos(angle) * uRadius     // Z: Circular depth
    );


    // Add scroll distortion along the X-axis
    float newDistortion = uDistortion;
    float scrollCurve = sin(PI * vUv.y) * newDistortion * uCurveDistortionStrength; // Sinusoidal curve based on vUv.y

    if (uReflectionSplit >= 0.5) {

        // Apply skew effect directly
        bentPosition.x += vUv.y * newDistortion * uCurveDistortionStrength; // Skew based on vUv.y
        bentPosition.x += scrollCurve * -0.9; // Add scroll distortion
    } 


    // Update position with distortion
    gl_Position = projectionMatrix * modelViewMatrix * vec4(bentPosition, 1.0);
}