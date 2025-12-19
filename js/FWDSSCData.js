/**
 * Shader Spiral Carousel PACKAGED v:1.0
 * Data class.
 * @author Tibi - FWDesign [https://webdesign-flash.ro/]
 * Copyright © Since 2006 All Rights Reserved.
 */

import FWDSSCEventDispather from "./FWDSSCEventDispather";
import FWDSSCUtils from "./FWDSSCUtils";
import * as FWDSSC_THREE from 'three';

export default class FWDSSCData extends FWDSSCEventDispather{
    
    static ERROR = 'error';
    static READY = 'ready';


    /*
     * Initialize
     */
    constructor(settings){
        super();

        this.settings = settings;

        this.parseProperties();
        this.parseGalleryData();
    }


    /*
     * Parse properties.
     */
    parseProperties(){
      
        this.preloaderRadius = this.settings.preloaderRadius;
        this.preloaderBackgroundColor = this.settings.preloaderBackgroundColor || '#333';
        this.preloaderFillColor = this.settings.preloaderFillColor || '#FFF';
        this.preloaderStrokeSize = this.settings.preloaderStrokeSize || 3;
        this.burnIntensity = this.settings.burnIntensity || 1;
        this.distortionIntensity = this.settings.distortionIntensity || 1;
        this.distortionMouseMoveSensitivity = this.settings.distortionMouseMoveSensitivity || 1;
        this.liquidWavesIntensity = this.settings.liquidWavesIntensity || 1;
        this.liquidWavesIntensity = Math.round(Number(this.liquidWavesIntensity));

        this.backgroundColor = this.settings.backgroundColor || '#000000';

        this.liquidWavesSpeed = this.settings.liquidWavesSpeed || 3;
        this.liquidWavesSpeed = Math.round(Number(this.liquidWavesSpeed));
        

        this.randomizeImages = this.settings.randomizeImages || "no";
        this.randomizeImages = this.randomizeImages == "yes" ? true : false;

        this.snap = this.settings.snap || "no";
        this.snap = this.snap == "yes" ? true : false;

        this.useBlackAndWhite = this.settings.useBlackAndWhite || "no";
        this.useBlackAndWhite = this.useBlackAndWhite == "yes" ? true : false;

        this.useOpacity = this.settings.useOpacity || "yes";
        this.useOpacity = this.useOpacity == "yes" ? true : false;
        
        this.addMouseMoveDistortion = this.settings.addMouseMoveDistortion || "yes";
        this.addMouseMoveDistortion = this.addMouseMoveDistortion == "yes" ? true : false;  
        
        this.distorted = this.settings.distorted || "no";
        this.distorted = this.distorted == "yes" ? true : false;   

        this.inverseDistortionOnMouseMove = this.settings.inverseDistortionOnMouseMove || "no";
        this.inverseDistortionOnMouseMove = this.inverseDistortionOnMouseMove == "yes" ? true : false;   

        this.aggressiveDistortion = this.settings.aggressiveDistortion || "no";
        this.aggressiveDistortion = this.aggressiveDistortion == "yes" ? true : false;      
        
        this.drag = this.settings.drag || "yes";
        this.drag = this.drag == "yes" ? true : false; 

        this.showStats = this.settings.stats || "yes";
        this.showStats = this.showStats == "yes" ? true : false; 
        
        this.showGUI = this.settings.gui || "yes";
        this.showGUI = this.showGUI == "yes" ? true : false; 

        this.planeWidth = this.settings.planeWidth || 8;
        this.planeHeight = this.settings.planeHeight || 5;
        this.radius = this.settings.radius || 5;
        this.radiusY = this.settings.radiusY || 0;

        this.planeWidthRatio = this.settings.planeWidthRatio;
        if(this.planeWidthRatio == undefined){
            this.planeWidthRatio = '0%';
        }else if(this.planeWidthRatio == '0%'){
            this.planeWidthRatio = undefined;
        }

        this.planeHeightRatio = this.settings.planeHeightRatio;
        if(this.planeHeightRatio == undefined){
            this.planeHeightRatio = '0%';
        }else if(this.planeHeightRatio == '0%'){
            this.planeHeightRatio = undefined;
        }

        
        this.liquidDistortionStrength = this.settings.liquidDistortionStrength;
        if(this.liquidDistortionStrength == undefined){
            this.liquidDistortionStrength = 0;
        }

        this.curveDistortionStrength = this.settings.curveDistortionStrength;
        if(this.curveDistortionStrength == undefined){
            this.curveDistortionStrength = 0;
        }

        this.scrollScaleStrength = this.settings.scrollScaleStrength;
        if(this.scrollScaleStrength == undefined){
            this.scrollScaleStrength = 0;
        }

        this.scrollSpeedStrength = this.settings.scrollSpeedStrength;
        if(this.scrollSpeedStrength == undefined){
            this.scrollSpeedStrength = 1;
        }

        this.glitch = this.settings.glitch || "yes";
        this.glitch = this.glitch == "yes" ? true : false;  

        this.infinite = this.settings.infinite || "yes";
        this.infinite = this.infinite == "yes" ? true : false;  

        this.spiralOrientation = this.settings.spiralOrientation || "horizontal";
       
        this.rippleDistortion = this.settings.rippleDistortion || "yes";
        this.rippleDistortion = this.rippleDistortion == "yes" ? true : false;

        this.useIntro = this.settings.useIntro || "yes";
        this.useIntro = this.useIntro == "yes" ? true : false;

        this.showMaskGradient = this.settings.showMaskGradient || "yes";
        this.showMaskGradient = this.showMaskGradient == "yes" ? true : false;

        this.useCaption = this.settings.useCaption || "yes";
        this.useCaption = this.useCaption == "yes" ? true : false;

        this.useNoise = this.settings.useNoise || "no";
        this.useNoise = this.useNoise == "yes" ? true : false;

        this.captionPosition = this.settings.captionPosition || "sticky";

        this.noiseSize = this.settings.noiseSize;
        if(this.noiseSize == undefined){
            this.noiseSize = 0;
        }
        this.noiseBlurStrength = this.settings.noiseBlurStrength || 0.2;
        this.noiseFadeSize = this.settings.noiseFadeSize || 0;
        this.noiseFadeColor = this.settings.noiseFadeColor || '#000000';

        this.waveFrequency = this.settings.waveFrequency;
        if(this.waveFrequency == undefined){
            this.waveFrequency = 0.1;
        }

        this.waveAmplitude = this.settings.waveAmplitude;
        if(this.waveAmplitude == undefined){
            this.waveAmplitude = 0.5;
        }

        this.reflectionSize = this.settings.reflectionSize;
        if(this.reflectionSize == undefined){
            this.reflectionSize = 0.6;
        }

        this.reflectionOpacity = this.settings.reflectionOpacity;
        if(this.reflectionOpacity == undefined){
            this.reflectionOpacity = 0.56;
        }

        this.opacityStrength = this.settings.opacityStrength;
        if(this.opacityStrength == undefined){
            this.opacityStrength = 0.5;
        }

        this.reflectionBlurStrength = this.settings.reflectionBlurStrength;
        if(this.reflectionBlurStrength == undefined){
            this.reflectionBlurStrength = 1;
        }
        
        this.rippleDistortionStrength = this.settings.rippleDistortionStrength;
        if(this.rippleDistortionStrength == undefined){
            this.rippleDistortionStrength = 0.3;
        }

        this.rippleDistortionSize = this.settings.rippleDistortionSize;
        if(this.rippleDistortionSize == undefined){
            this.rippleDistortionSize = 1;
        }

        this.cameraPositionX = this.settings.cameraPositionX;
        if(this.cameraPositionX == undefined){
            this.cameraPositionX = 0;
        }

        this.cameraPositionY = this.settings.cameraPositionY;
        if(this.cameraPositionY == undefined){
            this.cameraPositionY = 0;
        }

        this.cameraRotationX = this.settings.cameraRotationX;
        if(this.cameraRotationX == undefined){
            this.cameraRotationX = 0;
        }

        this.cameraRotationY = this.settings.cameraRotationY;
        if(this.cameraRotationY == undefined){
            this.cameraRotationY = 0;
        }

        this.arcRadiusOffset = this.settings.arcRadiusOffset || 1;
        this.radius = this.settings.radius || 5;
        this.verticalGap = this.settings.verticalGap || 0;
        this.horizontalGap = this.settings.horizontalGap; 
        if(this.horizontalGap == undefined){
            this.horizontalGap = 0;
        }
      
        this.useOpacityValue = this.settings.useOpacityValue || 1;


        // Postporcessing.
        this.buldge = this.settings.buldge || "yes";
        this.buldge = this.buldge == "yes" ? true : false;  

        this.mouseRotation = this.settings.mouseRotation || "yes";
        this.mouseRotation = this.mouseRotation == "yes" ? true : false;

        this.antialias = this.settings.antialias || "yes";
        this.antialias = this.antialias == "yes" ? true : false;  

        this.buldgeFixed = this.settings.buldgeFixed || "yes";
        this.buldgeFixed = this.buldgeFixed == "yes" ? true : false;  

        this.inverseTexture = this.settings.inverseTexture || "no";
        this.inverseTexture = this.inverseTexture == "yes" ? true : false;

        this.logoPath = this.settings.logoPath || null;

        this.buldgeDirection = this.settings.buldgeDirection || "in";
        this.buldgeStrength = this.settings.buldgeStrength;
        if(this.buldgeStrength == undefined){
            this.buldgeStrength = 0.3;
        }

        this.mouseRippleStrength = this.settings.mouseRippleStrength;
        if(this.mouseRippleStrength == undefined){
            this.mouseRippleStrength = 1;
        }

    
        this.rgbShiftStrength = this.settings.rgbShiftStrength;
        if(this.rgbShiftStrength === undefined){
            this.rgbShiftStrength = 0;
        }
        this.rgbEdgeMax = this.settings.rgbEdgeMax;
        if(this.rgbEdgeMax === undefined){
            this.rgbEdgeMax = 0;
        }

        this.grid = this.settings.grid || "yes";
        this.grid = this.grid == "yes" ? true : false;

        this.limitOpacity = this.settings.limitOpacity || "yes";
        this.limitOpacity = this.limitOpacity == "yes" ? true : false;
        

        this.gridAddRGBDistortion = this.settings.gridAddRGBDistortion || "yes";
        this.gridAddRGBDistortion = this.gridAddRGBDistortion == "yes" ? true : false;

        this.gridSize  = this.settings.gridSize;
        if(this.gridSize === undefined){
            this.gridSize = 3;
        }
        if(this.gridSize > 400){
            this.gridSize = 400;
        }

        this.gridMouseRadiusFactor = this.settings.gridMouseRadiusFactor;
        if(this.gridMouseRadiusFactor === undefined){
            this.gridMouseRadiusFactor = 0.25;
        }
        if(this.gridMouseRadiusFactor > 2){
            this.gridMouseRadiusFactor = 2;
        }

        this.gridMouseStrengthFactor = this.settings.gridMouseStrengthFactor;
        if(this.gridMouseStrengthFactor === undefined){
            this.gridMouseStrengthFactor = 1;
        }
        if(this.gridMouseStrengthFactor > 2){
            this.gridMouseStrengthFactor = 2;
        }

        this.gridMouseRelaxation = this.settings.gridMouseRelaxation;
        if(this.gridMouseRelaxation === undefined){
            this.gridMouseRelaxation = 0.9;
        }
        if(this.gridMouseRelaxation > 1){
            this.gridMouseRelaxation = 1;
        }

        this.afterImage = this.settings.afterImage || "no";
        this.afterImage = this.afterImage == "yes" ? true : false;

        this.afterImageDumping = this.settings.afterImageDumping;
        if(this.afterImageDumping === undefined){
            this.afterImageDumping = 0.75;
        }

        this.z = this.settings.z || 0;
        this.y = this.settings.y || 0;
        this.x = this.settings.x || 0;
        this.rotationX = this.settings.rotationX || 0; 
        this.rotationY = this.settings.rotationY || 0;
        this.rotationZ = this.settings.rotationZ || 0;

        this.rgbShiftStrength = this.settings.rgbShiftStrength;
        if(this.rgbShiftStrength === undefined){
            this.rgbShiftStrength = 0;
        }

        this.navigationButtonsBackgroundNormalColor = this.settings.navigationButtonsBackgroundNormalColor || '#FF0000';
        this.navigationButtonsBackgroundSelectedColor = this.settings.navigationButtonsBackgroundSelectedColor || '#00FF00';
        this.navigationButtonsIconNormalColor = this.settings.navigationButtonsIconNormalColor || '#0000FF';
        this.navigationButtonsIconSelectedColor = this.settings.navigationButtonsIconSelectedColor || '#FFFFFF';


        // Lightbox.
        this.rlPath = this.settings.rlPath || 'content/rl';
        this.rlShowScrubberWhenControllerIsHidden = this.settings.rlShowScrubberWhenControllerIsHidden == "yes" ? true : false;
        this.rlShowRewindButton = this.settings.rlShowRewindButton == "yes" ? true : false;
        this.rlShowVolumeButton = this.settings.rlShowVolumeButton == "yes" ? true : false;
        this.rlShowChromecastButton = this.settings.rlShowChromecastButton == "yes" ? true : false;
        this.rlShowChrorlShowPlaybackRateButtonmecastButton = this.settings.rlShowPlaybackRateButton == "yes" ? true : false;
        this.rlShowQualityButton = this.settings.rlShowQualityButton == "yes" ? true : false;
        this.rlShowScrubberToolTipLabel = this.settings.rlShowScrubberToolTipLabel == "yes" ? true : false;
        this.rlShowTime = this.settings.rlShowTime == "yes" ? true : false;
        this.rlTimeColor = this.settings.rlTimeColor || '#B9B9B9';
        this.rlYoutubeQualityButtonNormalColor = this.settings.rlYoutubeQualityButtonNormalColor || '#B9B9B9';
        this.rlYoutubeQualityButtonSelectedColor = this.settings.rlYoutubeQualityButtonSelectedColor || '#FFFFFF';
        this.rlScrubbersToolTipLabelBackgroundColor = this.settings.rlScrubbersToolTipLabelBackgroundColor || '#FFFFFF';
        this.rlScrubbersToolTipLabelFontColor = this.settings.rlScrubbersToolTipLabelFontColor || '#5a5a5a';
        this.rlAudioVisualizerLinesColor = this.settings.rlAudioVisualizerLinesColor || '#eb1919';
        this.genericThumbnailPath = this.settings.genericThumbnailPath || 'content/generic.png';
        this.useLightbox = this.settings.useLightbox == "yes" ? true : false;
        this.rlUseDeepLinking = this.settings.rlUseDeepLinking == "yes" ? true : false;
        this.rlButtonsAlignment = this.settings.rlButtonsAlignment;
        this.rlMediaLazyLoading = this.settings.rlMediaLazyLoading == "yes" ? true : false;
        this.rlUseDrag = this.settings.rlUseDrag == "yes" ? true : false;
        this.rlUseAsModal = this.settings.rlUseAsModal == "yes" ? true : false;
        this.rlShowSlideShowButton = this.settings.rlShowSlideShowButton == "yes" ? true : false;
        this.rlShowSlideShowAnimation = this.settings.rlShowSlideShowAnimation == "yes" ? true : false;
        this.rlSlideShowAutoPlay = this.settings.rlSlideShowAutoPlay == "yes" ? true : false;
        this.rlSlideShowAutoStop = this.settings.rlSlideShowAutoStop == "yes" ? true : false;
        this.rlSlideShowDelay = this.settings.rlSlideShowDelay || 6;
        this.rlSlideShowBkColor = this.settings.rlSlideShowBkColor || '#2e2e2e';
        this.rlSlideShowFillColor = this.settings.rlSlideShowFillColor || '#FFFFFF';
        this.rlUseKeyboard = this.settings.rlUseKeyboard == "yes" ? true : false;
        this.rlUseDoubleClick = this.settings.rlUseDoubleClick == "yes" ? true : false;
        this.rlShowCloseButton = this.settings.rlShowCloseButton == "yes" ? true : false;
        this.rlShowFullscreenButton = this.settings.rlShowFullscreenButton == "yes" ? true : false;
        this.rlShowZoomButton = this.settings.rlShowZoomButton == "yes" ? true : false;
        this.rlShowCounter = this.settings.rlShowCounter == "yes" ? true : false;
        this.rlShowNextAndPrevBtns = this.settings.rlShowNextAndPrevBtns == "yes" ? true : false;
        this.rlMaxZoom = this.settings.rlMaxZoom || 6;
        this.rlButtonsHideDelay = this.settings.rlButtonsHideDelay || 5;
        this.rlDefaultItemWidth = this.settings.rlDefaultItemWidth || 1527;
        this.rlDefaultItemHeight = this.settings.rlDefaultItemHeight || 859;
        this.rlItemOffsetHeight = this.settings.rlItemOffsetHeight || 37;
        this.rlItemOffsetHeightButtonsTop = this.settings.rlItemOffsetHeightButtonsTop || 47;
        this.rlSpaceBetweenBtns = this.settings.rlSpaceBetweenBtns || 8;
        this.rlButtonsOffsetIn = this.settings.rlButtonsOffsetIn || 10;
        this.rlButtonsOffsetOut = this.settings.rlButtonsOffsetOut || 10;
        this.rlItemBorderSize = this.settings.rlItemBorderSize || 0;
        this.rlItemBackgroundColor = this.settings.rlItemBackgroundColor || '#212121';
        this.rlItemBorderColor = this.settings.rlItemBorderColor || '#FFFFFF';
        this.rlPreloaderBkColor = this.settings.rlPreloaderBkColor || '#2e2e2e';
        this.rlPreloaderFillColor = this.settings.rlPreloaderFillColor || '#FFFFFF';
        this.rlBackgroundColor = this.settings.rlBackgroundColor || 'rgba(0,0,0,.99)';
        this.rlShareButtons = this.settings.rlShareButtons || ['facebook', 'twitter', 'linkedin', 'tumblr', 'pinterest', 'reddit', 'buffer', 'digg','blogger'];
        this.rlShareText = this.settings.rlShareText || 'Share on';
        this.rlSharedURL = this.settings.rlSharedURL || 'deeplink';
        this.rlShareMainBackgroundColor = this.settings.rlShareMainBackgroundColor || 'rgba(0,0,0,.4)';
        this.rlShareBackgroundColor = this.settings.rlShareBackgroundColor || '#FFFFFF';
        this.rlShowThumbnails = this.settings.rlShowThumbnails == "yes" ? true : false;
        this.rlShowThumbnailsIcon = this.settings.rlShowThumbnailsIcon == "yes" ? true : false;
        this.rlThumbnailsHeight = this.settings.rlThumbnailsHeight || 80;
        this.rlThumbnailsOverlayColor = this.settings.rlThumbnailsOverlayColor || 'rgba(0,0,0,.4)';
        this.rlThumbnailsBorderSize = this.settings.rlThumbnailsBorderSize;
        if(this.rlThumbnailsBorderSize ==  undefined) this.rlThumbnailsBorderSize = 2;
        this.rlThumbnailsBorderColor = this.settings.rlThumbnailsBorderColor || '#FFFFFF';
        this.rlSpaceBetweenThumbnailsAndItem = this.settings.rlSpaceBetweenThumbnailsAndItem;
        if(this.rlSpaceBetweenThumbnailsAndItem ==  undefined) this.rlSpaceBetweenThumbnailsAndItem = 10;
        this.rlThumbnailsOffsetBottom = this.settings.rlThumbnailsOffsetBottom;
        if(this.rlThumbnailsOffsetBottom ==  undefined) this.rlThumbnailsOffsetBottom = 10;
        this.rlSpaceBetweenThumbnails = this.settings.rlSpaceBetweenThumbnails;
        if(this.rlSpaceBetweenThumbnails ==  undefined) this.rlSpaceBetweenThumbnails = 5;
        this.rlShowCaption = this.settings.rlShowCaption == "yes" ? true : false;
        this.rlCaptionPosition = this.settings.rlCaptionPosition || 'bottomout';
        this.rlShowCaptionOnSmallScreens = this.settings.rlShowCaptionOnSmallScreens == "yes" ? true : false;
        this.rlCaptionAnimationType = this.settings.rlCaptionAnimationType || 'motion';
        this.rlUseVideo = this.settings.rlUseVideo == "yes" ? true : false;
        this.rlFillEntireScreenWithPoster = this.settings.rlFillEntireScreenWithPoster == "yes" ? true : false;
        this.rlVolume = this.settings.rlVolume;
        if(this.rlVolume === undefined) this.rlVolume = 1;
        this.rlVideoAutoPlay = this.settings.rlVideoAutoPlay == "yes" ? true : false;
        this.rlNextVideoAutoPlay = this.settings.rlNextVideoAutoPlay == "yes" ? true : false;
        this.rlVideoAutoPlayText = this.settings.rlVideoAutoPlayText || 'Click to unmute';
        this.rlShowLogo = this.settings.rlShowLogo == "yes" ? true : false;
        this.rlLogoPath = this.settings.rlLogoPath || "content/rl/content/evp/skin/logo.png";
        this.rlThumbnailsPreviewWidth = this.settings.rlThumbnailsPreviewWidth || 196;
        this.rlThumbnailsPreviewBackgroundColor = this.settings.rlThumbnailsPreviewBackgroundColor || "#2e2e2e";
        this.rlThumbnailsPreviewBorderColor = this.settings.rlThumbnailsPreviewBorderColor || "#414141";
        this.rlThumbnailsPreviewLabelBackgroundColor = this.settings.rlThumbnailsPreviewLabelBackgroundColor || "#414141";
        this.rlThumbnailsPreviewLabelFontColor = this.settings.rlThumbnailsPreviewLabelFontColor || "#CCCCCC";
        this.rlSkipToVideoText = this.settings.rlSkipToVideoText || "You can skip to video in: ",
        this.rlSkipToVideoButtonText = this.rlSkipToVideoButtonText || "Skip Ad";
        this.rlAudioVisualizerLinesColor = this.settings.rlAudioVisualizerLinesColor || "#eb1919";
        this.rlAudioVisualizerCircleColor = this.settings.rlAudioVisualizerCircleColor || "#FFFFFF";

    }


   /**
     * Parse gallerdy data.
     */
    parseGalleryData(){
        this.carouselData = [];
        this.lightboxAR = [];
        const lightBoxAR = [];
        const dataAR = []
        this.hasVideo = false;
		var galleryElement = FWDSSCUtils.getChildById(this.settings.carouselDataId);

        if(!galleryElement){
            var error = "Data div with the id <font color='#FF0000'>" + this.settings.carouselDataId + "</font> is not found, please make sure that the container div exsists and the id is correct!";
            setTimeout(function(){
                this.dispatchEvent(FWDSSCData.ERROR, {text:error});
            }.bind(this), 1);
            return;
        }

        var curData = FWDSSCUtils.getChildren(galleryElement);

        if(curData.length <= 1){
            var error = "At least two items are required in the carousel data!";
            setTimeout(function(){
                this.dispatchEvent(FWDSSCData.ERROR, {text:error});
            }.bind(this), 1);
            return;
        }

        if (curData.length > 49) {
            curData.splice(0, curData.length - 49);
        }

        var totalImages = curData.length;

        if(totalImages == 0){
            var error = "At least one image is required in the carousel data!";
            setTimeout(function(){
                this.dispatchEvent(FWDSSCData.ERROR, {text:error});
            }.bind(this), 1);
            return;
        }
        
        for(var i=0; i<totalImages; i++){
            var obj = {};
            var child = curData[i].querySelector('[data-src]');
            var rlChild = curData[i].querySelector('[data-rl-src]');
            var test;
          
            if(!child || (child && !FWDSSCUtils.hasAttribute(child, 'data-src'))){
                var error = "Attribute <font color='#FF0000'>data-src</font> is not found in the carousel data at position nr: <font color='#FF0000'>" + (i + 1) + "</font>.";
                setTimeout(function(){
                    this.dispatchEvent(FWDSSCData.ERROR, {text:error});
                }.bind(this), 1);
                return;
            }

            obj.src = String(FWDSSCUtils.getAttributeValue(child, "data-src"));
            FWDSSCUtils.setMediaType(obj.src, obj);
            
            if(obj.type == 'video'){
                this.hasVideo = true;
            }

            if(!FWDSSCUtils.hasAttribute(child, 'data-width')){
                var error = "Attribute <font color='#FF0000'>data-width</font> is not found in the carousel data at position nr: <font color='#FF0000'>" + (i + 1) + "</font>.";
                setTimeout(function(){
                    this.dispatchEvent(FWDSSCData.ERROR, {text:error});
                }.bind(this), 1);
                return;
            }

            if(!FWDSSCUtils.hasAttribute(child, 'data-height')){
                var error = "Attribute <font color='#FF0000'>data-height</font> is not found in the carousel data at position nr: <font color='#FF0000'>" + (i + 1) + "</font>.";
                setTimeout(function(){
                    this.dispatchEvent(FWDSSCData.ERROR, {text:error});
                }.bind(this), 1);
                return;
            }

            obj.width = Number(FWDSSCUtils.getAttributeValue(child, "data-width"));
            obj.height = Number(FWDSSCUtils.getAttributeValue(child, "data-height"));

            
            // Lightbox
            obj.clickType = 'none';
            if(rlChild){
                let secondObj = {};
                secondObj.type = undefined;
                secondObj.src = String(FWDSSCUtils.getAttributeValue(rlChild, "data-rl-src"));
                secondObj.thumbSrc = obj.src;
                if (/\.mp4$/i.test(obj.src)) {
                    secondObj.thumbSrc = this.genericThumbnailPath;
                    obj.width = 300;
                    obj.height = 199;
                }

                var soTarget = FWDSSCUtils.getAttributeValue(rlChild, "data-rl-target");
                if(soTarget){
                    secondObj.target = soTarget;
                }else{
                    secondObj.target = '_blank';
                }
              

                var soPosterSrc = FWDSSCUtils.getAttributeValue(rlChild, "data-rl-poster-src");
				if(soPosterSrc) secondObj.posterSrc = soPosterSrc;
                
                var soPassword = FWDSSCUtils.getAttributeValue(rlChild, "data-rl-password");
                if(soPassword) secondObj.password = soPassword;

                var soSubtitleSrc = FWDSSCUtils.getAttributeValue(rlChild, "data-rl-subtitle-src");
                if(soSubtitleSrc) secondObj.subtitleSrc = soSubtitleSrc;

                var soThumbnailsPreviewSrc = FWDSSCUtils.getAttributeValue(rlChild, "data-rl-preview-src");
                if(soThumbnailsPreviewSrc) secondObj.thumbnailsPreviewSrc = soThumbnailsPreviewSrc;

                var soVastSrc = FWDSSCUtils.getAttributeValue(rlChild, "data-rl-vast-src");
                if(soVastSrc) secondObj.vastSrc = soVastSrc

                var soWidth = FWDSSCUtils.getAttributeValue(rlChild, "data-rl-width");
                if(soWidth) secondObj.width = soWidth

                var soHeight = FWDSSCUtils.getAttributeValue(rlChild, "data-rl-height");
                if(soHeight) secondObj.height = soHeight

                // Check for rl caption.
                var rlCaption = child.parentNode.querySelector('[data-rl-caption]');
                if(rlCaption){
                    secondObj.caption = rlCaption.innerHTML;
                }

                if(/link:/i.test(secondObj.src)){
                    const m = secondObj.src.match(/link:\s*(https?:\/\/[^\s"'<>)\]]+)/i);
                    const url = m ? m[1] : null;
                    
                    secondObj.type = 'link';
                    obj.link = url;
                    obj.target = String(FWDSSCUtils.getAttributeValue(rlChild, "data-rl-target"));
                    obj.clickType = "link";
                   
                }else if(/none/i.test(secondObj.src)){
                    secondObj.type = 'none';
                    obj.clickType = "none";
                }

                if(secondObj && secondObj.type != 'link' && secondObj.type != "none"){
                    this.setItemType(secondObj, secondObj.src);
                }

                if(secondObj && secondObj.type != "link" && secondObj.type != "none"){
                    lightBoxAR.push(secondObj);
                }
             
                if(!secondObj.link && secondObj.type != 'none'){
                    obj.clickType = secondObj.type;
                }
             
            }

         
            let caption = child.parentNode.querySelector('[data-caption]');
            if(caption) {
                caption = caption.innerHTML;
            }
         
            obj.caption = caption;
         
            dataAR.push(obj);  
         
           
        }

        this.lightboxAR = {playlistItems:lightBoxAR}; 
        this.dataAR = dataAR;
     
      
        this.totalItems = this.dataAR.length;
        
        this.loadTextures();
        this.checkIfAllTexturesAreLoaded();
    }


    /**
     * Set lightbox item type.
     */
    setItemType(obj, str, clickType){
        if(/\.jpg|\.jpeg|\.webp|\.png|\.bmp|\.gif|\.tif|\.tiff|\.jfi|\.jfif|\.exif|\.svg/i.test(str)){
            if(clickType){
                obj.clickType = FWDSSC.IMAGE;
            }else{
                obj.type = FWDSSC.IMAGE;
            }
        }else if(/\.mp4|\.m3u8|\.mpd/i.test(str)){
            if(clickType){
                obj.clickType = FWDSSC.VIDEO;
            }else{
                obj.type = FWDSSC.VIDEO;
            }
        }else if(/youtube\./i.test(str)){
            if(clickType){
                obj.clickType = FWDSSC.YOUTUBE;
            }else{
                obj.type = FWDSSC.YOUTUBE;
            }
        }else if(/vimeo\./i.test(str)){
            if(clickType){
                obj.clickType = FWDSSC.VIMEO;
            }else{
                obj.type = FWDSSC.VIMEO;
            }
        }else if(/\.mp3/i.test(str)){
            if(clickType){
                obj.clickType = FWDSSC.AUDIO;
            }else{
                obj.type = FWDSSC.AUDIO;
            }
        }else if(/https:|http:|\.pdf/i.test(str)){
            if(clickType){
                obj.clickType = FWDSSC.IFRAME;
            }else{
                obj.type = FWDSSC.IFRAME;
            }
        }else if(document.getElementById(str)){
             if(clickType){
                obj.clickType = FWDSSC.HTML;
            }else{
                obj.type = FWDSSC.HTML;
            }
        }
    }
    

    /**
     * Load textures.
     */
    loadTextures(){
        this.texturesAR = [];

        this.startTextureID = 0;
        let textureID = this.startTextureID;

        let nextTextureId = textureID + 1;
        if(nextTextureId > this.totalItems - 1){
            nextTextureId = this.totalItems - 1;
        }

        let prevTextureId = textureID - 1;
        if(prevTextureId < 0){
            prevTextureId = this.totalItems - 1;
        }

        if (!this.videoCache) {
            this.videoCache = {};
        }
    
        this.dataAR.forEach((el) =>  {
         
            let texture;
            if (el.type === 'image') {
                texture = new THREE.Texture();
                texture.needsUpdate = true;
                texture.textureType = 'image';
            } else {
                // Reuse video if already created for this source
                let video = this.videoCache[el.src];
                if (!video) {
                    video = document.createElement('video');
                    video.src = el.src;
                    video.preload = "auto";
                    video.muted = true;
                    video.playsInline = true;
                    video.crossOrigin = 'anonymous';
                    video.loop = true; // Prefer native looping
                    video.play(); // Start playback
                    this.videoCache[el.src] = video;
                }

                // Create the texture and link the video
                texture = new THREE.VideoTexture(video);
                texture.textureType = 'video';
                texture.video = video;
               

                // **Add the update logic here:**
                if(video.requestVideoFrameCallback){
                    const updateTexture = () => {
                        texture.needsUpdate = true;
                        video.requestVideoFrameCallback(updateTexture);
                    };
                    video.requestVideoFrameCallback(updateTexture);
                }else{
                    // Fallback: update roughly at 30fps
                    setInterval(() => {
                        texture.needsUpdate = true;
                    }, 33);
                }

            }

            this.texturesAR.push({
                texture: texture,
                src: el.src,
                type: el.type,
                hasTexture: false,
                width: el.width,
                height: el.height
            })
        });
      
    
       
        // Load first texture
        let centerLoader = new THREE.ImageLoader();
        let nextLoader = new THREE.ImageLoader();
        let prevLoader = new THREE.ImageLoader();

        function loadCenterTexture(){

            if(this.texturesAR[textureID].type == 'video'){
               
                this.texturesAR[textureID].hasTexture = true;
                loadLeftAndRightTextures.bind(this)();
                return;
            }
       

            centerLoader.load(
                this.texturesAR[textureID].src,
                
                // On load
                loadLeftAndRightTextures.bind(this),
                
                // On progress
                undefined,

                // On error
                onLoadError.bind(this)
            )
        }

        loadCenterTexture.bind(this)();

        function onLoadError(){
            let error = 'Texture not found -  <font color="#FF0000">' + this.texturesAR[textureID].src + '</font>';
            console.log(error)
            this.dispatchEvent(FWDSSCData.ERROR, {text:error});
        }

        function onNextError(){
            let error = 'Texture not found -  <font color="#FF0000">' + this.texturesAR[nextTextureId].src + '</font>';
            console.log(error)
            this.dispatchEvent(FWDSSCData.ERROR, {text:error});
        }

        function onPrevError(){
            let error = 'Texture not found -  <font color="#FF0000">' + this.texturesAR[prevTextureId].src + '</font>';
            console.log(error)
            this.dispatchEvent(FWDSSCData.ERROR, {text:error});
        }

        function loadLeftAndRightTextures(image){
            this.texturesAR[textureID].hasTexture = true;
            if(this.texturesAR[textureID].type == 'image'){
                this.texturesAR[textureID].hasTexture = true;
                this.texturesAR[textureID].width = image.naturalWidth;
                this.texturesAR[textureID].height = image.naturalHeight;
                this.texturesAR[textureID].texture.image= image;
            }
        
          loadNextTexture.bind(this)();
          loadPrevTexture.bind(this)();
        }

        
        // Load next textures.
        function loadNextTexture(){
         
            if(this.texturesAR[nextTextureId].hasTexture) return;
          
            if(this.texturesAR[nextTextureId].type == 'video'){
             
                this.texturesAR[nextTextureId].hasTexture = true;
               
                nextTextureId ++;
        
                if(nextTextureId > this.totalItems - 1){
                    nextTextureId = 0;
                }

                loadNextTexture.bind(this)();
                return;
            }
            
            nextLoader.load(
                this.texturesAR[nextTextureId].src,
                
                // On load
                onLoaderNextLoad.bind(this),
                
                // On progress
                undefined,

                // On error
                onNextError.bind(this)
            )
        }
        
        function onLoaderNextLoad(image){
         
            this.texturesAR[nextTextureId].hasTexture = true;
            this.texturesAR[nextTextureId].width = image.naturalWidth;
            this.texturesAR[nextTextureId].height = image.naturalHeight;
            this.texturesAR[nextTextureId].texture.image = image;
        
            nextTextureId ++;
            
            if(nextTextureId > this.totalItems - 1){
                nextTextureId = 0;
            }

            loadNextTexture.bind(this)();
        }

        // Load prev textures
        function loadPrevTexture(){
         
            if(this.texturesAR[prevTextureId].hasTexture) return
          
            if(this.texturesAR[prevTextureId].type == 'video'){
             
                this.texturesAR[prevTextureId].hasTexture = true;
               
                prevTextureId --;
                if(prevTextureId < 0){
                    prevTextureId = this.totalItems - 1;
                }

               
                loadPrevTexture.bind(this)();
                return;
            }
            
            prevLoader.load(
                this.texturesAR[prevTextureId].src,
                
                // On load
                onLoaderPrevLoad.bind(this),
                
                // On progress
                undefined,

                // On error
                onPrevError.bind(this)
            )
        }
        
        function onLoaderPrevLoad(image){
            if(this.texturesAR[prevTextureId].hasTexture) return
            this.texturesAR[prevTextureId].hasTexture = true;
            this.texturesAR[prevTextureId].width = image.naturalWidth;
            this.texturesAR[prevTextureId].height = image.naturalHeight;
            this.texturesAR[prevTextureId].texture.image= image;
         
            prevTextureId --;
            
            if(prevTextureId < 0){
                prevTextureId = this.totalItems - 1;
            }
        
            loadPrevTexture.bind(this)();
        }
    }


    /**
     * Check if all textures are loaded.
     */
    checkIfAllTexturesAreLoaded(){
           
        this.checkLoadedTexturesI = setInterval(() => {
            let texturesLoaded = true;
            this.texturesAR.forEach((element, index) => {
                if(!this.texturesAR[index].hasTexture){
                    texturesLoaded = false;
                }
            });
            

            // All textures are loaded
            if(texturesLoaded){
             
                this.dispatchEvent(FWDSSCData.READY);
                clearInterval(this.checkLoadedTexturesI);
            }
        }, 100);
    }


    /**
     * Destroy.
     */
    destroy(){
        if(this.destroyed) return;
        clearInterval(this.checkLoadedTexturesI);

    }
}