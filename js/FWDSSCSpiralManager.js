/**
 * Shader Spiral Carousel PACKAGED v:1.0
 * Spiral manager.
 * @author Tibi - FWDesign [https://webdesign-flash.ro/]
 * Copyright © Since 2006 All Rights Reserved.
 */

import FWDSSCDisplayObject from "./FWDSSCDisplayObject";
import * as FWDSSC_THREE from 'three';

import fragmentHorizontal from "./shader/fragmentHorizontal.glsl";
import fragmentVertical from "./shader/fragmentVertical.glsl";
import vertexHorizontalSpiral from "./shader/vertexHorizontalSpiral.glsl";

import gridFragment from "./shader/gridFragment.glsl";
import vertexSimple from "./shader/vertexSimple.glsl";
import rippleFragment from "./shader/rippleFragment.glsl";
import finalSeneFragment from "./shader/finalSeneFragment.glsl";
import glitchFragment from "./shader/glitchFragment.glsl";
import waveFragment from "./shader/waveFragment.glsl";
import buldgeFragment from "./shader/buldgeFragment.glsl";
import noiseFragment from "./shader/noiseFragment.glsl";
import rippleDistortionFragment from "./shader/rippleDistortionFragment.glsl";
import vertexVerticalSpiral from "./shader/vertexVerticalSpiral.glsl";

import { GUI } from "dat.gui";
import FWDSSCUtils from "./FWDSSCUtils";

import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';
import { AfterimagePass } from 'three/examples/jsm/postprocessing/AfterimagePass.js';
import { FXAAShader } from 'three/examples/jsm/shaders/FXAAShader.js';


import Stats from 'stats.js';


export default class FWDSSCSpiralManager extends FWDSSCDisplayObject{

    static ERROR = 'error';
    static FIRST_IMAGE_LOADED = 'firstImageLoaded';
    static TEXTURES_LOADED = 'texturesLoaded';
    static OPEN_LIGHTBOX = 'openLightbox';
    static ITEM_UPDATE = 'itemUpdate';


    /*
     * Initialize
     */
    constructor(prt){

        super();
                
            // Main
            this.prt = prt;
            this.mainHolderDO = new FWDSSCDisplayObject('div');
            this.addChild(this.mainHolderDO);
            this.screen.className = 'fwdss-mesh-manager';
    
            this.data = this.prt.data;
            this.width = this.prt.width;
            this.height = this.prt.height;
            this.fontIcon = prt.fontIcon;
            this.screen.className = 'fwdssc-manager';
            this.style.overflow = 'visible';
            
            // 3D
            this.texturesAR = this.data.texturesAR;
            this.clock = new FWDSSC_THREE.Clock();
            this.oldElapsedTime = 0;
            this.totalItems = this.texturesAR.length;
            this.dataAR = this.data.dataAR;
            this.centerMeshId = 0;
            this.lastTime = 0;
            this.isDragging = false;
            this.destination = {x:0, y:0};
            this.cameraZ = 2;
            this.time = 0;
            this.isPlaying = true;
            this.isMobile = FWDSSCUtils.isMobile;
        
            // Scene
            this.scale = 1;
            this.renderer = new FWDSSC_THREE.WebGLRenderer({
                antialias: false, alpha: true, powerPreference: "high-performance"});
            this.pixelRatio = (Math.min(window.devicePixelRatio, 2));
            this.renderer.setClearColor(0x000000, 0);
        
            this.renderer.setPixelRatio(this.pixelRatio);
            
            this.renderer.setClearColor(new FWDSSC_THREE.Color(this.data.backgroundColor), 1);
            this.renderer.domElement.style.pointerEvents = 'none';
            this.mainHolderDO.screen.appendChild(this.renderer.domElement);
            
            this.camera = new FWDSSC_THREE.PerspectiveCamera( 70, this.width/this.height, 0.0001, 100 );
            this.camera.position.z = this.cameraZ;

            this.planeWidth = this.data.planeHeight;
            this.planeHeight = this.data.planeWidth;

            this.loader = new FWDSSC_THREE.TextureLoader();
            
            this.limitOpacity = this.data.limitOpacity;
            this.rotationYSpeed = 0;
            this.scrollSpeedStrength = this.data.scrollSpeedStrength;
            this.curveDistortionStrength = this.data.curveDistortionStrength;
            this.currentWave = 0;
            this.showStats = this.data.showStats;
            this.showGUI = this.data.showGUI;
            this.useIntro = this.data.useIntro;
            this.snap = this.data.snap;
            this.scrollScaleStrength = this.data.scrollScaleStrength;
            this.afterImage = this.data.afterImage;
            this.afterImageDumping = this.data.afterImageDumping;
            this.useBlackAndWhite = this.data.useBlackAndWhite;
            this.useOpacity = this.data.useOpacity;
            this.showMaskGradient = this.data.showMaskGradient;
            this.mouseRotation = this.data.mouseRotation;
            this.inverseTexture = this.data.inverseTexture;
            
            this.infinite = this.data.infinite; 
            this.opacityStrength = this.data.opacityStrength;
        
            this.mouse = {
                x: 0,
                y: 0,
                vX: 0,
                vY: 0,
                prevX: 0,
                prevY: 0,
            };
            this.prevMouse = { x: 0, y: 0 };
    
            this.rippleMouse = { x: 0, y: 0 };
            this.rippleMousePrev = { x: 0, y: 0 };
        
            this.targetSpeed = 0;
            this.targetMouseX = this.mouseX = 0;
            this.targetMouseY = this.mouseY = 0;
            this.speed = 0;
    
            this.carouselGeo = {
                x: this.data.x,
                y: this.data.y,
                z: this.data.z,
                rotationX: this.data.rotationX,
                rotationY: this.data.rotationY,
                rotationZ: this.data.rotationZ,
            }
    
            
            this.reflectionOpacity = this.data.reflectionOpacity;
            this.reflectionBlurStrength = this.data.reflectionBlurStrength;
            this.reflectionSize = this.data.reflectionSize;
            this.liquidDistortionStrength = this.data.liquidDistortionStrength;
            
            this.cameraPositionX = this.data.cameraPositionX;
            this.cameraPositionY = this.data.cameraPositionY;
            this.cameraRotationX = this.data.cameraRotationX;
            this.cameraRotationY = this.data.cameraRotationY;
            
            this.radius = this.data.radius;
            this.infinite = this.data.infinite;
            this.verticalGap = this.data.verticalGap; 
            this.horizontalGap = this.data.horizontalGap; // Vertical spacing per loop
            this.startIndex = 0;
            this.infiniteMehshTrheshold = 31; // Remember to add uneve number
            this.targetAngleOffset = null;
            this.goToActive = false;
            this.logoPath = this.data.logoPath;
            this.spiralOrientation = this.data.spiralOrientation;

            this.introSettings = {
                distortion: 0,
                opacity: 1,
                debug: false
            };
    
            
            // Initialize all...
            this.setupRippleFBO();


            if(this.spiralOrientation == 'horizontal'){
                this.addHorizontalMeshes();
            }else{
                this.addVerticalMeshes();
          
            }

            this.setupGradients();
            this.setupCaption();
            this.setupGrid();
            this.addPostProcessing();
            
            this.addDragEvent();
            this.addMouseMoveEvent();   
            this.setupGUI();
            this.setupStats();
            this.setupLogo();
            
            setTimeout(() => {
            this.startIntro();
            }, 100);
            this.resize();
            this.play();

    }


    /**
     * Setup logo 
     */
    setupLogo() {
        if (!this.logoPath) return;

        this.logoTexture = this.loader.load(
            this.logoPath,
            (texture) => {
                const image = texture.image;
                const width = image.naturalWidth || image.width;
                const height = image.naturalHeight || image.height;

             
                this.logoWidth = width;
                this.logoHeight = height;
                
                this.logoMesh = new FWDSSC_THREE.Mesh(
                    new FWDSSC_THREE.PlaneGeometry(1, 1, 1, 1),
                    new FWDSSC_THREE.MeshBasicMaterial({
                        map: texture,
                        transparent: true,
                        opacity:0,
                    })
                );
                this.logoMesh.position.z =this.carouselGeo.z /2;

                if(this.spiralOrientation == 'vertical'){
                    this.logoMesh.rotation.z = -Math.PI/2;
                    
                }

                this.scene.add(this.logoMesh);
               if(this.spiralOrientation == 'horizontal'){
                    this.resizeMesh(this.logoMesh, this.logoWidth, this.logoHeight, this.cameraZ);
                }else{
                    this.resizeMesh(this.logoMesh, this.logoWidth *2, this.logoHeight * 2, this.cameraZ);
                }
            }
        );
    }


    /**
     * Setup gradiennts
     */
    setupGradients(){

        // Convert background color to RGB
        const rgbColor = FWDSSCUtils.convertToRGB(this.prt.backgroundColor);

        
        // Create top gradient overlay
        this.topGradient = document.createElement("div");
        this.topGradient.style.position = "absolute";
        this.topGradient.style.top = "0";
        this.topGradient.style.left = "0";
        this.topGradient.style.width = "100%";
        this.topGradient.style.height = "50px";
        this.topGradient.style.background = `linear-gradient(to bottom, rgba(${rgbColor}, 1), rgba(${rgbColor}, 0))`;
        

        // Create bottom gradient overlay
        this.bottomGradient = document.createElement("div");
        this.bottomGradient.style.position = "absolute";
        this.bottomGradient.style.bottom = "0";
        this.bottomGradient.style.left = "0";
        this.bottomGradient.style.width = "100%";
        this.bottomGradient.style.height = "50px";
        this.bottomGradient.style.background = `linear-gradient(to top, rgba(${rgbColor}, 1), rgba(${rgbColor}, 0))`;
        

        if(this.showMaskGradient){
            this.mainHolderDO.screen.appendChild(this.topGradient);
            this.mainHolderDO.screen.appendChild(this.bottomGradient);
        }
    }


    /**
     * Update gradient mask visiblity
     */
    updateMaskGradient(){
        if(this.showMaskGradient){
            this.mainHolderDO.screen.appendChild(this.topGradient);
            this.mainHolderDO.screen.appendChild(this.bottomGradient);
        }else{
            this.mainHolderDO.screen.removeChild(this.topGradient);
            this.mainHolderDO.screen.removeChild(this.bottomGradient);
        }
    }


    /**
     * Setup caption
     */
    setupCaption(){
        
        this.useCaption = this.data.useCaption;
        this.captionPosition = this.data.captionPosition;
        this.captionOpacity = 0;
        this.textOpacity = 0;
        this.captionDO = new FWDSSCDisplayObject('div');
     
        this.captionY = -20000;
        
       
        if(this.spiralOrientation == 'horizontal'){
            this.captionDO.screen.className = 'fwdssc caption horizontal';
        }else{
            this.captionDO.screen.className = 'fwdssc caption vertical';
        }

        
        this.captionDO.screen.userSelect = 'none';
        
        this.captionDO.style.position = 'relative';
        this.captionDO.style.top = '0px';
        this.captionDO.style.display = 'inline-block'

        this.addChild(this.captionDO);

    }


    /**
     * Get closeset mesh to viewer.
     */
    getClosestMeshToViewer() {
        const cameraPosition = new FWDSSC_THREE.Vector3();
        this.camera.getWorldPosition(cameraPosition);
    
        let closestMesh = null;
        let minDistance = Infinity;
    
        this.meshesAR.forEach(({ mesh, reflectionMesh, hitMesh  }) => {
            hitMesh.updateMatrixWorld(true);
    
            // Compute the bounding box center for better accuracy
            const geometry = hitMesh.geometry;
            geometry.computeBoundingBox();
            const boundingBox = geometry.boundingBox;
    
            const center = new FWDSSC_THREE.Vector3();
            boundingBox.getCenter(center);
            center.applyMatrix4(hitMesh.matrixWorld); // Apply world transformation
    
            const distance = cameraPosition.distanceTo(center);
    
            if (distance < minDistance) {
                minDistance = distance;
                closestMesh = hitMesh;
            }
        });
    
        return closestMesh;
    }

     
    /**
     * Update caption
     */
    updateCaption(){
       
        if(!this.allowToShowCaption) return;
        this.textOpacity = FWDSSCUtils.remap(this.textOpacity, 0.85, 1, 0, 1);
       
        this.extraCaptionHeight = 0;
        
        this.currentMesh = this.meshesAR[this.centerMeshId]['hitMesh'];      

        let captionHTML = this.currentMesh.caption;

        if(this.currentMesh.meshId != this.prevCaptionMeshId){
            this.curTextId = this.currentMesh.meshId;
            this.captionDO.innerHTML = captionHTML;
        }
       
        const currentMeshPosition = FWDSSCUtils.getBendMeshScreenPosition(
            this.currentMesh,
            this.normalSpiralMeshGroup,
            this.camera,
            this.renderer
        );

        const dumyMeshPosition = FWDSSCUtils.getBendMeshScreenPosition(
            this.captionDumyMesh,
            this.normalSpiralMeshGroup,
            this.camera,
            this.renderer
        );
      
        const currentMeshPXSize = FWDSSCUtils.getBendMeshSizeInPX(
            this.captionDumyMesh,
            this.camera,
            this.renderer,
            this.scene
        );


        this.captionDO.style.opacity = this.textOpacity * this.captionOpacity;

        if (captionHTML) {
            const captionRect = this.captionDO.rect;
    
            this.captionY = Math.round(dumyMeshPosition.y - this.prt.globalY + currentMeshPXSize.height / 2);
         
        
            let targetX = currentMeshPosition.x - (this.prt.globalX + captionRect.width / 2);

            if(this.spiralOrientation == 'horizontal'){
                targetX = dumyMeshPosition.x - (this.prt.globalX + captionRect.width / 2);
            }


            // Apply updated positions (X always updates, Y updates if threshold is met)
            this.captionDO.style.transform = `translate(${targetX}px, ${ this.captionY}px)`;

            const extraHeight = Math.max(0, captionRect.bottom - this.prt.resizeHeight - this.prt.globalY);
            const targetHeight = this.prt.resizeHeight + extraHeight;
        
            if (!this.pixelRemainder) this.pixelRemainder = 0;
            let newHeight = 0;

            if (this.prt.isResizing) {
                newHeight = targetHeight;
            } else {
                const heightLerpFactor = 0.2;
                newHeight = this.prt.mainDO.height + (targetHeight - this.prt.mainDO.height) * heightLerpFactor;
            }
            newHeight = Math.round(newHeight);

            const roundedHeight = Math.round(newHeight);
            this.pixelRemainder = newHeight - roundedHeight;

            this.prt.stageContainer.style.height = `${Math.round(newHeight)}px`;
            this.prt.mainDO.height = newHeight;
           
            this.prevScale = this.scale;
  
        }

        this.prevCaptionMeshId = this.currentMesh.meshId;
    }


    /**
     * Setup ripple FBO.
     */
    setupRippleFBO(){
   
        if(this.sceneMesh) return;
     
        const renderTargetOptions = {
            format: THREE.RGBAFormat,
            minFilter: THREE.LinearFilter,
            magFilter: THREE.LinearFilter,
            depthBuffer: true,
            stencilBuffer: false,
            
        };

        this.sceneWebGL = new THREE.WebGLRenderTarget(this.width * this.pixelRatio, this.height * this.pixelRatio, renderTargetOptions);
        this.rippleWebGL = new THREE.WebGLRenderTarget(this.width * this.pixelRatio, this.height * this.pixelRatio, renderTargetOptions);


        // Load brush texture
        let brushSrc = './content/brush.png';
        if(this.prt.wpPluginPath){
            brushSrc = this.prt.wpPluginPath + 'content/brush.png';
        }
        const loader = new THREE.TextureLoader();
        this.brushTexture = loader.load(brushSrc);
       

        // Scene FBO
        this.scene = new THREE.Scene();

        this.sceneMaterial = new THREE.ShaderMaterial({
            side: THREE.DoubleSide,
            uniforms: {
                uTexture: { value: null } // Correctly defined uniform
            },
            transparent: true, // Moved outside the previous misplaced brackets
            vertexShader: vertexSimple,
            fragmentShader: rippleFragment
        });

        this.sceneMesh = new THREE.Mesh(
            new THREE.PlaneGeometry(1, 1, 1, 1),
            this.sceneMaterial
        );
       
       // this.scene.add(this.sceneMesh);


        // Ripple FBO
        this.rippleScene = new THREE.Scene();

        this.rippleMaterial = new THREE.MeshBasicMaterial({
            map: this.brushTexture,
            transparent: true
        });
       
        this.rippleMesh = new THREE.Mesh(
            new THREE.PlaneGeometry(1000, 1000, 1, 1),
            new THREE.MeshBasicMaterial({
                color: 0x000000,
                transparent: true
            })
        );
      
        this.resizeMesh(this.rippleMesh, this.width, this.height, this.cameraZ);
        this.rippleScene.add(this.rippleMesh);

        // Add brush
        this.brushMaterial = new THREE.MeshBasicMaterial({
            map: this.brushTexture,
            transparent: true
        });

        this.max = 100;
        const rippleGeometry = new THREE.PlaneGeometry(0.4, 0.4, 1, 1);
        this.sceneMeshesAR = [];
        for(let i = 0; i < this.max; i++){
            let material =  new THREE.MeshBasicMaterial({
                map: this.brushTexture,
                transparent: true,
                blending: THREE.AdditiveBlending,
                depthTest: false,
                depthWrite: false
            });

            let mesh = new THREE.Mesh(
                rippleGeometry,
                material
            );
            
            mesh.visible = false;
            mesh.scale.set(1, 1, 1);
            mesh.rotation.z = 2 * Math.PI/2 * Math.random();
        
            this.sceneMeshesAR.push(mesh);
            this.rippleScene.add(mesh);
        }
   

        // Add a full-screen quad to the final scene
        this.finalScene = new THREE.Scene();
        this.finalMaterial = new THREE.ShaderMaterial({
            uniforms: {
                uSceneTexture: { value: null }, // Scene texture
                uRippleTexture: { value: null }, // Ripple texture
            },
            vertexShader: vertexSimple,
            fragmentShader: finalSeneFragment,
            transparent: true,
        });
       

        this.finalQuad = new THREE.Mesh(
            new THREE.PlaneGeometry(1, 1, 1, 1),
            this.finalMaterial
        );
      
        this.finalScene.add(this.finalQuad);


        this.resize();
    }

    /**
     * Open url on window click
     */
    onWindowClickOpenUrl(e){
        if(this.introRunning) return;
        const wc = FWDSSCUtils.getViewportMouseCoordinates(e);

        if(FWDSSC.rlShowed){
            return;
        }
     
        if((!FWDSSCUtils.hitTest(this.prt.mainDO.screen, wc.x, wc.y))){
            return;
        }

        if(this.guiDomElement && (FWDSSCUtils.hitTest(this.guiDomElement, wc.x, wc.y))){
            return;
        }

        if(this.isGUIOpened){
            return;
        }   

      
        if(this.currentHoveredMesh && !this.isDragging && !this.introRunning){
           if(this.centerWrapId == this.hoveredId){
            
                let tempId = this.centerWrapId;
                let type = this.dataAR[this.centerWrapId]['clickType'];
              
                for (var i = 0; i<this.totalItems; i++){
                   
                    const typeIn = this.dataAR[i]['clickType'];

                    if ((i < this.centerWrapId) && (typeIn == 'link' || typeIn == 'none')){
                        tempId -= 1;
                    }
                };
              
                if(type == 'none'){
                    return;
                }
              
                if (type == "link"){
                    window.open(this.dataAR[this.centerWrapId]['link'], this.dataAR[this.centerWrapId]['target']);
                }else{
                    if(!this.data.useLightbox){
                       
                        this.dispatchEvent(
                            FWDSSCCarouselManager.ERROR,
                            { text: 'To enable the lightbox, set <span style="color:#ff0000;">Use Lightbox</span> to Yes' }
                        );
                        return;
                    }

                    this.dispatchEvent(FWDSSCSpiralManager.OPEN_LIGHTBOX, {id:tempId});
                }

               // window.open(this.currentHoveredMesh.url, this.currentHoveredMesh.target);
           }else{
                this.goToItem(this.hoveredId);
           }
        }
    }


    /**
     * Start intro.
     */
    startIntro(opts = {}) {
        
        this.style.cursor = 'grab';

        const { startOnId = 1, biasFrac = Math.max(4, this.totalItems/2), side = 'auto' } = opts;

        // Compute segment based on spiral orientation
        if (this.spiralOrientation === 'horizontal') {
            // Spiral around Y; arc is planeWidth; pitch uses verticalGap
            this.segmentAngle = (this.planeWidth / this.radius) + this.verticalGap;
        } else {
            // Spiral around X; arc is planeHeight; pitch uses horizontalGap
            this.segmentAngle = (this.planeHeight / this.radius) + this.horizontalGap;
        }

        // Find the start item by original meshId
        const startEntry =
            this.meshesAR.find(e => e.mesh && e.mesh.meshId === startOnId) ||
            this.meshesAR[0];
        if (!startEntry) return;

        // Pick side
        let sideSign = 1;
        if (side === 'left')  sideSign = -1;
        if (side === 'right') sideSign =  1;
        if (side === 'auto') {
            const aNowAuto = startEntry.mesh.material.uniforms.uCentralAngle.value || 0;
            sideSign = (aNowAuto >= 0) ? 1 : -1;
        }

        // Bias target angle (slightly off-center)
        const biasAngle = sideSign * (this.segmentAngle * biasFrac);

        // Absolute offset to place start item at biasAngle (NO wrapping)
        const aNow = startEntry.mesh.material.uniforms.uCentralAngle.value;
        const offset0 = biasAngle - aNow;

        // Apply once to ALL meshes (shift entire spiral)
        for (const { mesh } of this.meshesAR) {
            mesh.material.uniforms.uCentralAngle.value += offset0;
        }

        // Refresh bounds and force a wrap pass so items beyond limits wrap immediately
        this.updateMinAndMaxAngle();
        if (this.infinite && typeof this._forceWrapPass === 'function') this._forceWrapPass();

        // kill any intro/goTo residue that might fight us
        this._introActive   = false;
        this._introVel      = 0;
        this._goActive      = false;
        this._goVel         = 0;
        this._goActiveV     = false;
        this._goVelV        = 0;
        this.rotationYSpeed = 0;

        // Now rotate to meshId 0 (end at angle 0) using your existing spring in update()
        const endEntry = this.meshesAR.find(e => e.mesh && e.mesh.meshId === 0);
        if (endEntry) {
            if (this.spiralOrientation === 'horizontal') {
            this.goToTargetId   = 0;          // horizontal spring
            this._goActive      = true;
            this._goVel         = 0;
            this.goToSmoothTime = this.goToSmoothTime ?? 0.35;
            this._snapCooldown  = 0.25;
            } else {
            this.goToTargetIdV   = 0;         // vertical spring
            this._goActiveV      = true;
            this._goVelV         = 0;
            this.goToSmoothTimeV = this.goToSmoothTimeV ?? 0.35;
            this._snapCooldownV  = 0.25;      // avoid idle snap interfering
            }
        }

        // Captions (keep your timing)
        this.allowToShowCaption = false;
        setTimeout(() => {
            this.allowToShowCaption = true;
                FWDAnimation.to(this, 1, { captionOpacity: 1, delay: 0.4 });
                setTimeout(() => {
                if (this.logoMesh) {
                    FWDAnimation.to(this.logoMesh.material, 1, { opacity: 1});
                }
                this.positionThreshold = 40;
            }, 800);
        }, 1100);
    }


    /**
     * Add vertical meshes (spiral around X-axis; pitch along X using horizontalGap)
     */
    addVerticalMeshes() {
        this.totalItems = this.texturesAR.length;

        this.texturesAR.forEach((textureData, index) => {
            textureData.id = index;
            textureData.caption = this.dataAR[index].caption;
            textureData.url = this.dataAR[index].url;
            textureData.target = this.dataAR[index].target;
        });

        // Load displacement texture
        let dispSrc = './content/disp.png';
        if (this.prt.wpPluginPath) dispSrc = this.prt.wpPluginPath + 'content/disp.png';

        const loader = new FWDSSC_THREE.TextureLoader();
        this.displacementTexture = loader.load(dispSrc);
        this.displacementTexture.wrapS = this.displacementTexture.wrapT = FWDSSC_THREE.RepeatWrapping;
        this.displacementTexture.magFilter = this.displacementTexture.minFilter = FWDSSC_THREE.NearestFilter;
        this.displacementTexture.needsUpdate = true;

        this.raycaster = new FWDSSC_THREE.Raycaster();

        // Groups
        this.carouselMeshGroup = new FWDSSC_THREE.Group();
        this.scene.add(this.carouselMeshGroup);

        this.normalSpiralMeshGroup = new FWDSSC_THREE.Group();
        this.normalSpiralMeshGroup.visible = false; 
        this.scene.add(this.normalSpiralMeshGroup);

        this.meshesAR = [];
        this.normalMeshesAR = [];

        // Angular spacing (height wraps around X-axis) — includes horizontal pitch
        this.segmentAngle = (this.planeHeight / this.radius) + this.horizontalGap;


        // Pixel sizes for shader quad mapping
        const planeSizeInPx = FWDSSCUtils.getMeshSizeInPX(
            this.planeWidth, this.planeHeight, this.carouselGeo.z, this.camera, this.renderer
        );
        this.planeWidthInPx = planeSizeInPx.width;
        this.planeHeightInPx = planeSizeInPx.height;

        this.updateMinAndMaxAngle();

        const SEG_W = 40, SEG_H = 40; // match render density

        this.texturesAR.forEach((textureData, index) => {
            // RENDER MESH (shader)
            const geometry = new FWDSSC_THREE.PlaneGeometry(this.planeHeight, this.planeWidth, SEG_W, SEG_H);

            const material = new FWDSSC_THREE.ShaderMaterial({
                side: FWDSSC_THREE.DoubleSide,
                uniforms: {
                    uDarken: { value: 0 },
                    uTime: { value: 0 },
                    uRadius: { value: this.radius },
                    uDarkenOpacity: { value: 1 },
                    uGradientColor: { value: new FWDSSC_THREE.Color(this.data.backgroundColor) },
                    uCentralAngle: { value: (index - this.startIndex) * this.segmentAngle },
                    uVerticalGap: { value: this.verticalGap },        // NEW: used by shader (optional)
                    uHorizGap:   { value: this.horizontalGap },       // NEW
                    uSegmentAngle:{ value: this.segmentAngle },       // NEW
                    uInverseTexture: { value: this.inverseTexture ? 1 : 0 },
                    uPlaneHeight: { value: this.planeHeight },
                    uTotalMeshes: { value: this.totalItems },

                    uIsReflection: { value: 0 },
                    uMeshIndex: { value: index },
                    uMouse: { value: new FWDSSC_THREE.Vector2() },
                    uHover: { value: 0 },
                    uZoomStrength: { value: 1 },
                    uOpacity: { value: 1 },
                    uIntroOpacity: { value: 0 },
                    uVisibility: { value: 0 },
                    uIntroTransition: { value: 1 },
                    uTexture: { value: textureData.texture },
                    uResolution: { value: new FWDSSC_THREE.Vector2(this.width, this.height) },
                    uQuadSize: { value: new FWDSSC_THREE.Vector2(this.planeHeightInPx, this.planeWidthInPx) },
                    uTextureSize: { value: new FWDSSC_THREE.Vector2(textureData.width, textureData.height) },
                    uReflectionSplit: { value: 0.5 },
                    uDistortion: { value: 0 },
                    uDistortionTexture: { value: this.displacementTexture },
                    uDistortionTextureSize: { value: new FWDSSC_THREE.Vector2(257, 257) },
                    uLiquidDisotrionStrength: { value: this.liquidDistortionStrength },
                    uCurveDistortionStrength: { value: this.curveDistortionStrength }
                },
                vertexShader: vertexVerticalSpiral,
                fragmentShader: fragmentVertical,
                transparent: true,
            });

            const mesh = new FWDSSC_THREE.Mesh(geometry, material);

            mesh.frustumCulled = false;
            mesh.userData.order = index;
            mesh.meshId = index;
            mesh.wrapId = index;

            material.transparent = true;
            material.depthTest = true;
            material.depthWrite = true;

            this.carouselMeshGroup.add(mesh);

            // CPU-BENT HIT/WIREFRAME (must mirror render orientation)
            const hitGeometry = new FWDSSC_THREE.PlaneGeometry(
                this.planeHeight, this.planeWidth, 4, 4
            );

            const wireframeMaterial = new FWDSSC_THREE.MeshBasicMaterial({
                color: Math.random() * 0xffffff,
                wireframe: true,
                side: FWDSSC_THREE.DoubleSide
            });

            const hitMesh = new FWDSSC_THREE.Mesh(hitGeometry, wireframeMaterial);
            hitMesh.originalPositions = Float32Array.from(hitGeometry.attributes.position.array);
            hitMesh.originalUVs       = Float32Array.from(hitGeometry.attributes.uv.array);
            hitMesh.caption = textureData.caption;
            hitMesh.url = textureData.url;
            hitMesh.target = textureData.target;

            hitMesh.meshId = index;
            hitMesh.wrapId = index;
            hitMesh.frustumCulled = false;

            hitMesh.originalPositions = Float32Array.from(hitGeometry.attributes.position.array);

            this.normalSpiralMeshGroup.add(hitMesh);

            // Intro anim
            const baseDelay = 0.4, delayStep = 0.1;
            const half = Math.floor((this.totalItems - 1) / 2);
            const delay = (index === 0) ? baseDelay
            : (index <= half ? baseDelay + index * delayStep
                            : baseDelay + (this.totalItems - index) * delayStep);

            FWDAnimation.to(material.uniforms.uIntroOpacity, 2, { value: 1, delay });

            // Raycast pool
            this.meshesAR.push({ mesh, hitMesh });
        });


        // Caption dumy mesh
        this.dumyMehsGroup = new THREE.Group();
        this.dumyMehsGroup.visible = false;
        this.dumyMehsGroup.matrixAutoUpdate = true;
        this.scene.add(this.dumyMehsGroup);
        this.dumyMehsGroup.position.set(this.carouselGeo.x, this.carouselGeo.y, this.carouselGeo.z);
        this.dumyMehsGroup.rotation.set(this.carouselGeo.rotationX,0, this.carouselGeo.rotationZ);

        setTimeout(() => {
          
            const src = this.meshesAR[0].hitMesh;
            const frozenGeom = src.geometry.clone();

            const frozenMat = new FWDSSC_THREE.MeshBasicMaterial({
                color: 0xff0000,
                wireframe: true,
                transparent: true,
                depthTest: false,
                depthWrite: false,
            });

            const frozen = new FWDSSC_THREE.Mesh(frozenGeom, frozenMat);
            frozen.frustumCulled = false;
            frozen.renderOrder = 9999;
            frozen.matrixAutoUpdate = false;

            frozen.updateMatrix();
            this.dumyMehsGroup.add(frozen);
            this.captionDumyMesh = frozen;
        }, 10);


        // Transforms
        this.currentQuaternion = new FWDSSC_THREE.Quaternion();
        this.lastRotation = { x: 0, y: 0, z: 0 };

        this.carouselMeshGroup.position.set(this.carouselGeo.x, this.carouselGeo.y, this.carouselGeo.z);
        this.normalSpiralMeshGroup.position.set(this.carouselGeo.x, this.carouselGeo.y, this.carouselGeo.z);

        this.carouselMeshGroup.rotation.x = this.carouselGeo.rotationX;
        this.carouselMeshGroup.rotation.y = this.carouselGeo.rotationY;
        this.carouselMeshGroup.rotation.z = this.carouselGeo.rotationZ;

        // Click handler
        this.onWindowClickOpenUrl = this.onWindowClickOpenUrl.bind(this);
        window.addEventListener('click', this.onWindowClickOpenUrl);

        this.updateVerticalMehesFromProps();
    }


    /**
     * Mirrors the vertex shader using ONLY class props + per-mesh stored angle
     */
    updateVerticalMehesFromProps() {
        if (!this.meshesAR || !this.meshesAR.length) return;

        const TWO_PI = Math.PI * 2.0;
        const radius    = this.radius;                         // uRadius
        const vertGap   = this.verticalGap || 0.0;             // uVerticalGap
        const curveStr  = this.curveDistortionStrength || 0.0; // uCurveDistortionStrength
        const reflSplit = (this.reflectionSplit !== undefined) ? this.reflectionSplit : 0.5; // uReflectionSplit

        for (let i = 0; i < this.meshesAR.length; i++) {
            const { mesh, hitMesh } = this.meshesAR[i];

            // Distortion drive from your organic block (no shader reads)
            let distort = 0.0;
            if (mesh?.userData && typeof mesh.userData._distSm === 'number') {
            const d = mesh.userData._distSm * 6.0;
                distort = Math.max(-0.6, Math.min(0.6, d));
            } else if (this.distortion !== undefined) {
                distort = this.distortion;
            }

            const posAttr = hitMesh.geometry.attributes.position;
            const uvAttr  = hitMesh.geometry.attributes.uv;

            // Cache originals once
            if (!hitMesh.originalPositions) hitMesh.originalPositions = Float32Array.from(posAttr.array);
            if (!hitMesh.originalUVs)       hitMesh.originalUVs       = Float32Array.from(uvAttr.array);

            const origPos = hitMesh.originalPositions;
            const origUV  = hitMesh.originalUVs;
            const count   = posAttr.count;

            // Live per-mesh angle (kept in sync below)
            const centralAngle =
            (hitMesh.userData && typeof hitMesh.userData.a === 'number')
                ? hitMesh.userData.a
                : (((hitMesh.wrapId ?? hitMesh.meshId ?? i) - this.startIndex) * this.segmentAngle);

            for (let j = 0; j < count; j++) {
            const x = origPos[j * 3 + 0];
            const y = origPos[j * 3 + 1];
            const v = origUV[j * 2 + 1]; // only vUv.y used in distortion branch

            // vertex.glsl parity
            const angle = centralAngle + (x / radius);
            const cumulativeHeight = vertGap * (angle / TWO_PI);
            const verticalOffset = y + cumulativeHeight;

            let bx = Math.sin(angle) * radius;
            let by = verticalOffset;
            let bz = Math.cos(angle) * radius;

            // Distortion branch
            if (reflSplit >= 0.5 && (distort !== 0 || curveStr !== 0)) {
                const scrollCurve = Math.sin(Math.PI * v) * distort * curveStr;
                bx += v * distort * curveStr;   // skew
                bx += scrollCurve * -0.9;       // scroll distortion
            }

            posAttr.setXYZ(j, bx, by, bz);
            }

            posAttr.needsUpdate = true;
            hitMesh.geometry.computeBoundingSphere();
            // If you use a lit material (not wireframe): hitMesh.geometry.computeVertexNormals();
        }

        // Make sure the wire group matches shader group transforms, INCLUDING SCALE
        this.normalSpiralMeshGroup.position.copy(this.carouselMeshGroup.position);
        this.normalSpiralMeshGroup.rotation.copy(this.carouselMeshGroup.rotation);
        this.normalSpiralMeshGroup.scale.copy(this.carouselMeshGroup.scale);
        
        this.dumyMehsGroup.position.copy(this.carouselMeshGroup.position);
        this.dumyMehsGroup.rotation.copy(this.carouselMeshGroup.rotation);
    }


    /**
     * Update vertical rotation & position (spiral around X-axis).
     */
    updateVerticalRotationAndPosition() {

        // Basiscs
        this.segmentAngle = (this.planeHeight / this.radius) + this.horizontalGap; // height + pitch
        this.updateMinAndMaxAngle();
        this.rotationYSpeed *= Math.pow(0.97, this.deltaTime * 120);

        const clamp = FWDSSC_THREE.MathUtils.clamp;
        const shortestDelta = (from, to) => Math.atan2(Math.sin(to - from), Math.cos(to - from));
        const dt = clamp((this.deltaTime || 1 / 60), 1 / 240, 0.05);

        // Snap cooldown
        if (this._snapCooldownV === undefined) this._snapCooldownV = 0;
        this._snapCooldownV = Math.max(0, this._snapCooldownV - dt);

        // Spring state for goToItemVertical
        if (this._goActiveV === undefined) this._goActiveV = false;
        if (this._goVelV    === undefined) this._goVelV    = 0;
        if (this.goToSmoothTimeV === undefined) this.goToSmoothTimeV = 0.28;

        // Cancel goTo on user input
        if (this.isDragging && this._goActiveV) {
            this._goActiveV = false; this._goVelV = 0; this.goToTargetIdV = null; this._snapCooldownV = 0.35;
        }

        if (!this.isDragging && Math.abs(this.rotationYSpeed) > 0.02 && this._goActiveV) {
            this._goActiveV = false; this._goVelV = 0; this.goToTargetIdV = null; this._snapCooldownV = 0.2;
        }


         // Logo sway (up/down with return-to-center)
        if (this.logoMesh) {
            // one-time defaults (tweak to taste)
            if (this.logoSwayGainY === undefined) this.logoSwayGainY = 1.9;   // how far it moves per unit speed
            if (this.logoSwayMaxY  === undefined) this.logoSwayMaxY  = 0.8;   // clamp in world units
            if (this.logoSwayTauY  === undefined) this.logoSwayTauY  = 0.18;  // seconds to move ~63% toward target
            if (this.logoSwayFlipY === undefined) this.logoSwayFlipY = 1;     // set to -1 if direction feels inverted
            if (this._logoY        === undefined) this._logoY        = 0;

            // use same speed basis as your carousel (keeps feel consistent)
            const baseStep = this.rotationYSpeed * this.scrollSpeedStrength * -10;

            // target vertical offset from center (up/down)
            const targetY = this.logoSwayFlipY * baseStep * this.logoSwayGainY;

            // exponential smoothing toward target (returns to 0 when speed -> 0)
            const alpha = 1 - Math.exp(-dt / this.logoSwayTauY);
            this._logoY += (targetY - this._logoY) * alpha;

            // clamp and apply
            this._logoY = FWDSSC_THREE.MathUtils.clamp(this._logoY, -this.logoSwayMaxY, this.logoSwayMaxY);

            // apply final Y offset (keeping X/Z at 0, unless you want extra bobbing)
            this.logoMesh.position.set(0, this._logoY, this.carouselGeo.z/2);
        
        }

        // Spring step
        let goStep = 0;
        if (this._goActiveV && this.goToTargetIdV != null) {
            const targetEntry = this.meshesAR.find(e => e.mesh && e.mesh.meshId === this.goToTargetIdV);
            if (targetEntry && targetEntry.mesh?.material) {
                const a   = targetEntry.mesh.material.uniforms.uCentralAngle.value;
                const err = -a;
                const tau = Math.max(this.goToSmoothTimeV, 0.01);
                const w   = 2 / tau;
                this._goVelV = this._goVelV + (w*w*err - 2*w*this._goVelV) * dt;
                goStep = this._goVelV * dt;

                if (Math.abs(err) < 0.0008 && Math.abs(this._goVelV) < 0.0004) {
                    goStep = err;
                    this._goVelV = 0; this._goActiveV = false; this.goToTargetIdV = null; this._snapCooldownV = 0.15;
                }

            } else {
                this._goActiveV = false; this._goVelV = 0; this.goToTargetIdV = null;
            }
        }

        // Motion
        if (
            Math.abs(this.rotationYSpeed) < 0.0001 &&
            !this.isDragging && this.snap && !this.introRunning &&
            !this._goActiveV && this._snapCooldownV <= 0
        ) {
            // Mild center snapping when idle
            const sortedMeshes = this.meshesAR.slice().sort((a, b) =>
                a.mesh.material.uniforms.uCentralAngle.value -
                b.mesh.material.uniforms.uCentralAngle.value
            );

            let centerSortedIndex = 0, minAbsAngle = Infinity;
            sortedMeshes.forEach((entry, i) => {
                const ang = entry.mesh.material.uniforms.uCentralAngle.value;
                if (Math.abs(ang) < minAbsAngle) { minAbsAngle = Math.abs(ang); centerSortedIndex = i; }
                });
                sortedMeshes.forEach((entry, sortedIndex) => {
                    const targetMeshAngle = (sortedIndex - centerSortedIndex) * this.segmentAngle;
                    const m = entry.mesh.material;
                    m.uniforms.uCentralAngle.value = FWDSSC_THREE.MathUtils.lerp(
                    m.uniforms.uCentralAngle.value, targetMeshAngle, 0.05
                );
                // Keep CPU in sync
                entry.hitMesh.userData.a = m.uniforms.uCentralAngle.value;
            });

        }else if(this.infinite){
            const SCROLL_GAIN = 2;
            const baseStep = this.rotationYSpeed * this.scrollSpeedStrength * SCROLL_GAIN;

            // Update angles
            for (let i = 0; i < this.meshesAR.length; i++) {
                const entry = this.meshesAR[i];
                const m = entry.mesh.material;
                m.uniforms.uCentralAngle.value = m.uniforms.uCentralAngle.value - baseStep + goStep;

                // Keep shader in sync if you use it
                m.uniforms.uSegmentAngle.value = this.segmentAngle;
                m.uniforms.uHorizGap.value     = this.horizontalGap;
                m.uniforms.uVerticalGap.value  = this.verticalGap;

                // Keep CPU in sync
                entry.hitMesh.userData.a = m.uniforms.uCentralAngle.value;
            }

            // wrap
            for (let i = 0; i < this.meshesAR.length; i++) {
                const entry = this.meshesAR[i];
                const m = entry.mesh.material;
                const a = m.uniforms.uCentralAngle.value;

                if (a >= this.maxAngle + this.segmentAngle) {
                    const wrapped = this.meshesAR.splice(i, 1)[0];
                    const wrappedAngle = this.minAngle + (a - (this.maxAngle + this.segmentAngle));
                    wrapped.mesh.material.uniforms.uCentralAngle.value = wrappedAngle;

                    // CPU angle sync on wrapped entry
                    wrapped.hitMesh.userData.a = wrappedAngle;

                    this.meshesAR.unshift(wrapped);
                    i--;
                } else if (a <= this.minAngle - this.segmentAngle) {
                    const wrapped = this.meshesAR.splice(i, 1)[0];
                    const wrappedAngle = this.maxAngle + (a - (this.minAngle - this.segmentAngle));
                    wrapped.mesh.material.uniforms.uCentralAngle.value = wrappedAngle;

                    // CPU angle sync on wrapped entry
                    wrapped.hitMesh.userData.a = wrappedAngle;

                    this.meshesAR.push(wrapped);
                    i--;
                }
            }

        }else{
            
            // Non-infinite
            this.meshesAR.forEach((entry, index) => {
                const material = entry.mesh.material;
                const spiralOffset = index * this.segmentAngle;

                let meshAngle = material.uniforms.uCentralAngle.value;
                meshAngle = meshAngle - (this.rotationYSpeed * this.scrollSpeedStrength * 2) + goStep;

                if (!this._goActiveV) {
                    const minAngle = -this.maxAngle + spiralOffset;
                    const maxAngle =  spiralOffset;
                    const lerpFactor = 0.2;
                    if (meshAngle < minAngle) meshAngle = FWDSSCUtils.lerp(meshAngle, minAngle, lerpFactor);
                    else if (meshAngle > maxAngle) meshAngle = FWDSSCUtils.lerp(meshAngle, maxAngle, lerpFactor);
                }

                material.uniforms.uCentralAngle.value = meshAngle;
                material.uniforms.uSegmentAngle.value = this.segmentAngle;
                material.uniforms.uHorizGap.value     = this.horizontalGap;
                material.uniforms.uVerticalGap.value  = this.verticalGap;

                // keep CPU in sync
                entry.hitMesh.userData.a = meshAngle;
            });
        }

        // Distortion from actual applied angular step (organic)
        this.meshesAR.forEach(({ mesh }) => {
            const m = mesh.material;
            if (mesh.userData._prevA === undefined)
                mesh.userData._prevA = m.uniforms.uCentralAngle.value;

            const prevA = mesh.userData._prevA;
            const currA = m.uniforms.uCentralAngle.value;
            const appliedStep = shortestDelta(prevA, currA); // signed radians this frame

            let drive = appliedStep / Math.max(1e-6, (this.scrollSpeedStrength * 2));
            drive = clamp(drive, -0.12, 0.12);

            if (mesh.userData._distSm === undefined)
                mesh.userData._distSm = 0;

            // Smoothly interpolate
            mesh.userData._distSm += (drive - mesh.userData._distSm) * 0.25;

            // Clamp to max ±0.10 range
            mesh.userData._distSm = clamp(mesh.userData._distSm, -0.90, 0.09);

            // Apply distortion (scaled and clamped)
            m.uniforms.uDistortion.value = clamp(mesh.userData._distSm * 6.0, -0.6, 0.6);

            mesh.userData._prevA = currA;
        });

        // CPU bend (vertical) — NOW with verticalGap up/down
        this.updateVerticalMehesFromProps();

        // Center bookkeeping
        let centerMeshId = null, minAbsAngle = Infinity;
        this.meshesAR.forEach(({ mesh }, idx) => {
            const a = mesh.material.uniforms.uCentralAngle.value;
            if (Math.abs(a) < minAbsAngle) { minAbsAngle = Math.abs(a); centerMeshId = idx; }
        });
        this.centerMeshId = centerMeshId;
        this.centerWrapId = this.meshesAR[this.centerMeshId]?.mesh?.wrapId;

        // Painter order by |angle|
        const TWO_PI_LOCAL = Math.PI * 2;
        const items = this.meshesAR.map(({ mesh }) => {
            let a = mesh.material.uniforms.uCentralAngle.value;
            a = FWDSSC_THREE.MathUtils.euclideanModulo(a + Math.PI, TWO_PI_LOCAL) - Math.PI;
            const dist = Math.abs(a);
            return { mesh, a, dist };
        });
        items.sort((A, B) => (B.dist - A.dist) || (A.a - B.a));
        for (let i = 0; i < items.length; i++) items[i].mesh.renderOrder = i;
        if (this.logoMesh) this.logoMesh.renderOrder = items.length / 2;

        // Caption / base rotations / scale / mirror =====
        if (this.useCaption) this.updateCaption?.();


        // Visibility
        const VISIBILITY_GAIN   = 1.8;  // >1 widens the visible arc for meshes
        const VISIBILITY_FLOOR  = 0.35; // never let mesh visibility drop below this
        const TEXT_ARC_MULT     = 1.8;  // >1 widens the text-visible arc
        const TEXT_GAMMA        = 0.7;  // <1 brightens (more visible); >1 darkens
        const TEXT_FLOOR        = 0.6;  // never let text opacity drop below this

        this.meshesAR.forEach(({ mesh }, index) => {
        const material = mesh.material;
        const meshAngle = material.uniforms.uCentralAngle.value;

        const centerAngle = 0;
        const rawDelta = Math.abs(meshAngle - centerAngle);
        const distance = Math.min(rawDelta, Math.PI * 2 - rawDelta);

        // widen & soften mesh visibility ramp
        const visibilityThreshold = this.segmentAngle * VISIBILITY_GAIN;
        const fadeOutRange = visibilityThreshold * 0.7;

        let visibility = 1.0 - FWDSSC_THREE.MathUtils.smoothstep(
            distance, visibilityThreshold, visibilityThreshold + fadeOutRange
        );

        // clamp extremes / keep behavior for B&W mode
        if (meshAngle > Math.PI || meshAngle < -Math.PI) visibility = 0;
        if (!this.useBlackAndWhite) visibility = 1.0;
        else visibility = Math.max(VISIBILITY_FLOOR, visibility);

        material.uniforms.uVisibility.value = visibility;

        // TEXT OPACITY (caption)
        if (this.useCaption) {
            // widen arc where text is readable
            const halfMeshWidthAngle = (this.planeWidth / this.radius) * 0.5 * TEXT_ARC_MULT;

            // base ramp
            let t = 1.0 - FWDSSC_THREE.MathUtils.smoothstep(distance, 0.0, halfMeshWidthAngle);

            // brighten with gamma + enforce a floor
            t = Math.pow(Math.max(0.0, t), TEXT_GAMMA);
            t = Math.max(TEXT_FLOOR, t);

            // if you only drive the center caption:
            if (index === this.centerMeshId) this.textOpacity = t;

            // if your shader has a per-mesh text uniform, you could also do:
            // material.uniforms.uTextOpacity && (material.uniforms.uTextOpacity.value = t);
        }
        });


        // Opacity
        const fadeStart        = this.fadeStart        ?? Math.PI * 1.6;
        const fadeEnd          = this.fadeEnd          ?? Math.PI * 2.;
        const opacityStartFrac = this.opacityStartFrac ?? .30;
        const opacityEase      = this.opacityEase      ?? 1.5;

        this.meshesAR.forEach(({ mesh }) => {
            const uniforms = mesh.material.uniforms;
            const meshAngle = uniforms.uCentralAngle.value;
            const absAngle  = Math.abs(meshAngle);

            let targetOpacity = 1.0;
            if (absAngle > fadeStart && this.limitOpacity) {
                const dist = Math.min(absAngle - fadeStart, fadeEnd - fadeStart);
                const fadeFactor = dist / Math.max(1e-6, (fadeEnd - fadeStart));
                targetOpacity = 1.0 - fadeFactor;
            }

            const deadZoneAngle   = opacityStartFrac * Math.PI;
            const angleFromStart  = Math.max(0, absAngle - deadZoneAngle);
            const angleInfluence0 = angleFromStart / Math.max(1e-6, (Math.PI - deadZoneAngle));
            const angleInfluence  = Math.pow(angleInfluence0, opacityEase);
            const opacityAdjustment = angleInfluence * (1 - this.opacityStrength);
            targetOpacity *= (1 - opacityAdjustment);

            uniforms.uOpacity.value = clamp(targetOpacity, 0, 1);
        });

       // BASE ROTATIONS (GUI)
        const baseRotationX = this.carouselGeo.rotationX;
        const baseRotationY = this.carouselGeo.rotationY;
        const baseRotationZ = this.carouselGeo.rotationZ;

        // Remap mouse range 0..1 → -0.5..0.5 (swap x/y like in your first block)
        let mouseX = this.mouse.y - 0.5;
        let mouseY = this.mouse.x - 0.5;


        if (!this.mouseRotation) {
            mouseX = 0;
            mouseY = 0;
        }

        const mouseFactor = 0.02; // sensitivity, same as above

        // Build target Euler from base + mouse tilt
        let targetRotX = (baseRotationX + mouseX * mouseFactor) * 1.6;
        let targetRotY = baseRotationY; // keep Y as your geometry's target Y
        let targetRotZ = (baseRotationZ + mouseY * mouseFactor * -2.6);

        // Mobile: freeze tilt
        if (this.isMobile) {
            targetRotX = baseRotationX;
            targetRotY = baseRotationY;
            targetRotZ = baseRotationZ;
        }

        // Create target quaternion from target Euler
        const targetQuat = new FWDSSC_THREE.Quaternion().setFromEuler(
        new FWDSSC_THREE.Euler(targetRotX, targetRotY, targetRotZ, 'XYZ')
        );

        // Smoothly slerp without accumulating deltas
        const lerpFactor = 0.12; // keep close to your first block's 0.12
        this.carouselMeshGroup.quaternion.slerp(targetQuat, lerpFactor);

        // ---------- SCALE BY SPEED ----------
        this.rotationYSpeed = FWDSSC_THREE.MathUtils.clamp(this.rotationYSpeed, -10, 10);
        const scale = FWDSSC_THREE.MathUtils.clamp(1 + Math.abs(this.rotationYSpeed * this.scrollScaleStrength * 2), 0, 1.2);
        this.carouselMeshGroup.scale.set(scale, scale, scale);


        // Your previous code subtracted PI/2 on Z; do it via quaternion so we stay in the same math space
        const zShift = new FWDSSC_THREE.Quaternion().setFromAxisAngle(
        new FWDSSC_THREE.Vector3(0, 0, 1),
        -Math.PI / 2
        );
        this.normalSpiralMeshGroup.quaternion.multiply(zShift);

        // Mirror on X like you had (scale (-1,1,1))
        this.normalSpiralMeshGroup.position.copy(this.carouselMeshGroup.position);
        this.normalSpiralMeshGroup.rotation.copy(this.carouselMeshGroup.rotation);
       
        this.normalSpiralMeshGroup.scale.set(1, 1, 1);
   
    }

     /**
     * Go to item by meshId
     */
    goToItem(targetId) {

        // Find entry + index
        const idx = this.meshesAR.findIndex(e => e.mesh && e.mesh.meshId === targetId);
        if (idx === -1) return;
        const entry = this.meshesAR[idx];

        if (this.spiralOrientation === 'horizontal') {

            // Existing horizontal behavior (unchanged)
            this.goToTargetId = targetId;
            this._goActive    = true;   // enable spring in horizontal update
            this._goVel       = 0;      // reset angular spring velocity

        } else {

            // Vertical behavior (matches your vertical update loop keys)
            this.goToTargetIdV = targetId;
            this._goActiveV    = true;  // enable spring in vertical update
            this._goVelV       = 0;     // reset angular spring velocity

            // Prevent idle snap & inertia from fighting the spring
            this._snapCooldownV = 0.35;
            this.rotationYSpeed = 0;

            // Initialize CPU angle, so hitMesh starts from the same value (optional but snappy)
            if (entry?.hitMesh) {
            entry.hitMesh.userData.a = entry.mesh.material.uniforms.uCentralAngle.value;
            }
        }

        // Center bookkeeping
        this.centerMeshId = idx;                              // index in meshesAR
        this.centerWrapId = entry.mesh?.wrapId ?? null;

        // Event (compat + richer payload)
        this.dispatchEvent(FWDSSCSpiralManager.ITEM_UPDATE, {
            id: this.centerMeshId,       // legacy consumers
            index: this.centerMeshId,    // explicit index
            meshId: targetId,            // the requested meshId
            wrapId: this.centerWrapId    // current wrap identity
        });
    }



    /**
     * Update vertical min/max angle
     */
    updateMinAndMaxAngle() {
        if (this.infinite) {
            this.maxAngle = (this.segmentAngle * (this.totalItems - 1) / 2);
            this.minAngle = -this.maxAngle;
        } else {
            this.maxAngle = this.segmentAngle * (this.totalItems - 1);
            this.minAngle = 0;
        }
    }



    /**
     * Add horizontral meshes
     */
    addHorizontalMeshes() {

        this.totalItems = this.texturesAR.length;
      
        // Update texture data
        this.texturesAR.forEach((textureData, index) => {
            textureData.id = index;
            textureData.caption = this.dataAR[index].caption;
            textureData.url = this.dataAR[index].url;
            textureData.target = this.dataAR[index].target;
        });
      
        // Load displacement texture
        let dispSrc = './content/disp.png';
        if (this.prt.wpPluginPath) {
            dispSrc = this.prt.wpPluginPath + 'content/disp.png';
        }

        const loader = new FWDSSC_THREE.TextureLoader();
        this.displacementTexture = loader.load(dispSrc);
        this.displacementTexture.wrapS = this.displacementTexture.wrapT = FWDSSC_THREE.RepeatWrapping;
        this.displacementTexture.magFilter = FWDSSC_THREE.NearestFilter;
        this.displacementTexture.minFilter = FWDSSC_THREE.NearestFilter;
        this.displacementTexture.needsUpdate = true;
      
        this.raycaster = new FWDSSC_THREE.Raycaster();
      
        // Create groups for carousel
        this.carouselMeshGroup = new FWDSSC_THREE.Group();
        this.scene.add(this.carouselMeshGroup);
        this.normalSpiralMeshGroup = new FWDSSC_THREE.Group();
        this.normalSpiralMeshGroup.visible = false;
        this.scene.add(this.normalSpiralMeshGroup);
      
        this.meshesAR = [];
        this.normalMeshesAR = [];
      
        // Calculate angular spacing
        this.segmentAngle = (this.planeWidth / this.radius) + this.verticalGap;
      
        const planeSizeInPx = FWDSSCUtils.getMeshSizeInPX(this.planeWidth, this.planeHeight, this.carouselGeo.z, this.camera, this.renderer);

        this.planeWidthInPx = planeSizeInPx.width;
        this.planeHeightInPx = planeSizeInPx.height;
      
      
        this.updateMinAndMaxAngle();
        
        this.texturesAR.forEach((textureData, index) => {

            // Create main carousel mesh (visual)
            const geometry = new FWDSSC_THREE.PlaneGeometry(this.planeWidth, this.planeHeight, 30, 30);
            const material = new FWDSSC_THREE.ShaderMaterial({
                uniforms: {
                    uDarken: { value: 0 },
                    uTime: { value: 0 },
                    uDarkenOpacity: { value: 1 },
                    uGradientColor: { value: new FWDSSC_THREE.Color(this.data.backgroundColor) },
                    uRadius: { value: this.radius },
                    uCentralAngle: { value: (index - this.startIndex) * this.segmentAngle },
                    uVerticalGap: { value: this.horizontalGap }, // Note: shader expects uVerticalGap = horizontalGap
                    uPlaneHeight: { value: this.planeHeight },
                    uTotalMeshes: { value: this.totalItems },
                    uIsReflection: { value: 0 },
                    uMeshIndex: { value: index },
                    uMouse: { value: new FWDSSC_THREE.Vector2() },
                    uHover: { value: 0 },
                    uZoomStrength: { value: 1 },
                    uOpacity: { value: 1 },
                    uIntroOpacity: { value: 0 },
                    uVisibility: { value: 0 },
                    uIntroTransition: { value: 1 },
                    uTexture: { value: textureData.texture },
                    uResolution: { value: new FWDSSC_THREE.Vector2(this.width, this.height) },
                    uQuadSize: { value: new FWDSSC_THREE.Vector2(this.planeHeightInPx, this.planeWidthInPx ) },
                    uTextureSize: { value: new FWDSSC_THREE.Vector2(textureData.height, textureData.width) },
                    uReflectionSplit: { value: 0.1 },
                    uDistortion: { value: 0 },
                    uDistortionTexture: { value: this.displacementTexture },
                    uDistortionTextureSize: { value: new FWDSSC_THREE.Vector2(257, 257) },
                    uLiquidDisotrionStrength: { value: this.liquidDistortionStrength },
                    uCurveDistortionStrength: { value: this.curveDistortionStrength }
                },
                vertexShader: vertexHorizontalSpiral,
                fragmentShader: fragmentHorizontal,
                side: FWDSSC_THREE.DoubleSide,
                transparent: true, 
                depthTest: false,
            });
      
            const mesh = new FWDSSC_THREE.Mesh(geometry, material);
            mesh.frustumCulled = false;
            mesh.userData.order = index;
            mesh.meshId = index;
            mesh.wrapId = index;

           
           
            material.blending = FWDSSC_THREE.NormalBlending;
            this.carouselMeshGroup.add(mesh);

      
            // Create the hitMesh for interactions
            let hitGeometry = new FWDSSC_THREE.PlaneGeometry(this.planeWidth, this.planeHeight, 2, 2);
            const wireframeMaterial = new FWDSSC_THREE.MeshBasicMaterial({
                color: Math.random() * 0xffffff,
                wireframe: true,
                side: FWDSSC_THREE.DoubleSide,
                depthTest: true,
                transparent: false,
            });

            const hitMesh = new FWDSSC_THREE.Mesh(hitGeometry, wireframeMaterial);
            hitMesh.caption = textureData.caption;
            hitMesh.url = textureData.url;
            hitMesh.target = textureData.target;
            hitMesh.meshId = index;
            hitMesh.wrapId = index;
          
      
            // Store original hitMesh positions (from the flat plane geometry)
            const originalPositions = Float32Array.from(hitGeometry.attributes.position.array);
            hitMesh.originalPositions = originalPositions;
      
  
            const positions = hitGeometry.attributes.position.array;
            for (let i = 0; i < positions.length; i += 3) {
                const origX = originalPositions[i];       // from flat plane (drives angle)
                const origY = originalPositions[i + 1];     // from flat plane (drives horizontal offset)
      
                const centralAngle = (index - this.startIndex) * this.segmentAngle;
                const angle = centralAngle + (origX / this.radius);
                const cumulativeOffset = this.horizontalGap * (angle / (2 * Math.PI));
                const horizontalOffset = origY + cumulativeOffset;
      
                // Compute the final positions (as in vertex shader):
                const finalX = Math.sin(angle) * this.radius;    // final X = sin(angle)*radius
                const finalY = -horizontalOffset;                // final Y = -(origY + cumulativeOffset)
                const finalZ = Math.cos(angle) * this.radius;      // final Z = cos(angle)*radius
      
                positions[i]     = finalX;
                positions[i + 1] = finalY;
                positions[i + 2] = finalZ;
            }
            hitGeometry.attributes.position.needsUpdate = true;
      
            this.normalSpiralMeshGroup.add(hitMesh);
      
            // Intro animation
            const baseDelay = 0.4;
            const delayStep = 0.1;
            let delay;
            if (index === 0) {
                delay = baseDelay;
            } else if (index <= Math.floor((this.totalItems - 1) / 2)) {
                delay = baseDelay + (index * delayStep);
            } else {
                delay = baseDelay + ((this.totalItems - index) * delayStep);
            }
            FWDAnimation.to(material.uniforms.uIntroOpacity, 2, {
                value: 1,
                delay: delay
            });
      
            // Add to raycaster array.
            this.meshesAR.push({ mesh: mesh, hitMesh: hitMesh });
        });

        // Caption dumy mesh
        this.dumyMehsGroup = new THREE.Group();
        this.dumyMehsGroup.visible = false;
        this.dumyMehsGroup.matrixAutoUpdate = true;
        this.scene.add(this.dumyMehsGroup);
        this.dumyMehsGroup.position.set(this.carouselGeo.x, this.carouselGeo.y, this.carouselGeo.z);
        this.dumyMehsGroup.rotation.set(this.carouselGeo.rotationX,0, this.carouselGeo.rotationZ);

        setTimeout(() => {
          
            const src = this.meshesAR[0].hitMesh;
            const frozenGeom = src.geometry.clone();

            const frozenMat = new FWDSSC_THREE.MeshBasicMaterial({
                color: 0xff0000,
                wireframe: true,
                transparent: true,
                depthTest: false,
                depthWrite: false,
            });

            const frozen = new FWDSSC_THREE.Mesh(frozenGeom, frozenMat);
            frozen.rotateZ(-Math.PI/2);
            frozen.frustumCulled = false;
            frozen.renderOrder = 9999;
            frozen.matrixAutoUpdate = false;

            frozen.updateMatrix();
            this.dumyMehsGroup.add(frozen);
            this.captionDumyMesh = frozen;
        }, 10);

      
        // Set group positions/rotations to match exactly.
        this.currentQuaternion = new FWDSSC_THREE.Quaternion();
        this.lastRotation = { x: 0, y: 0, z: 0 };
      
        this.carouselMeshGroup.position.set(this.carouselGeo.x, this.carouselGeo.y, this.carouselGeo.z);
        this.normalSpiralMeshGroup.position.set(this.carouselGeo.x, this.carouselGeo.y, this.carouselGeo.z);
        this.carouselMeshGroup.rotation.x = this.carouselGeo.rotationX;
        this.carouselMeshGroup.rotation.y = this.carouselGeo.rotationY;
        this.carouselMeshGroup.rotation.z = this.carouselGeo.rotationZ;
        
 
        // Add mesh click event.
        this.onWindowClickOpenUrl = this.onWindowClickOpenUrl.bind(this);
        window.addEventListener('click', this.onWindowClickOpenUrl);
    }
    

    /**
     * Upodate horizontal rotation and position
     */
    updateHorizontalRotationAndPosition() {
      
        // Basics
        this.segmentAngle = (this.planeWidth / this.radius) + this.verticalGap; // width + pitch
        this.rotationYSpeed *= Math.pow(0.97, this.deltaTime * 120);

        const clamp = FWDSSC_THREE.MathUtils.clamp;
        const shortestDelta = (from, to) => Math.atan2(Math.sin(to - from), Math.cos(to - from));
        const dt = clamp((this.deltaTime || 1/60), 1/240, 0.05);

        // Snap cooldown so auto behaviors don't "re-grab" right after drag
        if (this._snapCooldown === undefined) this._snapCooldown = 0;
        this._snapCooldown = Math.max(0, this._snapCooldown - dt);

        // Spring state for goToItem
        if (this._goActive === undefined) this._goActive = false;
        if (this._goVel    === undefined) this._goVel    = 0;
        if (this.goToSmoothTime === undefined) this.goToSmoothTime = 0.28;

        // CANCEL goTo immediately on user drag or strong user input
        if (this.isDragging && this._goActive) {
            this._goActive = false;
            this._goVel = 0;
            this.goToTargetId = null;
            this._snapCooldown = 0.35; // small delay before any auto-snap resumes
        }

        // Also cancel if user is actively spinning fast via wheel/trackpad
        if (!this.isDragging && Math.abs(this.rotationYSpeed) > 0.02 && this._goActive) {
            this._goActive = false;
            this._goVel = 0;
            this.goToTargetId = null;
            this._snapCooldown = 0.2;
        }

        // Spring step for goToItem (single common step applied to all meshes)
        let goStep = 0; // +radians this frame (we ADD this to each mesh's angle)
        if (this._goActive && this.goToTargetId != null) {
            const targetEntry = this.meshesAR.find(e => e.mesh && e.mesh.meshId === this.goToTargetId);
            if (targetEntry && targetEntry.mesh?.material) {
            const a   = targetEntry.mesh.material.uniforms.uCentralAngle.value;
            const err = -a; // drive to absolute 0 (no 2π wrapping)

            const tau = Math.max(this.goToSmoothTime, 0.01);
            const w   = 2 / tau;
            this._goVel = this._goVel + (w*w*err - 2*w*this._goVel) * dt;
            goStep = this._goVel * dt; // <- add this to every mesh angle

            if (Math.abs(err) < 0.0008 && Math.abs(this._goVel) < 0.0004) {
                goStep = err;                 // final nudge to exact 0
                this._goVel = 0;
                this._goActive = false;
                this.goToTargetId = null;
                this._snapCooldown = 0.15;    // small grace after landing
            }
            } else {
            this._goActive = false;
            this._goVel = 0;
            this.goToTargetId = null;
            }
        }


        // Logo sway (left/right with return-to-center)
        if (this.logoMesh) {
            // one-time defaults (tweak to taste)
            if (this.logoSwayGain === undefined) this.logoSwayGain = 1.0;   // how far it moves per unit speed
            if (this.logoSwayMax  === undefined) this.logoSwayMax  = 1.8;   // clamp in world units
            if (this.logoSwayTau  === undefined) this.logoSwayTau  = 0.18;  // seconds to move ~63% toward target
            if (this.logoSwayFlip === undefined) this.logoSwayFlip = 1;     // set to -1 if direction feels inverted
            if (this._logoX       === undefined) this._logoX       = 0;

            // use same speed basis as your carousel uses (keeps feel consistent)
            const baseStep = this.rotationYSpeed * this.scrollSpeedStrength * -10;

            // target horizontal offset from center (left/right)
            const targetX = this.logoSwayFlip * baseStep * this.logoSwayGain;

            // exponential smoothing toward target (returns to 0 when speed -> 0)
            const alpha = 1 - Math.exp(-dt / this.logoSwayTau);
            this._logoX += (targetX - this._logoX) * alpha;

            // clamp and apply
            this._logoX = FWDSSC_THREE.MathUtils.clamp(this._logoX, -this.logoSwayMax, this.logoSwayMax);
            this.logoMesh.position.set(this._logoX, 0, 0); // keep Y/Z at 0; change if you want bobbing/_depth
        }

        // Motion
        if (
            Math.abs(this.rotationYSpeed) < 0.0001 &&
            !this.isDragging &&
            this.snap &&
            !this.introRunning &&
            !this._goActive &&
            this._snapCooldown <= 0
        ) {
            // mild center snapping when idle
            const sortedMeshes = this.meshesAR.slice().sort((a, b) =>
                a.mesh.material.uniforms.uCentralAngle.value -
                b.mesh.material.uniforms.uCentralAngle.value
            );
            let centerSortedIndex = 0, minAbsAngle = Infinity;
            sortedMeshes.forEach((entry, i) => {
                const ang = entry.mesh.material.uniforms.uCentralAngle.value;
                if (Math.abs(ang) < minAbsAngle) { minAbsAngle = Math.abs(ang); centerSortedIndex = i; }
            });

            sortedMeshes.forEach((entry, sortedIndex) => {
                const targetMeshAngle = (sortedIndex - centerSortedIndex) * this.segmentAngle;
                entry.mesh.material.uniforms.uCentralAngle.value = FWDSSC_THREE.MathUtils.lerp(
                    entry.mesh.material.uniforms.uCentralAngle.value,
                    targetMeshAngle,
                    0.05
                );
            });

        } else if (this.infinite) {

            // INFINITE: use the same step as non-infinite so drag strength is consistent ----
            const SCROLL_GAIN = 2;
            const baseStep = this.rotationYSpeed * this.scrollSpeedStrength * SCROLL_GAIN;

            // Update all angles exactly once
            for (let i = 0; i < this.meshesAR.length; i++) {
                const m = this.meshesAR[i].mesh.material;
                m.uniforms.uCentralAngle.value = m.uniforms.uCentralAngle.value - baseStep + goStep;
            }

            // Wrap
            for (let i = 0; i < this.meshesAR.length; i++) {
                const entry = this.meshesAR[i];
                const m = entry.mesh.material;
                const a = m.uniforms.uCentralAngle.value;

                if (a >= this.maxAngle + this.segmentAngle) {
                    const wrapped = this.meshesAR.splice(i, 1)[0];
                    const wrappedAngle = this.minAngle + (a - (this.maxAngle + this.segmentAngle));
                    wrapped.mesh.material.uniforms.uCentralAngle.value = wrappedAngle;
                    this.meshesAR.unshift(wrapped);
                    i--;
                } else if (a <= this.minAngle - this.segmentAngle) {
                    const wrapped = this.meshesAR.splice(i, 1)[0];
                    const wrappedAngle = this.maxAngle + (a - (this.minAngle - this.segmentAngle));
                    wrapped.mesh.material.uniforms.uCentralAngle.value = wrappedAngle;
                    this.meshesAR.push(wrapped);
                    i--;
                }
            }

        } else {
            // NON-INFINITE: per-mesh update; skip clamp while goTo is active ----
            this.meshesAR.forEach(({ mesh }, index) => {
                const material = mesh.material;
                const spiralOffset = index * this.segmentAngle;

                let meshAngle = material.uniforms.uCentralAngle.value;
                meshAngle = meshAngle - (this.rotationYSpeed * this.scrollSpeedStrength * 2) + goStep;

                if (!this._goActive) {
                    const minAngle = -this.maxAngle + spiralOffset;
                    const maxAngle =  spiralOffset;
                    const lerpFactor = 0.2;
                    if (meshAngle < minAngle) meshAngle = FWDSSCUtils.lerp(meshAngle, minAngle, lerpFactor);
                    else if (meshAngle > maxAngle) meshAngle = FWDSSCUtils.lerp(meshAngle, maxAngle, lerpFactor);
                }

                material.uniforms.uCentralAngle.value = meshAngle;
            });
        }

        // Distortion from actual applied angular step (organic)
        this.meshesAR.forEach(({ mesh }) => {
            const m = mesh.material;
            if (mesh.userData._prevA === undefined)
                mesh.userData._prevA = m.uniforms.uCentralAngle.value;

            const prevA = mesh.userData._prevA;
            const currA = m.uniforms.uCentralAngle.value;
            const appliedStep = shortestDelta(prevA, currA); // signed radians this frame

            let drive = appliedStep / Math.max(1e-6, (this.scrollSpeedStrength * 2));
            drive = clamp(drive, -0.12, 0.12);

            if (mesh.userData._distSm === undefined)
                mesh.userData._distSm = 0;

            // Smoothly interpolate
            mesh.userData._distSm += (drive - mesh.userData._distSm) * 0.25;

            // Clamp to max ±0.10 range
            mesh.userData._distSm = clamp(mesh.userData._distSm, -0.90, 0.09);

            // Apply distortion (scaled and clamped)
            m.uniforms.uDistortion.value = clamp(mesh.userData._distSm * 6.0, -0.6, 0.6);

            mesh.userData._prevA = currA;
        });

        // Update the wireframe / hit geometry
        this.meshesAR.forEach(({ mesh, hitMesh }, index) => {
            const hitGeometry = hitMesh.geometry;
            const positions   = hitGeometry.attributes.position.array;

            const meshAngle = mesh.material.uniforms.uCentralAngle.value;
            hitMesh.angle  = meshAngle;
            hitMesh.wrapId = index;

            for (let i = 0; i < positions.length; i += 3) {
                const x = hitMesh.originalPositions[i];
                const y = hitMesh.originalPositions[i + 1];

                const angle = meshAngle + (x / this.radius);
                const cumulativeHeight = this.horizontalGap * (angle / (2.0 * Math.PI));
                const verticalOffset   = y + cumulativeHeight;

                const bentX = Math.sin(angle) * this.radius;
                const bentZ = Math.cos(angle) * this.radius;
                const bentY = verticalOffset;

                positions[i]     = bentX;
                positions[i + 1] = bentY;
                positions[i + 2] = bentZ;
            }
            hitGeometry.attributes.position.needsUpdate = true;
            hitGeometry.computeBoundingBox();
            hitGeometry.computeBoundingSphere();
        });

        // Center / ideal under angle
        let idealUnderAngle = null;
        
        let centerMeshId = null, minAbsAngle = Infinity;
        this.meshesAR.forEach(({ mesh }, idx) => {
            const a = mesh.material.uniforms.uCentralAngle.value;
            if (Math.abs(a) < minAbsAngle) { minAbsAngle = Math.abs(a); centerMeshId = idx; }
        });

        this.centerMeshId = centerMeshId;
        if (centerMeshId !== null) {
            const centerMeshAngle = this.meshesAR[centerMeshId].mesh.material.uniforms.uCentralAngle.value;
            idealUnderAngle = centerMeshAngle - this.segmentAngle;
        }
        this.centerWrapId = this.meshesAR[this.centerMeshId]?.mesh?.wrapId;
        

        // Visibility / text / darken
   
        const VISIBILITY_GAIN   = 1.8;  // widens visible arc for meshes (was 0.5 * ... -> now 0.5 * 1.8)
        const FADE_MULT         = 1.2;  // softness after threshold (was 12.5, way too soft)
        const VISIBILITY_FLOOR  = 0.35; // minimum mesh visibility when B&W mode is on

        const TEXT_ARC_MULT     = 1.9;  // widens text-visible arc
        const TEXT_GAMMA        = 0.7;  // <1 brightens text opacity ramp
        const TEXT_FLOOR        = 0.65; // minimum text opacity near center

        const DARKEN_WIDTH_MULT = 1.0;  // width around idealUnderAngle that darkens
        const DARKEN_MAX        = 0.6;  // cap darken so text stays readable
        const DARKEN_TEXT_SHIELD= 0.2;  // protect text area: 1→strong shielding
        const DARKEN_LERP       = 0.15; // how fast darken eases toward target

        this.meshesAR.forEach(({ mesh }, index) => {
            const material = mesh.material;
            const meshAngle = material.uniforms.uCentralAngle.value;

            const centerAngle = 0;
            const rawDelta = Math.abs(meshAngle - centerAngle);
            const distance = Math.min(rawDelta, Math.PI * 2 - rawDelta);

            // Mesh visibility — wider threshold + reasonable fade
            const visibilityThreshold = this.segmentAngle * (0.5 * VISIBILITY_GAIN);
            const fadeOutRange = visibilityThreshold * FADE_MULT;

            let visibility = 1.0 - FWDSSC_THREE.MathUtils.smoothstep(
                distance, visibilityThreshold, visibilityThreshold + fadeOutRange
            );

            if (meshAngle > Math.PI || meshAngle < -Math.PI) visibility = 0;

            if (!this.useBlackAndWhite) {
                visibility = 1.0; // original behavior in full-color mode
            } else {
                visibility = Math.max(VISIBILITY_FLOOR, visibility);
            }

            material.uniforms.uVisibility.value = visibility;

            if (this.useCaption) {
                // Text opacity — widen + brighten + floor
                const halfMeshWidthAngle = (this.planeWidth / this.radius) * 0.5 * TEXT_ARC_MULT;
                let textOpacity = 1.0 - FWDSSC_THREE.MathUtils.smoothstep(distance, 0.0, halfMeshWidthAngle);
                textOpacity = Math.pow(Math.max(0.0, textOpacity), TEXT_GAMMA);
                textOpacity = Math.max(TEXT_FLOOR, textOpacity);
                textOpacity = Math.min(1.0, textOpacity);

                if (index === this.centerMeshId) this.textOpacity = textOpacity;

                // Darken — keep it subtle and protect readable text area
                let darkenTarget = 0;
                if (typeof idealUnderAngle === "number") {
                    const angleDiff = Math.abs(meshAngle - idealUnderAngle);
                    const threshold = this.segmentAngle * DARKEN_WIDTH_MULT;
                    const darkenWeight = 1.0 - FWDSSC_THREE.MathUtils.smoothstep(angleDiff, 0, threshold);

                    // cap and shield by textOpacity (reduce darken where text is strong)
                    darkenTarget = Math.min(DARKEN_MAX, darkenWeight * 1);
                    darkenTarget *= Math.max(0.0, 1.0 - (textOpacity * DARKEN_TEXT_SHIELD));
                }

                if (!this.meshesAR[this.centerMeshId].hitMesh.caption) darkenTarget = 0;

                material.uniforms.uDarken.value = FWDSSC_THREE.MathUtils.lerp(
                material.uniforms.uDarken.value, darkenTarget, DARKEN_LERP
                );
            }
        });


        // Opacity
        const fadeStart        = this.fadeStart        ?? Math.PI * 1.6;
        const fadeEnd          = this.fadeEnd          ?? Math.PI * 2.;
        const opacityStartFrac = this.opacityStartFrac ?? .30;
        const opacityEase      = this.opacityEase      ?? 1.5;

        this.meshesAR.forEach(({ mesh }) => {
            const uniforms = mesh.material.uniforms;
            const meshAngle = uniforms.uCentralAngle.value;
            const absAngle  = Math.abs(meshAngle);

            let targetOpacity = 1.0;
            if (absAngle > fadeStart && this.limitOpacity) {
                const dist = Math.min(absAngle - fadeStart, fadeEnd - fadeStart);
                const fadeFactor = dist / Math.max(1e-6, (fadeEnd - fadeStart));
                targetOpacity = 1.0 - fadeFactor;
            }

            const deadZoneAngle   = opacityStartFrac * Math.PI;
            const angleFromStart  = Math.max(0, absAngle - deadZoneAngle);
            const angleInfluence0 = angleFromStart / Math.max(1e-6, (Math.PI - deadZoneAngle));
            const angleInfluence  = Math.pow(angleInfluence0, opacityEase);
            const opacityAdjustment = angleInfluence * (1 - this.opacityStrength);
            targetOpacity *= (1 - opacityAdjustment);

            uniforms.uOpacity.value = clamp(targetOpacity, 0, 1);
        });

        // Painter order by |angle|
        const TWO_PI = Math.PI * 2;
        const items = this.meshesAR.map(({ mesh }) => {
            let a = mesh.material.uniforms.uCentralAngle.value;
            a = FWDSSC_THREE.MathUtils.euclideanModulo(a + Math.PI, TWO_PI) - Math.PI;
            const dist = Math.abs(a);
            return { mesh, a, dist };
        });
        items.sort((A, B) => (B.dist - A.dist) || (A.a - B.a));
        for (let i = 0; i < items.length; i++) items[i].mesh.renderOrder = i;

        if(this.logoMesh){
            this.logoMesh.renderOrder = items.length/2;
        }

        // Caption / base rotations / scale / mirror
        if (this.useCaption) this.updateCaption();


        // BASE ROTATIONS (GUI)
        const baseRotationX = this.carouselGeo.rotationX;
        const baseRotationY = this.carouselGeo.rotationY;
        const baseRotationZ = this.carouselGeo.rotationZ;

        // Remap mouse range 0..1 → -0.5..0.5 (swap x/y like in your first block)
        let mouseX = this.mouse.y - 0.5;
        let mouseY = this.mouse.x - 0.5;

        if (!this.mouseRotation) {
            mouseX = 0;
            mouseY = 0;
        }

        const mouseFactor = 0.02; // sensitivity, same as above

        // Build target Euler from base + mouse tilt
        let targetRotX = (baseRotationX + mouseX * mouseFactor) * 1.6;
        let targetRotY = baseRotationY; // keep Y as your geometry's target Y
        let targetRotZ = (baseRotationZ + mouseY * mouseFactor * -2.6);

      

        // Mobile: freeze tilt
        if (this.isMobile) {
            targetRotX = baseRotationX;
            targetRotY = baseRotationY;
            targetRotZ = baseRotationZ;
        }

        // Create target quaternion from target Euler
        const targetQuat = new FWDSSC_THREE.Quaternion().setFromEuler(
        new FWDSSC_THREE.Euler(targetRotX, targetRotY, targetRotZ, 'XYZ')
        );

        // Smoothly slerp without accumulating deltas
        const lerpFactor = 0.12; // keep close to your first block's 0.12
        this.carouselMeshGroup.quaternion.slerp(targetQuat, lerpFactor);

        // ---------- SCALE BY SPEED ----------
        this.rotationYSpeed = FWDSSC_THREE.MathUtils.clamp(this.rotationYSpeed, -10, 10);
        const scale = FWDSSC_THREE.MathUtils.clamp(1 + Math.abs(this.rotationYSpeed * this.scrollScaleStrength * 2), 0, 1.2);
        this.carouselMeshGroup.scale.set(scale, scale, scale);

        // ---------- MIRROR TO NORMAL GROUP ----------
        this.normalSpiralMeshGroup.position.copy(this.carouselMeshGroup.position);

        // copy quaternion, then apply your extra spiral adjustments
        this.normalSpiralMeshGroup.quaternion.copy(this.carouselMeshGroup.quaternion);

        // Your previous code subtracted PI/2 on Z; do it via quaternion so we stay in the same math space
        const zShift = new FWDSSC_THREE.Quaternion().setFromAxisAngle(
        new FWDSSC_THREE.Vector3(0, 0, 1),
        -Math.PI / 2
        );
        this.normalSpiralMeshGroup.quaternion.multiply(zShift);

        // Mirror on X like you had (scale (-1,1,1))
        this.normalSpiralMeshGroup.scale.set(-1, 1, 1);

        this.dumyMehsGroup.position.copy(this.carouselMeshGroup.position);
        this.dumyMehsGroup.rotation.copy(this.carouselMeshGroup.rotation);
        
    }
    

   


    /**
     * Setup grid for postporcessing
     */
    setupGrid(){
        this.grid = this.data.grid;
        this.gridSize = this.data.gridSize;
        this.gridAddRGBDistortion = this.data.gridAddRGBDistortion;
        this.gridMouseRadiusFactor =  this.data.gridMouseRadiusFactor;
        this.gridMouseStrengthFactor = this.data.gridMouseStrengthFactor;
        this.gridMouseRelaxation = this.data.gridMouseRelaxation;

        this.gridMouse = {
            x: 0,
            y: 0,
            normX: 0,
            normY: 0,
            prevX: 0,
            prevY: 0,
            vX: 0,
            vY: 0,
        };
    }
    
    
    // Regenerate the distortion grid
    regenerateDistiortionGrid() {
        this.size = this.gridSize;
        
        // Adjust the grid size based on aspect ratio
        const aspect = this.height / this.width;
        const width = this.size;
        const height = Math.floor(this.size * aspect); // Adjust height based on aspect ratio
        
        const size = width * height;
        let data = new Float32Array(4 * size); // 4 channels per pixel
    
        for (let i = 0; i < size; i++) {
            let red = Math.random() * 255 - 125;
            const stride = i * 4;
            
            data[stride] = 0;      // Red channel
            data[stride + 1] = 0;  // Green channel
            data[stride + 2] = 0;  // Blue channel
            data[stride + 3] = 1.0; // Alpha channel (full opacity)
        }
    
        this.gridDispalcementTexture = new FWDSSC_THREE.DataTexture(
            data,
            width,
            height,
            FWDSSC_THREE.RGBAFormat,
            FWDSSC_THREE.FloatType
        );
    
        this.gridDispalcementTexture.magFilter = FWDSSC_THREE.NearestFilter;
        this.gridDispalcementTexture.minFilter = FWDSSC_THREE.NearestFilter;
    
        this.gridDistortionPass.uniforms.uDisplacement.value = this.gridDispalcementTexture;
        this.gridDispalcementTexture.needsUpdate = true;
    }
        
    // Update data texture with improved Y-axis calculation
    updateDistortionData() {
        let data = this.gridDispalcementTexture.image.data;
        for (let i = 0; i < data.length; i += 4) {
            data[i] *= this.gridMouseRelaxation;
            data[i + 1] *= this.gridMouseRelaxation;
        }
    
        // Calculate grid dimensions and aspect
        let aspect = this.height / this.width;
        let gridWidth = this.size;
        let gridHeight = Math.floor(this.size * aspect);
        
    
        // Map normalized gridMouse position to grid coordinates
        let gridgridMouseX = this.gridMouse.normX * (gridWidth - 1);  // Ensures it's within bounds
        let gridgridMouseY = (1 - this.gridMouse.normY) * (gridHeight - 1); // Y-axis inverted
        
        let maxDist = this.size * this.gridMouseRadiusFactor;
        let maxDistSq = maxDist ** 2;

    
        for (let i = 0; i < gridWidth; i++) {
            for (let j = 0; j < gridHeight; j++) {
                // Calculate the squared distance from the gridMouse position
                let dx = gridgridMouseX - i;
                let dy = gridgridMouseY - j;
                let distance = dx * dx + dy * dy;
                
                if (distance < maxDistSq) {
                    let index = 4 * (i + gridWidth * j);
                    let power = maxDist / Math.sqrt(distance);
                    power = FWDSSCUtils.clamp(power, 0, 10);
    
                    data[index] += this.gridMouseStrengthFactor * 8 * this.gridMouse.vX * power;
                    data[index + 1] -= this.gridMouseStrengthFactor * 8 * this.gridMouse.vY * power;
                }
            }
        }
    
        this.gridMouse.vX *= 0.9;
        this.gridMouse.vY *= 0.9;

        
        this.gridDispalcementTexture.needsUpdate = true;
    }
    
    
    /**
     * Play pause videos
     */
    pausePlayVideos(stop){
        clearTimeout(this.puaseAllVideosTO);
        if(!this.texturesAR) return;
        
        this.texturesAR.forEach((el) => {
            if(el.texture.textureType === 'video'){
                let video = el.texture.video; // Correct reference

                video.addEventListener('play', () => {
                    video.currentTime = 0.001; // Small jump forces decoding to stay active
                })
                
                if(stop){
                    video.pause();
                    video.currentTime = 0;
                } else {
                    video.currentTime = 0;
                    video.play().catch(error => {
                        console.error("Video play error:", error);
                    });
                }
            }
        });
    }

    

    /** 
     * Add drag event.
     */
    addDragEvent() {
              
            this.wc = { x: 0, y: 0 };
            this.isDragging = false;
            this.isVerticalScroll = false;
        
            this.onDragStart = this.onDragStart.bind(this);
            this.onDragMove = this.onDragMove.bind(this);
            this.onDragEnd = this.onDragEnd.bind(this);
            this.checkDragDirection = this.checkDragDirection.bind(this);
        
            if (this.isMobile) {
                this.prt.mainDO.screen.addEventListener('touchstart', this.onDragStart, { passive: false });
                document.addEventListener('touchend', this.onDragEnd);
            } else {
                this.prt.mainDO.screen.addEventListener('pointerdown', this.onDragStart);
                document.addEventListener('pointerup', this.onDragEnd);
            }
        
            // Ensure all text elements allow smooth dragging
            document.body.style.userSelect = 'none';
        }
        
        onDragStart(e) {
            if(this.introRunning) return;
            let wc = FWDSSCUtils.getViewportMouseCoordinates(e);
            this.lastMouseX = wc.x;
            this.lastMouseY = wc.y;
            this.curDragX = wc.x;
            this.curDragY = wc.y;
            this.isVerticalScroll = false;
            this.isDragging = false;
        
            if (!this.isMobile) {
                this.pointerId = e.pointerId;
                e.target.setPointerCapture(this.pointerId);
            }
            
            if (this.isMobile) {
                window.addEventListener('touchmove', this.checkDragDirection, { passive: false, capture: true });
            } else {
                window.addEventListener('pointermove', this.checkDragDirection, { capture: true });
            }
        
            this.style.cursor = 'grabbing';
        }
        
        checkDragDirection(e) {
            if (this.gui && !this.gui.closed) return;
            
        
            let wc = FWDSSCUtils.getViewportMouseCoordinates(e);
            let mouseX = wc.x;
            let mouseY = wc.y;
        
            let deltaX = Math.abs(mouseX - this.lastMouseX);
            let deltaY = Math.abs(mouseY - this.lastMouseY);
        
            const threshold = 5;
        
            if (deltaX < threshold && deltaY < threshold) {
                return;
            }
    
         
            this.captionDO.style.pointerEvents = 'none';
        
            if (deltaY > deltaX) {
                // Allow normal scrolling
                this.isVerticalScroll = true;
                this.isDragging = false;
        
                if (this.isMobile) {
                    window.removeEventListener('touchmove', this.checkDragDirection, { capture: true });
                } else {
                    window.removeEventListener('pointermove', this.checkDragDirection, { capture: true });
                }
            } else {
                // Prevent scrolling only during horizontal dragging
                this.isVerticalScroll = false;
                this.isDragging = true;
        
                if (this.isMobile) {
                    window.removeEventListener('touchmove', this.checkDragDirection, { capture: true });
                    window.addEventListener('touchmove', this.onDragMove, { passive: false, capture: true });
                } else {
                    window.removeEventListener('pointermove', this.checkDragDirection, { capture: true });
                    window.addEventListener('pointermove', this.onDragMove, { capture: true });
                }
            }
        }
        
        onDragMove(e) {
            if (this.gui && !this.gui.closed) {
                return;
            }
        
            if (!this.isVerticalScroll) {
                e.preventDefault();
            }
        
            let wc = FWDSSCUtils.getViewportMouseCoordinates(e);
            let mouseX = wc.x;
        
            this.isDragging = true;
        
            let drag = ((mouseX - this.curDragX) / this.width) * -0.2;
            drag = FWDSSC_THREE.MathUtils.clamp(drag, -0.1, 0.1);
           
            if(this.inverseTexture){
                this.rotationYSpeed -= drag;
            }else{
                 this.rotationYSpeed += drag;
            }
            this.rotationYSpeed = FWDSSC_THREE.MathUtils.clamp(this.rotationYSpeed, -0.2, 0.2);
        
            this.curDragX = mouseX;
        }
        
        onDragEnd(e) {
            setTimeout(() => {
                this.isDragging = false;
            }, 100);
            this.style.cursor = 'grab';
            this.captionDO.style.pointerEvents = 'auto';
        
            if (!this.isMobile) {
                try {
                    e.target.releasePointerCapture(this.pointerId);
                } catch (e) {}
            }
        
            if (this.isMobile) {
                window.removeEventListener('touchmove', this.onDragMove, { passive: false, capture: true });
                window.removeEventListener('touchmove', this.checkDragDirection, { passive: false, capture: true });
            } else {
                window.removeEventListener('pointermove', this.onDragMove, { capture: true });
                window.removeEventListener('pointermove', this.checkDragDirection, { capture: true });
            }
        }

    /**
     * Add events
     */
    addMouseMoveEvent(){
       
        // Add mouse move
        this.onMouseMove = this.onMouseMove.bind(this);
        window.addEventListener('pointermove', this.onMouseMove);

        window.addEventListener('touchstart', this.onMouseMove);
    }

   
    // Distort on mouse move
    onMouseMove(e) {
     
        this.wc = FWDSSCUtils.getViewportMouseCoordinates(e);
        this.wcX = this.wc.x;
        this.wcY = this.wc.y;
    
        
        // Normalize mouse coordinates to the range [0, 1]
        this.targetMouseX = (this.wc.x - this.rect.left) / this.width;
        this.targetMouseXX = (this.wc.x - this.rect.left) / this.height;
        this.targetMouseY = 1 - (this.wcY - this.rect.top) / this.height;


        // Grid mouse
        if(this.grid){
    
            this.gridMouse.x = ((this.wcX - this.rect.left) - this.width / 2) / (this.width / 2);
            this.gridMouse.y = ((this.wcY  - this.rect.top) - this.height / 2) / (this.height / 2);

            let normX = (this.wcX - this.rect.left) / this.width;
            let normY = (this.wcY - this.rect.top - this.mainHolderDO.y) / this.height;

            this.gridMouse.normX = normX;
            this.gridMouse.normY = normY;

            if (this.hasScrolled) {

                // Gradually ramp up `vX` and `vY` to prevent initial jump
                this.gridMouse.vX = (normX - this.gridMouse.prevX) * 0.01; // Reduced initial value
                this.gridMouse.vY = (normY - this.gridMouse.prevY) * 0.01;
        

                // Turn off the scroll flag after first update to allow normal movement
                this.hasScrolled = false;
            } else {

                // Normal velocity calculation
                this.gridMouse.vX = normX - this.gridMouse.prevX;
                this.gridMouse.vY = normY - this.gridMouse.prevY;
            }

            this.gridMouse.prevX = normX;
            this.gridMouse.prevY = normY;
        }

    
        this.rippleMouse = {
            x: (this.targetMouseX * 2 - 1),
            y: (this.targetMouseY * 2 - 1) ,
        };
       

        // Create a vector from the normalized mouse position
        this.fixedZ = 0;
        const mouseNDC = new THREE.Vector3(this.rippleMouse.x, this.rippleMouse.y, 0);
       

        // Unproject the NDC vector to world coordinates
        const worldPosition = mouseNDC.clone().unproject(this.camera);


        // Calculate the direction vector from the camera to the unprojected position
        const direction = worldPosition.sub(this.camera.position).normalize();
       

        // Calculate the distance to the desired Z-plane (or a fixed Z depth)
        const distance = (this.fixedZ - this.camera.position.z) / direction.z;
      

        // Compute the final mouse position in world space
        const finalMousePosition = this.camera.position.clone().add(direction.multiplyScalar(distance));


        // Store the final position for later use
        this.rippleMouse = finalMousePosition;       
    }

    
    getSpeed() {

        // Easing factor for interpolation (adjust for smoothness)
        const easingFactor = 0.1;
    

        // Smoothly interpolate the current mouse position towards the target
        this.mouse.x += (this.targetMouseX - this.mouse.x) * easingFactor;
        this.mouse.y += (this.targetMouseY - this.mouse.y) * easingFactor;

        this.remappedMouse = {
            x: (this.mouse.x * 2 - 1) * 4,
            y: (this.mouse.y * 2 - 1) * 4,
        };

        if (this.curMesh) {

            // Get current mouse uniform values
            const currentMouse = this.curMesh.material.uniforms.uMouse.value;
        

            // Smoothly interpolate between the current and target mouse positions
            const targetMouse = new THREE.Vector2(this.remappedMouse.x, this.remappedMouse.y);
            const lerpFactor = 0.4; // Adjust for smoother or faster transitions (0.1 is slow, 0.5 is faster)
        

            // Apply smooth interpolation
            currentMouse.lerp(targetMouse, lerpFactor);
        

            // Update both meshes' uniforms with the interpolated mouse position
            // this.curMesh.material.uniforms.uMouse.value = currentMouse.clone();
            // this.curReflectionMesh.material.uniforms.uMouse.value = currentMouse.clone();
        }
    

        // Calculate the instantaneous speed (responsive to fast movements)
        const dx = this.mouse.x - this.prevMouse.x;
        const dy = this.mouse.y - this.prevMouse.y;
        const instantaneousSpeed = Math.sqrt(dx ** 2 + dy ** 2);
    

        // Blend the instantaneous speed with the current speed for smoothness
        this.speed += (instantaneousSpeed - this.speed) * 0.05; // Adjust 0.2 for slower ease-back
    }


    // Track ripple mouse postion.
    itemMousePosition(){

        if(this.mouseRippleStrength == 0) return;
        
        if(Math.abs(this.rippleMouse.x - this.rippleMousePrev.x) < 0.001
        & Math.abs(this.rippleMouse.y - this.rippleMousePrev.y) < 0.001){
           // nothing...
        }else{

           if(!this.isDragging){
                this.setNewWave(this.rippleMouse.x, this.rippleMouse.y, this.currentWave);
                this.currentWave = (this.currentWave + 1)%this.max;  
            }
           
        }
        this.rippleMousePrev.x = this.rippleMouse.x;
        this.rippleMousePrev.y = this.rippleMouse.y;
    }


    // Set new  ripple wave
    setNewWave(x, y, index) {
        let mesh = this.sceneMeshesAR[index];
    
        mesh.visible = true;
       
        mesh.position.x = x;
        mesh.position.y = y;
        mesh.scale.set(1, 1, 1);
        mesh.material.opacity = 1;
    }


    // Update ripple movement
    updateWaves() {
        if (this.sceneMeshesAR) {
            this.itemMousePosition();
    
            this.sceneMeshesAR.forEach((mesh) => {
                if (mesh.visible) {
                    mesh.rotation.z += 0.025; // Slightly faster rotation for more dynamics


                    let remappedRippleStrength = 1. + (this.mouseRippleStrength * (1.05 - 1.0));
                  

                    // Smooth scaling using easing
                    mesh.scale.x = mesh.scale.y = mesh.scale.x * (0.99 * remappedRippleStrength) + 0.015; // Expand wave
                    mesh.scale.y = mesh.scale.x;
    

                    // Gradual opacity decay
                    mesh.material.opacity *= 0.92;
    

                    // Hide mesh when nearly invisible
                    if (mesh.material.opacity < 0.0000001) {
                        mesh.visible = false;
                        mesh.scale.set(1, 1, 1);
        
                    }
                }
            });
        }
    }


    /**
     * Resize.
     */
    resize(width, height){    

        // Resize camera
        if(width & height){
            this.width = width;
            this.height = height;
        }

        this.mainHolderDO.width = this.width;
        this.mainHolderDO.height = this.height;

        
        this.renderer.setSize(this.width, this.height);
        this.camera.aspect = this.width / this.height;
        

        // Grid distortion
        if(this.grid){
            this.regenerateDistiortionGrid();
        }


        // Ripple FBO
        if(this.sceneWebGL){
            this.sceneWebGL.setSize(this.width, this.height);
            this.rippleWebGL.setSize(this.width, this.height);
            this.resizeMesh(this.rippleMesh, this.width, this.height, this.cameraZ);
        }

        // Post processing
        if(this.composer){
            this.buldgePass.uniforms.uResolution.value = new FWDSSC_THREE.Vector2(this.width, this.height);

            this.rippleDistortionPass.uniforms.uQuadSize.value = new FWDSSC_THREE.Vector2(this.width, this.height);

            this.smaaPass.setSize(this.width * this.pixelRatio, this.height * this.pixelRatio);

            this.noisePass.uniforms.uResolution.value = new FWDSSC_THREE.Vector2(this.width * this.pixelRatio, this.height * this.pixelRatio);
            this.noisePass.uniforms.uQuadSize.value = new FWDSSC_THREE.Vector2(this.width, this.height);

            this.composer.setSize(this.width, this.height);
        }

        this.camera.updateProjectionMatrix();
        
        // GUI fix!
        this.setGUIHeight();

        
        this.positionThreshold = 0;
        setTimeout(() => {
            if(this.allowToShowCaption){
                this.positionThreshold = 40;
            }
        }, 100);
       

    }


    /**
     * Add post processing
     */
    addPostProcessing(){


        // Initialize EffectComposer
        this.composer = new EffectComposer(this.renderer);
        this.composer.setPixelRatio(this.pixelRatio);
        this.composer.setSize(this.width, this.height);


        // Render pass for the intro scene (background)
        this.scenePass = new RenderPass(this.scene, this.camera);
        this.scenePass.clear = true; // Clear color and depth before rendering the intro scene
        this.composer.addPass(this.scenePass);


        // Custom intro scene effect pass
        this.rgbShiftStrength = this.data.rgbShiftStrength;
        this.waveFrequency = this.data.waveFrequency;
        this.waveAmplitude = this.data.waveAmplitude;

        this.waveEffect = {
            uniforms: {
                tDiffuse: { value: null },
                uOpacity: { value: 1.0 },
                resolution: { value: new THREE.Vector2(this.width, this.height) },
                uTime: { value: 0 },
                uDistortion: { value: 0 },
                uRGBOffsetStrength: { value: this.rgbShiftStrength },
                uWaveFrequency: { value: this.waveFrequency },
                uWaveAmplitude: { value: this.waveAmplitude },
            },
            vertexShader: vertexSimple,
            fragmentShader: waveFragment,
            transparent: true
        };
        this.wavePass = new ShaderPass(this.waveEffect);
        this.wavePass.renderToScreen = true;
        this.composer.addPass(this.wavePass);
      

        // Buldge pass
        this.buldge = this.data.buldge;
        this.buldgeStrength = this.data.buldgeStrength;
        this.buldgeDirection = this.data.buldgeDirection;
        this.buldgeFixed = this.data.buldgeFixed;

        const buldgeShader = {
            uniforms: {
                tDiffuse: { value: null }, // The input texture
                uTime: { value: 0.0 },
                uBulgeStrength: { value: 0 }, // Strength of the buldge effect
                uResolution: { value: new THREE.Vector2(this.width, this.height) }
            },
            vertexShader: vertexSimple,
            fragmentShader: buldgeFragment
        };
        
        this.buldgePass = new ShaderPass(buldgeShader);
        if(this.buldge){
            this.composer.addPass(this.buldgePass);
        }


        // Glitch pass
        this.glitch = this.data.glitch;
        this.glitchPass = new ShaderPass(new THREE.ShaderMaterial({
            uniforms: {
                tDiffuse: { value: null },
                uTime: { value: 0 },
                uResolution: { value: new THREE.Vector2(this.width, this.height) },
            },
            vertexShader: vertexSimple,
            fragmentShader: glitchFragment,
            transparent: true
        }));

        if(this.glitch){
            this.composer.addPass(this.glitchPass);
        }


        // Add ripple distortion
        this.rippleDistortion = this.data.rippleDistortion;
        this.rippleDistortionStrength = this.data.rippleDistortionStrength;
        this.rippleDistortionSize = this.data.rippleDistortionSize;
        this.rippleDistortionPass = new ShaderPass(new THREE.ShaderMaterial({
            uniforms: {
                tDiffuse: { value: null },
                uDistortionTexture: { value: this.displacementTexture },
                uDistortionTextureSize: { value: new THREE.Vector2(257, 257) },
                uLiquidDisotrionStrength: { value: this.rippleDistortionStrength },
                uDistortionSize: { value: this.rippleDistortionSize},
                uDistortion: { value: 1 },
                uOpacity: { value: 1 },
                uTime: { value: 0 },
                uQuadSize: { value: new THREE.Vector2(this.width, this.height) },
            },
            vertexShader: vertexSimple,
            fragmentShader: rippleDistortionFragment,
            transparent: true
        }));
       
        if(this.rippleDistortion){
            this.composer.addPass(this.rippleDistortionPass);
        }


        // Whater texture pass
        this.gridEffect = new THREE.ShaderMaterial({
            uniforms: {
                'tDiffuse': { value: null },
                'uDisplacement': { value: this.gridDispalcementTexture },
                'uIntensity': { value: 1},
                'uAddRGBDistortion': {value: this.gridAddRGBDistortion},
                'uTime': { value: 0.0 },
                'uProgress': { value: 0.0},
                'uQuadSize': { value: new THREE.Vector2(this.width, this.height)}
            },
            vertexShader: vertexSimple,
            fragmentShader: gridFragment
        });
        this.gridDistortionPass = new ShaderPass(this.gridEffect);

        if(this.grid){
            this.composer.addPass(this.gridDistortionPass);
        }


        //  Edge RGB Shift (post) — max at edges, zero at center
        const size = new THREE.Vector2();
        this.renderer.getDrawingBufferSize(size);

        this.rgbEdge =  this.data.rgbEdge;
        this.uRgbEdgeMax = 1 - this.data.rgbEdgeMax;
        this.rgbEdgeStrength = this.data.rgbEdgeStrength;
        this.defaultRgbEdgeStrength = this.data.rgbEdgeStrength;
       
        this.edgeRGBShiftPass = new ShaderPass(new THREE.ShaderMaterial({
        uniforms: {
            tDiffuse:       { value: null },
            uResolution:    { value: size.clone() },                   // pixels
            uRgbEdgeMax:   { value:  this.uRgbEdgeMax },
            uRgbEdgeStrength:  { value: this.uRgbEdgeStrength  },           // master strength (1.0 = old behavior)
        },
        vertexShader: vertexSimple,
        fragmentShader: /* glsl */`
            uniform sampler2D tDiffuse;
            uniform vec2  uResolution;   // render target size in pixels
            varying vec2 vUv;

            // keep your existing edge fade
            uniform float uRgbEdgeMax;

            // NEW: master strength for RGB shift (0..∞). 1.0 == old behavior.
            uniform float uRgbEdgeStrength;

            void main() {
                vec2 texel = 1.0 / uResolution;

                // ---------- X axis ----------
                float nx = (vUv.x - 0.5) * 2.0;    // [-1,1], 0 at center
                float ax = abs(nx);

                // Dead-zone: no shift in center ~30%, then LINEAR ramp to edges (lerp)
                float tX = clamp((ax - 0.30) / (1.0 - 0.30), 0.0, 1.0);

                // Target shift magnitude in pixels (old: 8.0). Now scaled by uRgbEdgeStrength.
                float desiredPx = tX * 8.0 * uRgbEdgeStrength;

                float dirX = sign(nx);

                // half-texel safe bounds (X)
                float uMin = 0.5 * texel.x;
                float uMax = 1.0 - 0.5 * texel.x;

                // remaining room to edges (UV → pixels)
                float roomLPx = (vUv.x - uMin) / texel.x;
                float roomRPx = (uMax  - vUv.x) / texel.x;

                // safe per-channel shifts (pixels)
                float shiftRpx = min(desiredPx, dirX > 0.0 ? roomRPx : roomLPx);
                float shiftBpx = min(desiredPx, dirX > 0.0 ? roomLPx : roomRPx);

                // to UV
                float shiftRx =  dirX * shiftRpx * texel.x;
                float shiftBx = -dirX * shiftBpx * texel.x;

                // ---------- Y axis (symmetric, uses same X-based ramp & magnitude) ----------
                float ny = (vUv.y - 0.5) * 2.0;
                float dirY = sign(ny);

                // same magnitude as X, scaled by strength
                float desiredPy = desiredPx;

                // half-texel safe bounds (Y)
                float vMin = 0.5 * texel.y;
                float vMax = 1.0 - 0.5 * texel.y;

                // remaining room (UV → pixels)
                float roomBPx = (vUv.y - vMin) / texel.y;
                float roomTPx = (vMax  - vUv.y) / texel.y;

                // equal up/down magnitude, limited by the smaller room
                float shiftYpx = min(desiredPy, min(roomBPx, roomTPx));

                // to UV
                float shiftRy =  dirY * shiftYpx * texel.y;
                float shiftBy = -dirY * shiftYpx * texel.y;

                // sample with per-channel offsets
                vec2 uvR = vec2(vUv.x + shiftRx, vUv.y + shiftRy);
                vec2 uvG = vUv;
                vec2 uvB = vec2(vUv.x + shiftBx, vUv.y + shiftBy);

                float r = texture2D(tDiffuse, uvR).r;
                float g = texture2D(tDiffuse, uvG).g;
                float b = texture2D(tDiffuse, uvB).b;

                // opacity fade (X-based), unchanged
                float alphaEdge = 1.0 - smoothstep(uRgbEdgeMax, 1.0, ax);

                gl_FragColor = vec4(r, g, b, alphaEdge);
            }
        `,
        transparent: true
        }));

        if(this.rgbEdge){
            this.composer.addPass(this.edgeRGBShiftPass);
        }

        
        // Afterimage pass
        this.afterimagePass = new AfterimagePass();
        this.afterimagePass.uniforms['damp'].value = this.afterImageDumping;
        if(this.afterImage){
            this.composer.addPass(this.afterimagePass);
        }




        //  Ripple pass
        this.mouseRippleStrength = this.data.mouseRippleStrength;
        this.ripplePass = new ShaderPass(new THREE.ShaderMaterial({
            uniforms: {
                tDiffuse: { value: null },
                uRippleTexture: { value: this.rippleWebGL.texture } // Ripple texture
            },
            vertexShader: vertexSimple,
            fragmentShader: finalSeneFragment,
            transparent: true
        }));
        this.composer.addPass(this.ripplePass);


        // Noise pass
        let path = "content/noise.png";
        if (window["fwdsscPluginUrl"]) {
            path = window["fwdsscPluginUrl"] + path;
        }
        const noiseTexture = this.loader.load(path);
        noiseTexture.needsUpdate = true; // Ensure the texture is updated

        this.useNoise = this.data.useNoise;
        this.noiseSize = this.data.noiseSize;
        this.noiseFadeSize = this.data.noiseFadeSize;
        this.noiseFadeColor = this.data.noiseFadeColor;
        this.noiseBlurStrength = this.data.noiseBlurStrength;

        this.noisePass = new ShaderPass(new THREE.ShaderMaterial({
            uniforms: {
                uNoiseSize: { value:  1.01 - this.noiseSize},
                uRoundness: { value: 1 },
                uNoiseFadeSize: { value:  new THREE.Vector2( Math.round(this.noiseFadeSize * this.width), 0)},
                uBlurStrength: { value: this.noiseBlurStrength  * 10},
                tDiffuse: { value: null }, // <- current frame
                uNoiseTex: { value: noiseTexture }, // optional
                uTime: { value: 0 },
                uMoveDiff: { value: 1 },
                uCurrMoveDiff: { value: 1 },
                uOpacity: { value: 1.0 },
                uFadeColor: { value: new THREE.Color(this.noiseFadeColor) },
                uCenterY: { value: 0 },
                uSlideRatio: { value: 1.0 },
                uQuadSize: { value: new THREE.Vector2(this.width, this.height) },
                uIsMobile: { value: this.isMobile ? 1 : 0 },
                uResolution: { value: new THREE.Vector2(this.width * this.pixelRatio, this.height * this.pixelRatio) }
            },
            vertexShader: vertexSimple,
            fragmentShader: noiseFragment,
            transparent: true
        }));

        if(this.useNoise){
            setTimeout(() => {
                this.composer.addPass(this.noisePass);
            }, 100);
        }

       
        // Anitialiasing
        this.antialias = this.data.antialias;
        this.smaaPass = new ShaderPass(FXAAShader);
        this.smaaPass.material.uniforms['resolution'].value.set(1 / this.width, 1 / this.height);
        if(this.antialias){
            this.composer.addPass(this.smaaPass);
        }
     }


    /*
        * Render!!!.
        */
    stop() {
        if(!this.isPlaying) return;
        this.isPlaying = false;
        this.pausePlayVideos(true);
        this.resize();
        cancelAnimationFrame(this.RAFid);
    }

    play() {
        
        this.stop();
        this.isPlaying = true;

        this.pausePlayVideos();
        this.render(0);
    }

    render() {
        if (!this.isPlaying) return;
        this.RAFid = requestAnimationFrame(this.render.bind(this));

        this.updateOnRender(); 
    }
    
    updateOnRender() {
        if (!this.isPlaying) return;
        
        // Limit FPS
        const fpsInterval = 1000 / 120;
        const now = performance.now();
        const fpsDeltaTime = now - this.lastTime;

        if (fpsDeltaTime < fpsInterval) {
            return;
        }

        const elapsedTime = this.clock.getElapsedTime();  // Time in seconds since the clock started
        this.deltaTime = elapsedTime - this.oldElapsedTime;  // Time difference between frames
        this.oldElapsedTime = elapsedTime;  // Update oldElapsedTime for the next frame


        this.lastTime = now - (fpsDeltaTime % fpsInterval); // Ensures stability
    
        // Update `this.time` for your shader logic, but no frame limiting here
        this.time += this.deltaTime;      
        
        // Update mouse speed.
        this.getSpeed();

        this.raycastMehses();
        

        // Stats.
        if(this.stats){
            this.stats.update();
        }
        
        // Update rotation and position.
        if(this.carouselMeshGroup){
            if(this.spiralOrientation == 'horizontal'){
                this.updateHorizontalRotationAndPosition();  
            }else{
                this.updateVerticalRotationAndPosition();
            }
        }
        
        // Update waves.
        this.updateWaves();

        // Update mehes
        if(this.meshesAR){
            this.meshesAR.forEach(({ mesh, reflectionMesh }) => {
              
                mesh.material.uniforms.uTime.value = this.time;
            });
        }  
        
        // Get ripple texture.
        this.renderer.setRenderTarget(this.rippleWebGL); // Bind the render target
        this.renderer.clear(); // Clear the target
        this.renderer.render(this.rippleScene, this.camera); // Render the ripple scene
        this.renderer.setRenderTarget(null); // Reset to the default render target


        // Wave pass.
        if(this.wavePass){
            this.wavePass.uniforms.uDistortion.value = this.introSettings.distortion;
            this.wavePass.uniforms.uOpacity.value = this.introSettings.opacity;
            this.wavePass.uniforms.uTime.value = this.time;
            this.wavePass.uniforms.uRGBOffsetStrength.value = (this.rotationYSpeed * 40) * this.rgbShiftStrength;

            this.noisePass.uniforms.uTime.value = this.time;
        }
        

        // Glitch pass.
        if(this.glitchPass){
            this.glitchPass.uniforms.uTime.value = this.time;
        }


        // Buldge pass.
        if(this.buldgePass){
            this.buldgePass.uniforms.uTime.value = this.time;
            
            if(this.buldgeDirection == 'in'){
                if(this.buldgeFixed){
                    this.buldgePass.uniforms.uBulgeStrength.value = -this.buldgeStrength;
                }else{
                    this.buldgePass.uniforms.uBulgeStrength.value = FWDSSC_THREE.MathUtils.clamp(
                        -Math.abs(this.rotationYSpeed * 8),
                        -this.buldgeStrength,
                        this.buldgeStrength
                    );
                }
            }else if(this.buldgeDirection == 'out'){
                if(this.buldgeFixed){
                    this.buldgePass.uniforms.uBulgeStrength.value = this.buldgeStrength;
                }else{
                    this.buldgePass.uniforms.uBulgeStrength.value = FWDSSC_THREE.MathUtils.clamp(
                        Math.abs(this.rotationYSpeed * 8),
                        -this.buldgeStrength,
                        this.buldgeStrength
                    );
                }
            }else if(this.buldgeDirection == 'both'){
                const strength = this.rotationYSpeed * 8;
                this.buldgePass.uniforms.uBulgeStrength.value = FWDSSC_THREE.MathUtils.clamp(
                    strength,
                    -this.buldgeStrength,
                    this.buldgeStrength
                );
            }
        }


        // Ripple pass.
        if(this.rippleDistortionPass){
            this.rippleDistortionPass.uniforms.uTime.value = this.time;
        }

        // Grid pass.
        if(this.grid){
            this.updateDistortionData();
        }


        // Composer render.
        if(this.composer) {
            this.composer.render();
        }
    }

   
    /**
     * Raycast mehes
     */
    raycastMehses() {
        // Raycaster
        if (this.raycaster) {
            this.targetMouse = new THREE.Vector2(
                ((this.wc.x - this.rect.x) / this.width) * 2 - 1,
                -((this.wc.y - this.rect.y) / this.height) * 2 + 1
            );
          

            // Update raycaster
            this.raycaster.setFromCamera(this.targetMouse, this.camera);
          
            
            // Extract meshes from the group
            const meshesToTest = this.normalSpiralMeshGroup.children;
          

            // Perform intersection test
            const intersects = this.raycaster.intersectObjects(meshesToTest, true);
          
            if (intersects.length > 0 && !this.isDragging) {
              const intersectedMesh = intersects[0].object;
           

              // Only update if the hovered mesh has changed
              if (this.hoveredMesh !== intersectedMesh) {

                    // Reset previous mesh's hover state if applicable
                    if (this.hoveredMesh && this.curMesh && this.curMesh.material) {
                        FWDAnimation.to(this.curMesh.material.uniforms.uHover, 1.4, {
                            value: 0,
                            ease: Expo.easeOut
                        });

                    
                    }
            

                    // Set the new hovered mesh
                    this.hoveredMesh = intersectedMesh;
                    this.hoveredId = intersectedMesh.meshId;
            

                    // Retrieve the dynamic logical index from userData
                 

                    // Look up the corresponding main mesh using the logical index. 
                    let meshItem = this.meshesAR[this.hoveredMesh.meshId];
                    const meshId = this.hoveredMesh.meshId;
                  
                    if(this.infinite){
                        meshItem = this.meshesAR.find(item => item.mesh.meshId === meshId);
                    }
                    
                    let type = undefined
                   
                   
                    if(meshItem) {
                        this.curMesh = meshItem.mesh;
                    }

           
                    if(this.curMesh){
                        type = this.dataAR[this.curMesh.meshId]['clickType'];
                    }
                  
                    this.currentHoveredMesh = intersectedMesh;
                    
                    
                    // If a URL exists, trigger hover animations.
                    if ( this.curMesh && this.curMesh.material && type !== 'none') {
                        FWDAnimation.to(this.curMesh.material.uniforms.uHover, 1.4, {
                            value: 1,
                            ease: Expo.easeOut
                        });

                    }
                }
            }else{

                // If no mesh is intersected, reset the hover state
                if (this.hoveredMesh && this.curMesh && this.curMesh.material) {
                
                    FWDAnimation.to(this.curMesh.material.uniforms.uHover, 1.4, {
                        value: 0,
                        ease: Expo.easeOut
                    });

                    this.hoveredMesh = null;
                    this.currentHoveredMesh = undefined;
                }
            }
        }
    }


    /**
      * Utils.
      */
    resizeMesh(mesh, elementWidth, elementHeight, cameraZ) {
     
    
        // Ensure this.width and this.height exist
        const width = this.width || window.innerWidth;
        const height = this.height || window.innerHeight;
    
        const distance = cameraZ || this.camera.position.z;
        const fovInRadians = (this.camera.fov * Math.PI) / 180; // Convert FOV to radians
        const viewportHeight = 2 * Math.tan(fovInRadians / 2) * distance; // Calculate viewport height in world units
        const viewportWidth = viewportHeight * this.camera.aspect; // Calculate viewport width in world units
    
        // Convert desired pixel dimensions to world units
        const meshWidth = (elementWidth / width) * viewportWidth;
        const meshHeight = (elementHeight / height) * viewportHeight;
    
        // Check if scale values have changed
        // if(mesh.prevMeshWidth === meshWidth && mesh.prevMeshHeight === meshHeight) {
        //     return; // Skip if the scale hasn't changed
        // }

  
        // Apply scale to match the desired size
        mesh.scale.set(meshWidth, meshHeight, 1);
    
        // Update mesh properties for reference
        mesh.width = elementWidth;
        mesh.height = elementHeight;
        mesh.viewportWidth = viewportWidth;
        mesh.viewportHeight = viewportHeight;
        
        
        mesh.prevMeshWidth = meshWidth;
        mesh.prevMeshHeight = meshHeight;
    }
    

    positionMesh(mesh, x, y){
      
        //if( mesh.prevX == x && mesh.prevY == y) return;
     
        const ndcX = ((x + mesh.width / 2) / this.width) * 2 - 1; // Adjust for mesh center
        const ndcY = -(((y + mesh.height / 2) / this.height) * 2 - 1); // Adjust for mesh center and invert Y axis
        

        const worldX = (ndcX * mesh.viewportWidth) / 2;// Convert NDC to world space
        const worldY = (ndcY * mesh.viewportHeight) / 2;
        mesh.position.set(worldX, worldY, 0);// Position the mesh in world space
    
        mesh.prevX = x;
        mesh.prevY = y;
        
    }

   
    /**
     * Setup GUI!!!.
     */
    setupGUI(){
        
        if(!this.showGUI){
            return;
        }

       
        GUI.TEXT_OPEN = 'Open Live Settings';
        GUI.TEXT_CLOSED = 'Close';

        this.onCheckClickGUI = this.onCheckClickGUI.bind(this);
        window.addEventListener('pointerdown', this.onCheckClickGUI);
        
        this.gui = new GUI({ closeOnTop: false });
        this.gui.width = 150;
        this.mainHolderDO.screen.appendChild(this.gui.domElement);
        this.gui.domElement.style.position = 'absolute';
        this.gui.domElement.style.bottom = 0;
        this.gui.domElement.style.right = '0';
        this.guiDomElement = this.gui.domElement;
       
        this.gui.closed = true;
        

        FWDSSCUtils.addClass(this.guiDomElement, 'closed');

        this.onOpenGUI = this.onOpenGUI.bind(this);
        this.onCloseGUI = this.onCloseGUI.bind(this);

        this.guiDomElement.addEventListener('pointerup',this.onOpenGUI);
        this.closeGuiButton = this.guiDomElement.querySelector('.dg.main.a .close-button');




        // Spiral folder
        this.guiSpiralFolder = this.gui.addFolder('Carousel');
        this.guiSpiralFolder.open();

        this.guiSpiralFolder
        .add(this, 'showMaskGradient')
        .name('Show mask gradient').onChange(() =>{
            this.updateMaskGradient();
        });
     
        this.guiSpiralFolder
        .add(this, 'snap')
        .name('Snap');

        this.guiSpiralFolder
        .add(this, 'useBlackAndWhite')
        .name('Black and white');

        this.guiSpiralFolder
        .add(this, 'limitOpacity')
        .name('Linmit opacity');
        
        

        this.guiSpiralFolder.add(this, 'opacityStrength', 0, 1, 0.01).name('Opacity strength')

        this.guiSpiralFolder.add(this, 'scrollScaleStrength', 0, 3, 0.01).name('Scroll scale strength');

        this.guiSpiralFolder.add(this, 'scrollSpeedStrength', 0, 1, 0.01).name('Scroll speed strength');

        this.guiSpiralFolder.add(this, 'horizontalGap', 0, 20, 0.1).name('Horizontal gap').onChange(() =>{
            this.meshesAR.forEach(({ mesh, reflectionMesh }) => {

                if(this.spiralOrientation == 'horizontal'){
                    mesh.material.uniforms.uVerticalGap.value = this.horizontalGap;
                }else{
                    this.segmentAngle =  (this.planeWidth / this.radius) + this.verticalGap;
                }
                this.updateMinAndMaxAngle();
            
            });
        });

        this.guiSpiralFolder.add(this, 'verticalGap', 0, 20, 0.1).name('Vertical gap').onChange(() =>{
            this.meshesAR.forEach(({ mesh, reflectionMesh }) => {
                if(this.spiralOrientation == 'horizontal'){
                   this.horizontalGap = this.verticalGap;
                }else{
                    mesh.material.uniforms.uVerticalGap.value = this.verticalGap;
                  
                }
                this.updateMinAndMaxAngle();
            });
        });

     
        this.guiSpiralFolder.add(this, 'curveDistortionStrength', 0, 3, 0.01).name('Curve distortion strength').onChange((value) =>{
            this.meshesAR.forEach((data) => {
                data.mesh.material.uniforms.uCurveDistortionStrength.value = value;
            });
        });


        this.guiSpiralFolder.add(this.carouselGeo, 'x', -8, 8, 0.01).name('x').onChange(() =>{
            this.carouselMeshGroup.position.x  = this.carouselGeo.x;
            
            this.normalSpiralMeshGroup.position.x = this.carouselGeo.x;
            this.normalSpiralMeshGroup.matrixAutoUpdate = true;

            this.dumyMehsGroup.position.x = this.carouselGeo.x;

            this.prt.resize();
        });

        this.guiSpiralFolder.add(this.carouselGeo, 'y', -8, 4, 0.01).name('y').onChange(() =>{
            this.carouselMeshGroup.position.y = this.carouselGeo.y;
            this.normalSpiralMeshGroup.position.y = this.carouselGeo.y;

            this.dumyMehsGroup.position.y = this.carouselGeo.y;
            this.prt.resize();
        });
        
        this.guiSpiralFolder.add(this.carouselGeo, 'z', -18, 12, 0.01).name('z').onChange(() =>{
            this.carouselMeshGroup.position.z = this.carouselGeo.z;
            this.normalSpiralMeshGroup.position.z = this.carouselGeo.z;
            this.dumyMehsGroup.position.z = this.carouselGeo.z;
            this.prt.resize();
        });
        
        this.guiSpiralFolder.add(this.carouselGeo, 'rotationX', -Math.PI/2 * 3, Math.PI/2 * 3, 0.001).name('Rotation x').onChange(() =>{
            this.normalSpiralMeshGroup.rotation.x = this.carouselGeo.rotationX;
            this.prt.resize();
        });

        this.guiSpiralFolder.add(this.carouselGeo, 'rotationY', -Math.PI/2 * 3, Math.PI/2 * 3, 0.001).name('Rotation y').onChange(() =>{
            this.normalSpiralMeshGroup.rotation.y = this.carouselGeo.rotationY;
          
            this.prt.resize();
        });

        this.guiSpiralFolder.add(this.carouselGeo, 'rotationZ', -Math.PI/2 * 3, Math.PI/2 * 3, 0.001).name('Rotation z').onChange(() =>{
            this.normalSpiralMeshGroup.rotation.z = this.carouselGeo.rotationZ;
         
            this.prt.resize();
        });
    
        this.guiSpiralFolder.add(this, 'liquidDistortionStrength', 0, 1, 0.01).name('Liquid disp. strength').onChange((value) => {
            this.meshesAR.forEach((data) => {
                data.mesh.material.uniforms.uLiquidDisotrionStrength.value = value;
            });
        });

         // Noise effect folder
         this.guNoiseEffectFolder = this.gui.addFolder('Post-processing - Noise effect');
         this.guNoiseEffectFolder.open();
 
         this.guNoiseEffectFolder
         .add(this, 'useNoise')
         .name('Use noise').onChange((value) => {
             this.composer.removePass(this.noisePass); // Disable
             if (value) {
                 this.composer.addPass(this.noisePass); // Enable
             } 
 
             if(this.antialias){
                 this.composer.removePass(this.smaaPass); // Enable
                 this.composer.addPass(this.smaaPass); // Enable
             }
         });
 
         this.guNoiseEffectFolder.add(this, 'noiseSize', 0, 1, 0.01)
         .name('Noise size')
         .onChange((value) => {
             this.noisePass.uniforms.uNoiseSize.value = 1.01 - value;
         });
 
         this.guNoiseEffectFolder.add(this, 'noiseFadeSize', 0, 1, 0.01)
         .name('Fade size')
         .onChange((value) => {
             this.noisePass.uniforms.uNoiseFadeSize.value = new THREE.Vector2(Math.round(this.width * value), 0);
         });
 
         this.guNoiseEffectFolder.add(this, 'noiseBlurStrength', 0, 1, 0.01)
         .name('Noise Blur Strength')
         .onChange((value) => {
             this.noisePass.uniforms.uBlurStrength.value = value * 10;
         });
 
         this.guNoiseEffectFolder.addColor(this, 'noiseFadeColor')
         .name('Noise Fade Color')
         .onChange((value) => {
             this.noisePass.uniforms.uFadeColor.value.set(value);
         });

        
        // Wave post processing
        this.wavePostProcessingFolder = this.gui.addFolder('Post-processing');
        this.wavePostProcessingFolder.open();

        this.wavePostProcessingFolder.add(this, 'antialias').name('Antialias').onChange((value) => {
            if (value) {
                this.composer.addPass(this.smaaPass);
            } else {
                this.composer.removePass(this.smaaPass);
            }
        });

        this.wavePostProcessingFolder.add(this, 'mouseRippleStrength', 0, 2, 0.01).name('Mouse ripple strength');
            
        this.wavePostProcessingFolder.add(this, 'rgbShiftStrength', 0, 2, 0.01).name('RGB shift strength');

        this.wavePostProcessingFolder.add(this, 'waveFrequency', 0, 1, 0.01).name('Wave frequency').onChange((value) =>{
            this.wavePass.uniforms.uWaveFrequency.value = value;
        });

        this.wavePostProcessingFolder.add(this, 'waveAmplitude', 0, 1, 0.01).name('Wave amplitude').onChange((value) =>{
            this.wavePass.uniforms.uWaveAmplitude.value = value;
        });

        this.wavePostProcessingFolder
            .add(this, 'glitch') 
            .name('Glitch')
            .onChange((value) => {
                if (value) {
                    this.composer.addPass(this.glitchPass); // Enable
                } else {
                    this.composer.removePass(this.glitchPass); // Disable
                }
        });
    
        
        // Buldge settings
        this.wavePostProcessingFolder
            .add(this, 'buldge')
            .name('Buldge')
            .onChange((value) => {
                if (value) {
                    this.composer.addPass(this.buldgePass);

                    buldgeFixedController.domElement.style.pointerEvents = 'auto';
                    buldgeFixedController.domElement.style.opacity = '1';

                    buldgeDirectionController.domElement.style.pointerEvents = 'auto';
                    buldgeDirectionController.domElement.style.opacity = '1';

                    buldgeStrengthController.domElement.style.pointerEvents = 'auto';
                    buldgeStrengthController.domElement.style.opacity = '1';
                } else {
                    this.composer.removePass(this.buldgePass);

                    buldgeFixedController.domElement.style.pointerEvents = 'none';
                    buldgeFixedController.domElement.style.opacity = '0.3';

                    buldgeDirectionController.domElement.style.pointerEvents = 'none';
                    buldgeDirectionController.domElement.style.opacity = '0.3';

                    buldgeStrengthController.domElement.style.pointerEvents = 'none';
                    buldgeStrengthController.domElement.style.opacity = '0.3';
                }
        });

        const buldgeFixedController = this.wavePostProcessingFolder
        .add(this, 'buldgeFixed')
        .name('Budlge fixed')

        const buldgeSettings = [
            'in',
            'out',
            'both'
        ];

        const buldgeDirectionController = this.wavePostProcessingFolder
            .add(this, 'buldgeDirection', buldgeSettings) 
            .name('Buldge Direction')
            .onChange((value) => {
                this.buldgeDirection = value;
            });

        const buldgeStrengthController = this.wavePostProcessingFolder.add(this, 'buldgeStrength', 0, 1, 0.01).name('Buldge strength').onChange(() =>{});

        // Initialize state (disable if buldge is initially false)
        if (!this.buldge) {

            buldgeFixedController.domElement.style.pointerEvents = 'none';
            buldgeFixedController.domElement.style.opacity = '0.3';

            buldgeDirectionController.domElement.style.pointerEvents = 'none';
            buldgeDirectionController.domElement.style.opacity = '0.3';

            buldgeStrengthController.domElement.style.pointerEvents = 'none';
            buldgeStrengthController.domElement.style.opacity = '0.3';
        }




        // After image
        this.wavePostProcessingFolder
            .add(this, 'afterImage')
            .name('After image')
            .onChange((value) => {
                if (value) {
                    this.composer.addPass(this.afterimagePass); // Enable
                    afterImageDumpingController.domElement.style.pointerEvents = 'auto';
                    afterImageDumpingController.domElement.style.opacity = '1';
                } else {
                    this.composer.removePass(this.afterimagePass); // Disable
                    afterImageDumpingController.domElement.style.pointerEvents = 'none';
                    afterImageDumpingController.domElement.style.opacity = '0.3';
                }
        });

        const afterImageDumpingController = this.wavePostProcessingFolder.add(this, 'afterImageDumping', 0, 1, 0.01).name('After image dumping').onChange(() =>{
            this.afterimagePass.uniforms['damp'].value = this.afterImageDumping;
        });

        // Initialize state (disable if afterImage is initially false)
        if (!this.afterImage) {
            afterImageDumpingController.domElement.style.pointerEvents = 'none';
            afterImageDumpingController.domElement.style.opacity = '0.3';
        }else{
            afterImageDumpingController.domElement.style.pointerEvents = 'auto';
            afterImageDumpingController.domElement.style.opacity = '1';

        }


        // Ripple distortion
        this.wavePostProcessingFolder
            .add(this, 'rippleDistortion')
            .name('Ripple distortion')
            .onChange((value) => {
                if (value) {
                    this.composer.addPass(this.rippleDistortionPass);

                    rippleDistortionStrengthController.domElement.style.pointerEvents = 'auto';
                    rippleDistortionStrengthController.domElement.style.opacity = '1';

                    rippleDistortionSizeController.domElement.style.pointerEvents = 'auto';
                    rippleDistortionSizeController.domElement.style.opacity = '1';
                } else {
                    this.composer.removePass(this.rippleDistortionPass);

                    rippleDistortionStrengthController.domElement.style.pointerEvents = 'none';
                    rippleDistortionStrengthController.domElement.style.opacity = '0.3';

                    rippleDistortionSizeController.domElement.style.pointerEvents = 'none';
                    rippleDistortionSizeController.domElement.style.opacity = '0.3';
                }
            });

        const rippleDistortionStrengthController = this.wavePostProcessingFolder.add(this, 'rippleDistortionStrength', 0, 1, 0.01).name('Ripple distortion strength').onChange((value) =>{
            this.rippleDistortionPass.uniforms.uLiquidDisotrionStrength.value = value;
        });

        const rippleDistortionSizeController = this.wavePostProcessingFolder.add(this, 'rippleDistortionSize', 0, 1, 0.01).name('Ripple distortion size').onChange((value) =>{
            this.rippleDistortionPass.uniforms.uDistortionSize.value = value;
        });
        

        if (!this.rippleDistortion) {
            rippleDistortionStrengthController.domElement.style.pointerEvents = 'none';
            rippleDistortionStrengthController.domElement.style.opacity = '0.3';

            rippleDistortionSizeController.domElement.style.pointerEvents = 'none';
            rippleDistortionSizeController.domElement.style.opacity = '0.3';
        }


        // Grid distortion controls
        this.wavePostProcessingFolder
            .add(this, 'grid')
            .name('Grid distortion')
            .onChange((value) => {
            if (value) {
                this.regenerateDistiortionGrid();
                this.composer.addPass(this.gridDistortionPass);

                gridSizeController.domElement.style.pointerEvents = 'auto';
                gridSizeController.domElement.style.opacity = '1';

                gridMouseRadiusFactorController.domElement.style.pointerEvents = 'auto';
                gridMouseRadiusFactorController.domElement.style.opacity = '1';

                gridMouseStrengthFactorController.domElement.style.pointerEvents = 'auto';
                gridMouseStrengthFactorController.domElement.style.opacity = '1';

                gridMouseRelaxationController.domElement.style.pointerEvents = 'auto';
                gridMouseRelaxationController.domElement.style.opacity = '1';

                gridAddRGBDistortionController.domElement.style.pointerEvents = 'auto';
                gridAddRGBDistortionController.domElement.style.opacity = '1';
            } else {
                this.composer.removePass(this.gridDistortionPass); // Disable grid distortion

                gridSizeController.domElement.style.pointerEvents = 'none';
                gridSizeController.domElement.style.opacity = '0.3';

                gridMouseRadiusFactorController.domElement.style.pointerEvents = 'none';
                gridMouseRadiusFactorController.domElement.style.opacity = '0.3';

                gridMouseStrengthFactorController.domElement.style.pointerEvents = 'none';
                gridMouseStrengthFactorController.domElement.style.opacity = '0.3';

                gridMouseRelaxationController.domElement.style.pointerEvents = 'none';
                gridMouseRelaxationController.domElement.style.opacity = '0.3';

                gridAddRGBDistortionController.domElement.style.pointerEvents = 'none';
                gridAddRGBDistortionController.domElement.style.opacity = '0.3';
            }
        });

        const gridSizeController = this.wavePostProcessingFolder
            .add(this, 'gridSize', 1, 500, 1)
            .name('Grid size').onChange(() => {
                this.regenerateDistiortionGrid();
            });
            

        const gridMouseRadiusFactorController = this.wavePostProcessingFolder
            .add(this, 'gridMouseRadiusFactor', 0, 1, 0.01)
            .name('Grid mouse radius factor');

        const gridMouseStrengthFactorController = this.wavePostProcessingFolder
            .add(this, 'gridMouseStrengthFactor', 0, 2, 0.01)
            .name('Grid mouse strength factor');

        const gridMouseRelaxationController = this.wavePostProcessingFolder
            .add(this, 'gridMouseRelaxation', 0, 1, 0.01)
            .name('Grid mouse relaxation')
            

        const gridAddRGBDistortionController = this.wavePostProcessingFolder
            .add(this, 'gridAddRGBDistortion')
            .name('Grid RGB distortion').onChange(() => {
                this.gridEffect.uniforms.uAddRGBDistortion.value = this.gridAddRGBDistortion;
            });
            

        if (!this.grid) {
            gridSizeController.domElement.style.pointerEvents = 'none';
            gridSizeController.domElement.style.opacity = '0.3';

            gridMouseRadiusFactorController.domElement.style.pointerEvents = 'none';
            gridMouseRadiusFactorController.domElement.style.opacity = '0.3';

            gridMouseStrengthFactorController.domElement.style.pointerEvents = 'none';
            gridMouseStrengthFactorController.domElement.style.opacity = '0.3';

            gridMouseRelaxationController.domElement.style.pointerEvents = 'none';
            gridMouseRelaxationController.domElement.style.opacity = '0.3';

            gridAddRGBDistortionController.domElement.style.pointerEvents = 'none';
            gridAddRGBDistortionController.domElement.style.opacity = '0.3';
        }

         
        // Collect your folders with names
        const folderList = [
            { folder: this.guiSpiralFolder,          name: 'Carousel' },
            { folder: this.guNoiseEffectFolder,          name: 'Post-processing - Noise effect' },
            { folder: this.wavePostProcessingFolder, name: 'Post-processing' }
    
        ];
  
        folderList.forEach(({ folder, name }) => {
   
            const header = folder.domElement.querySelector('.title');
            if (!header) return;

            // show pointer so user knows it's clickable
            header.style.cursor = 'pointer';

            header.addEventListener('pointerup', () => {
                // delay one tick so lil-gui has already flipped `.closed`
                this.setGUIHeight();

                setTimeout(() => {
                    const isClosed = folder.closed;
                    this.setGUIHeight();
                
                }, 150);

                setTimeout(() => {
                    const isClosed = folder.closed;
                    this.setGUIHeight();
                
                }, 300);
            });
        });

    }

    onCheckClickGUI(e){
        
        const wc =FWDSSCUtils.getViewportMouseCoordinates(e);
        let closeButtonY = this.guiDomElement.querySelector('.close-button.close-bottom').getBoundingClientRect().y;
     
        if(!this.gui.closed){
            if((!FWDSSCUtils.hitTest(this.guiDomElement, wc.x, wc.y)
            || closeButtonY < wc.y)){
         
                setTimeout(() => {
                    this.gui.close();
                    this.onCloseGUI();

                    this.setGUIHeight();

                    setTimeout(() =>{
                        if(this.destroyed) return;
                        this.setGUIHeight();
                    }, 80);

                    setTimeout(() =>{
                        if(this.destroyed) return;
                        this.setGUIHeight();
                    }, 150);

                }, 150);
                
            }
        }
    }

    onOpenGUI = function(){
        this.gui.width = 350;

        this.setGUIHeight();
        setTimeout(() => {
            this.setGUIHeight();
        }, 250);

         setTimeout(() => {
            this.setGUIHeight();
            this.closeGuiButton.addEventListener('click', this.onCloseGUI);
        }, 100);
        this.gui.domElement.removeEventListener('click', this.onOpenGUI);
     
        window.addEventListener('pointerdown', this.onCheckClickGUI);
    }

    onCloseGUI = function(){
        this.gui.width = 150;
   
        this.setGUIHeight();
        this.closeGuiButton.removeEventListener('click', this.onCloseGUI);
        setTimeout(function(){
            this.gui.domElement.addEventListener('click',this.onOpenGUI);
        }.bind(this), 50)

        window.removeEventListener('pointerdown', this.onCheckClickGUI);
    }

    setGUIHeight(){
        if(!this.gui) return;
    
        const child = FWDSSCUtils.getChildren(this.gui.domElement)[1];
        const child2 = FWDSSCUtils.getChildren(this.gui.domElement)[2];
   
        if(this.gui.closed){
            this.gui.domElement.style.height = child2.offsetHeight + 'px';
        }else{
            let sH = this.prt.height;
         
            let height = child.getBoundingClientRect().height + child2.getBoundingClientRect().height;
         
            if(height >= sH){
                this.gui.domElement.style.height = 'calc(100% - 80px)';
               
            }else{
                this.gui.domElement.style.height = height + 'px';
             
            }
        }
    }


    /**
     * Setup stats.
     */
    setupStats(){
        if(!this.showStats){
            return;
        }
    
        this.stats = new Stats();
        this.stats.showPanel(0);

        this.mainHolderDO.screen.appendChild(this.stats.dom);

    }

    /**
     * Destroy.
     */
    destroy(){
        if(this.destroyed) return;
        this.destroyed = true;
        
        this.stop();

        window.removeEventListener('click', this.onCheckClickGUI);

        if(this.gui){
            window.removeEventListener('pointerdown', this.onCheckClickGUI);
            this.guiDomElement.removeEventListener('pointerup',this.onOpenGUI);
            this.closeGuiButton.removeEventListener('pointerup', this.onCloseGUI);
            this.guiDomElement.removeEventListener('pointerup',this.onOpenGUI);
        }


        this.prt.mainDO.screen.removeEventListener('touchstart', this.onDragStart, { passive: false });
        document.removeEventListener('touchend', this.onDragEnd);
        window.removeEventListener('pointermove', this.checkDragDirection, { capture: true });
        window.removeEventListener('touchmove', this.onDragMove, { passive: false, capture: true });
        window.removeEventListener('pointermove', this.onDragMove, { capture: true });
        window.removeEventListener('pointermove', this.onMouseMove);

        if(this.meshesAR){
            this.meshesAR.forEach((data) => {
                data.mesh.geometry.dispose();
                data.mesh.material.dispose();
                data.reflectionMesh.geometry.dispose();
                data.reflectionMesh.material.dispose();
            });
        }
    }

}