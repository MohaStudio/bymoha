/**
 * Shader Spiral Carousel PACKAGED v:1.0
 * Shader Spiral Carousel.
 * @author Tibi - FWDesign [https://webdesign-flash.ro/]
 * Copyright © Since 2006 All Rights Reserved.
 */

import FWDSSCDisplayObject from "./FWDSSCDisplayObject";
import FWDSSCEventDispather from "./FWDSSCEventDispather";
import FWDSSCUtils from "./FWDSSCUtils";
import FWDSSCData from "./FWDSSCData";
import FWDSSCSpiralManager from "./FWDSSCSpiralManager";  
import FWDSSCErrorWindow from "./FWDSSCErrorWindow";
import FWDSSCPreloader from "./FWDSSCPreloader";


export default class FWDSSC extends FWDSSCEventDispather{

    static RESPONSIVE = "responsive";
	static AFTER_PARENT = "afterparent";
    static ERROR = 'error';
    static ITEM_UPDATE = 'itemUpdate';

    static IMAGE = 'IMAGE';
    static VIDEO = 'VIDEO';
    static YOUTUBE = 'YOUTUBE';
    static VIMEO = 'VIMEO';
    static AUDIO = 'AUDIO';
    static IFRAME = 'IFRAME';
    static HTML = 'HTML';
    static NONE = 'NONE';
    static RL_SHOW_START = 'rlShowStart';
    static RL_HIDE_COMPLETE = 'rlHideComplete';


    /*
     * Initialize
     */
    constructor(settings){
      
        super();
        this.settings = settings;
        
        
        // Set instance name.
        this.instance = settings.instance;
        window[this.instance] = this;
        this.instaceID = parseInt(this.instance.replace(/\D/g, ""), 10);
        window['FWDSSC'] = FWDSSC;

        if(!FWDSSC.mainAR){
            FWDSSC.mainAR = []
        }
        FWDSSC.mainAR.push(this);
       
     
        // Set display type.
        this.displayType = settings.displayType || FWDSSC.RESPONSIVE;
		if(this.displayType.toLowerCase() != FWDSSC.RESPONSIVE 
        && this.displayType.toLowerCase() != FWDSSC.AFTER_PARENT){
                this.displayType = FWDSSC.RESPONSIVE;
        }
        this.displayType = this.displayType.toLowerCase();
       

        // Set parent.
        if(settings.parentId === undefined){
            alert("Shader Spiral Carousel container parentId property is not found in the settings! ");
            return;
        }

        this.stageContainer = FWDSSCUtils.getChildById(settings.parentId);   
        if(!this.stageContainer){
            alert("Shader Spiral Carousel container holder div is not found, please make sure that the container holder div exsists and the id is correct! " + settings.parentId);
            return;
        }
        this.stageContainer.style.position = 'relative';


        // Set various properties.
        this.wpPluginPath = this.settings.wpPluginPath;
        this.fontIcon = this.settings.fontIcon || 'fwdsscicon';
        this.backgroundColor = settings.backgroundColor || '#1a1a1a';
        this.maxWidth = settings.maxWidth || 1000;
        this.maxHeight = settings.maxHeight || 700; 
        this.autoScale = settings.autoScale == "yes" ? true : false;
        this.paralax = settings.paralax == "yes" ? true : false;
        this.initializeWhenVisible = settings.initializeWhenVisible == "yes" ? true : false;
        this.fixedPreloder = settings.fixedPreloder == "no" ? false : true;
        this.showPreloader = settings.showPreloader == "yes" ? true : false;
        this.preloaderColor = settings.preloaderColor || '#FFFFFF';
        this.type = settings.type || 'carousel';
        this.stopScrollingForPx = settings.stopScrollingForPx;
        if(this.stopScrollingForPx === undefined) this.stopScrollingForPx = 0;
        this.autoScaleStartWidth = settings.autoScaleStartWidth || 1400;
		

        // Setup main stuff.
        this.setupMainDO();
      
        this.setupErrorWindow();
        this.startResize();

        this.setupPreloader();
      
        if(!this.initializeWhenVisible){
          this.setupData();
        }else{
            this.onScroll();
        }
     
        this.onVisibilityChange = this.onVisibilityChange.bind(this);
        document.addEventListener('visibilitychange', this.onVisibilityChange);
    }


    /**
     * Tab visibility change.
     */
     onVisibilityChange(){
        if(this.carouselManagerDO){
            if (document.hidden) {
                this.carouselManagerDO.stop();                
            } else {
                this.carouselManagerDO.play();
            }
        }
    }


    /**
     * Setup main display object.
     */
    setupMainDO() {
        this.mainDO = new FWDSSCDisplayObject();
        this.mainDO.screen.className = 'fwdssc';
        this.mainDO.style.background = this.backgroundColor;
        this.stageContainer.appendChild(this.mainDO.screen);
    }
    

    /**
     * Paralax RAF.
     */
    startRAF() {
        const step = () => {
        
            let pos = this.mainDO.rect.top / 2;
            if (pos > 0) {
                pos = 0;
            }
            pos *= -1;
    
            if (this.mainDO.rect.top >= -this.height && this.mainDO.rect.top < this.ws.h) {
                this.carouselManagerDO.mainHolderDO.y = pos;
                this.myReq = requestAnimationFrame(step);
            }
        };
    
        cancelAnimationFrame(this.myReq);
        this.myReq = requestAnimationFrame(step);
    }

    stopRAF() {
        cancelAnimationFrame(this.myReq);
    }
    

    /*
     * Resize and scroll.
     */
    startResize(){
        window.addEventListener("resize", this.onResize.bind(this));
        this.onResize();

        this.onScroll = this.onScroll.bind(this);
        window.addEventListener('scroll', this.onScroll);
    }

    onScroll(){
        this.globalX = this.mainDO.rect.x;
        this.globalY = this.mainDO.rect.y;
      
        if(FWDSSCUtils.elementIsVisibleInViewport(this.mainDO.screen, true)){
          
            if(this.initializeWhenVisible && !this.data){
                this.setupData();
            }
            if(this.carouselManagerDO){
                if(!this.carouselManagerDO.isPlaying){
                    this.carouselManagerDO.play();
                    this.carouselManagerDO.renderer.antialias = false;
                }
                this.carouselManagerDO.hasScrolled = true;
            }
        }else{
            if(this.carouselManagerDO){
                if(this.carouselManagerDO.isPlaying){
                    this.carouselManagerDO.renderer.antialias = true;
                    this.carouselManagerDO.stop();
                    this.stopRAF();
                }
            }
        }
     
    }


    onResize(e){
        this.resize(e);
    }

    resize(){
	    this.wsw = FWDSSCUtils.getViewportSize().w;
		this.wsh = FWDSSCUtils.getViewportSize().h;
		this.pageXOffset = FWDSSCUtils.getScrollOffsets().x;
		this.pageYOffset = FWDSSCUtils.getScrollOffsets().y;
        this.globalX = this.mainDO.rect.x;
        this.globalY = this.mainDO.rect.y;
   
        const clamp01 = v => Math.max(0, Math.min(1, v));

        if (this.displayType === FWDSSC.RESPONSIVE) {
            this.stageContainer.style.width = "100%";
            const w = this.stageContainer.offsetWidth;
            const clampedW = Math.min(w, this.maxWidth);
            if (clampedW !== w) this.stageContainer.style.width = this.maxWidth + "px";
            this.width = clampedW;

            const minHeight = 300;

            if (this.autoScale) {
                if (this.width >= this.autoScaleStartWidth) {
                    this.height = this.maxHeight;
                } else {
                    const t = clamp01(this.width / this.autoScaleStartWidth);
                    const eased = Math.pow(t, 2.5); 
                    this.height = Math.round(minHeight + (this.maxHeight - minHeight) * eased);
                }
            } else {
                this.height = this.maxHeight;
            }

            this.mainDO.x = 0;
            this.mainDO.y = 0;
            this.stageContainer.style.height = this.height + "px";
            this.scale = Math.min(this.width / this.height, 1);
        }else if(this.displayType == FWDSSC.AFTER_PARENT){
            this.width = this.stageContainer.offsetWidth;
			this.height = this.stageContainer.offsetHeight;
        }

        this.resizeWidth = this.width;
        this.resizeHeight = this.height;
      

        this.mainDO.width = this.width;
		this.mainDO.height = this.height
       
        this.totalHeightWithOffset = this.height + this.stopScrollingForPx;

        this.isResizing = true;
        clearTimeout(this.resizeTO);
        this.resizeTO = setTimeout(() => {
            this.isResizing = false;
        }, 10);

        if(this.carouselManagerDO) this.carouselManagerDO.resize(this.width, this.height);

        this.prevHeight = this.height;
    }


    /**
     * Setup data.
     */
    setupData(){
        this.data = new FWDSSCData(this.settings);

        this.onDataError = this.onDataError.bind(this);
        this.data.addEventListener(FWDSSCData.ERROR, this.onDataError);

        this.onDataReady = this.onDataReady.bind(this);
        this.data.addEventListener(FWDSSCData.READY, this.onDataReady);
    }

    onDataError(e){
        this.errorWindowDO.showText(e.text);
        this.dispatchEvent(FWDSSC.ERROR, {text:e.text});
    }

    onDataReady(e){
        this.setupManager();
        this.setupRL();
        this.resize();

        setTimeout(() => {
            this.preloaderDO.stopRender();
        }, 1500);
    }

    /**
     * Setup prealoder
     */
    setupRL() {
        if (!this.data.useLightbox) return;

        var rlInst = FWDSSCUtils.getHashParam('rlguid');
        if(rlInst){
            var rlObj = "fwdssc" + this.instaceID + '_';
			window[rlObj] = this.data.lightboxAR;
        }


        // If already present, init immediately.
        if (window.FWDRL) {
            FWDSSC.hasRL = true;
            this.initializeRL();
            return;
        }

        // If not already loading, start loading.
        if (!FWDSSC.hasLoadRL) {
            const script = document.createElement('script');
            script.src = `${this.data.rlPath}/js/FWDRL.js`;
            script.async = true;

            script.onload = () => {
            FWDSSC.hasRL = true;
                this.clearRlPoll();
                this.initializeRL();
            };

            script.onerror = (e) => {
                this.clearRlPoll();
                const msg = 'Error on loading the lightbox component.';
                this.errorWindowDO?.showText?.(msg);
                this.dispatchEvent(FWDSSC.ERROR, { text: msg, event: e });
            };

            document.head.appendChild(script);
            FWDSSC.hasLoadRL = true;
        } else {
            // Already loading elsewhere; wait for it to appear.
            this.startRlPoll();
        }
    }

    startRlPoll() {
        this.clearRlPoll();
        this.rlTO = setInterval(() => {
            if (window.FWDRL) {
            FWDSSC.hasRL = true;
            this.clearRlPoll();
            this.initializeRL();
            }
        }, 50);
    }

    clearRlPoll() {
        if (this.rlTO) {
            clearInterval(this.rlTO);
            this.rlTO = null;
        }
    }

    // Optional: keep these if you prefer method references
    rlLoadError(e) {
        this.clearRlPoll();
        const msg = 'Error on loading the lightbox component.';
        this.errorWindowDO?.showText?.(msg);
        this.dispatchEvent(FWDSSC.ERROR, { text: msg, event: e });
    }

    rlLoadDone() {
        FWDSSC.hasRL = true;
        this.clearRlPoll();
        this.initializeRL();
    }


    /**
     * Initialize RL
     */
    initializeRL(){
        if(!window['FWDRL']) return;
        if(this.destroyed) return;

        new FWDRL({	
            // General settings.
            instanceName: this.instanceName + '_rl',
            mainFolderPath: this.data.rlPath + "/content",
            cls:"fwdssc-rl",
            fontIcon:"fwdssc-icon",
            rightClickContextMenu: this.data.rightClickContextMenu,
            useDeepLinking: this.data.rlUseDeepLinking,
            useVectorIcons: this.data.useVectorIcons,
            buttonsAlignment:this.data.rlButtonsAlignment,
            mediaLazyLoading:this.data.rlMediaLazyLoading,
            useDrag:this.data.rlUseDrag,
            useAsModal:this.data.rlUseAsModal,
            showSlideShowButton:this.data.rlShowSlideShowButton,
            showSlideShowAnimation:this.data.rlShowSlideShowAnimation,
            slideShowAutoPlay:this.data.rlSlideShowAutoPlay,
            slideShowAutoStop:this.data.rlSlideShowAutoStop,
            slideShowDelay:this.data.rlSlideShowDelay,
            slideShowBkColor:this.data.rlSlideShowBkColor,
            slideShowFillColor:this.data.rlSlideShowFillColor,
            useKeyboard:this.data.rlUseKeyboard,
            useDoubleClick:this.data.rlUseDoubleClick,
            showCloseButton:this.data.rlShowCloseButton,
            showFullscreenButton:this.data.rlShowFullscreenButton,
            showZoomButton:this.data.rlShowZoomButton,
            showCounter:this.data.rlShowCounter,
            showNextAndPrevBtns:this.data.rlShowNextAndPrevBtns,
            maxZoom:this.data.rlMaxZoom,
            buttonsHideDelay:this.data.rlButtonsHideDelay,
            defaultItemWidth:this.data.rlDefaultItemWidth,
            defaultItemHeight:this.data.rlDefaultItemHeight,
            itemOffsetHeight:this.data.rlItemOffsetHeight,
            itemOffsetHeightButtonsTop:this.data.rlItemOffsetHeightButtonsTop,
            spaceBetweenBtns:this.data.rlSpaceBetweenBtns,
            buttonsOffsetIn:this.data.rlButtonsOffsetIn,
            buttonsOffsetOut:this.data.rlButtonsOffsetOut,
            itemBorderSize:this.data.rlItemBorderSize,
            itemBackgroundColor:this.data.rlItemBackgroundColor,
            itemBorderColor:this.data.rlItemBorderColor,
            preloaderBkColor:this.data.rlPreloaderBkColor,
            preloaderFillColor:this.data.rlPreloaderFillColor,
            backgroundColor:this.data.rlBackgroundColor,
            shareButtons:this.data.rlShareButtons,
            shareText:this.data.rlShareText,
            sharedURL:this.data.rlSharedURL,
            shareMainBackgroundColor:this.data.rlShareMainBackgroundColor,
            shareBackgroundColor:this.data.rlShareBackgroundColor,
            showThumbnails:this.data.rlShowThumbnails,
            showThumbnailsIcon:this.data.rlShowThumbnailsIcon,
            thumbnailsHeight:this.data.rlThumbnailsHeight,
            thumbnailsOverlayColor:this.data.rlThumbnailsOverlayColor,
            thumbnailsBorderSize:this.data.rlThumbnailsBorderSize,
            thumbnailsBorderColor:this.data.rlThumbnailsBorderColor,
            spaceBetweenThumbnailsAndItem:this.data.rlSpaceBetweenThumbnailsAndItem,
            thumbnailsOffsetBottom:this.data.rlThumbnailsOffsetBottom,
            spaceBetweenThumbnails:this.data.rlSpaceBetweenThumbnails,
            caption:this.data.rlShowCaption,
            captionPosition:this.data.rlCaptionPosition,
            showCaptionOnSmallScreens:this.data.rlShowCaptionOnSmallScreens,
            captionAnimationType:this.data.rlCaptionAnimationType,
            useVideo:this.data.rlUseVideo,
            fillEntireScreenWithPoster:this.data.rlFillEntireScreenWithPoster,
            volume:this.data.rlVolume,
            videoAutoPlay:this.data.rlVideoAutoPlay,
            nextVideoAutoPlay:this.data.rlNextVideoAutoPlay,
            videoAutoPlayText:this.data.rlVideoAutoPlayText,
            showLogo:this.data.rlShowLogo,
            logoPath:this.data.rlLogoPath,
            logoLink:this.data.rlLogoLink,
            showControllerWhenVideoIsStopped:this.data.rlShowControllerWhenVideoIsStopped,
            showDefaultControllerForVimeo:this.data.rlShowDefaultControllerForVimeo,
            showScrubberWhenControllerIsHidden:this.data.rlShowScrubberWhenControllerIsHidden,
            showRewindButton:this.data.rlShowRewindButton,
            showVolumeButton:this.data.rlShowVolumeButton,
            showTime:this.data.rlShowTime,
            timeColor:this.data.rlTimeColor,
            showChromecastButton:this.data.rlShowChromecastButton,
            showPlaybackRateButton:this.data.rlShowPlaybackRateButton,
            showQualityButton:this.data.rlShowQualityButton,
            showFullScreenButton:this.data.rlShowFullScreenButton,
            showScrubberToolTipLabel:this.data.rlShowScrubberToolTipLabel,
            youtubeQualityButtonNormalColor:this.data.rlYoutubeQualityButtonNormalColor,
            youtubeQualityButtonSelectedColor:this.data.rlYoutubeQualityButtonSelectedColor,
            scrubbersToolTipLabelBackgroundColor:this.data.rlScrubbersToolTipLabelBackgroundColor,
            scrubbersToolTipLabelFontColor:this.data.rlScrubbersToolTipLabelFontColor,
            audioVisualizerLinesColor:this.data.rlAudioVisualizerLinesColor,
            audioVisualizerCircleColor:this.data.rlAudioVisualizerCircleColor,
            thumbnailsPreviewWidth:this.data.rlThumbnailsPreviewWidth,
            thumbnailsPreviewBackgroundColor:this.data.rlThumbnailsPreviewBackgroundColor,
            thumbnailsPreviewBorderColor:this.data.rlThumbnailsPreviewBorderColor,
            thumbnailsPreviewLabelBackgroundColor:this.data.rlThumbnailsPreviewLabelBackgroundColor,
            thumbnailsPreviewLabelFontColor:this.data.rlThumbnailsPreviewLabelFontColor,
            skipToVideoText:this.data.rlSkipToVideoText,
            skipToVideoButtonText:this.data.rlSkipToVideoButtonText
        });
        
        this.rl = window[this.instanceName + '_rl'];

        this.rl.addListener(FWDRL.SHOW_START, ()=>{
            FWDSSC.rlShowed = true;
            this.carouselManagerDO.pausePlayVideos(true);
            this.dispatchEvent(FWDSSC.RL_SHOW_START);
        });
        
        this.rl.addListener(FWDRL.HIDE_START, ()=>{
            this.carouselManagerDO.pausePlayVideos(false);
        });
        
        this.rl.addListener(FWDRL.HIDE_COMPLETE, ()=>{
            FWDSSC.rlShowed = false;
            this.dispatchEvent(FWDSSC.RL_HIDE_COMPLETE);
        });

    }


    /**
     * Setup error window.
     */
    setupErrorWindow(){
        this.errorWindowDO = new FWDSSCErrorWindow(this);
    }


    /**
     * Setup prealoder
     */
    setupPreloader(){
        if(!this.showPreloader) return;
        this.preloaderDO = new FWDSSCPreloader(this.mainDO.screen, this.preloaderColor, this.fixedPreloder);
        this.preloaderDO.render();
    }
    

    /**
     * Setup imamge manager.
     */
    setupManager(){
        this.carouselManagerDO = new FWDSSCSpiralManager(this);
        this.mainDO.addChild(this.carouselManagerDO);

        this.carouselManagerDO.addEventListener(FWDSSCSpiralManager.ERROR, (e) => {
             this.errorWindowDO.showText(e.text);
             this.dispatchEvent(FWDSSC.ERROR, {text:e.text});
        });

        this.carouselManagerDO.addEventListener(FWDSSCSpiralManager.ITEM_UPDATE, (e) => {
            this.dispatchEvent(FWDSSC.ITEM_UPDATE, { id: e.id });
        });
  

        this.carouselManagerDO.addEventListener(FWDSSCSpiralManager.OPEN_LIGHTBOX, (e) => {
            if(!this.rl) return;
			var rlObj = "fwdssc" + this.instaceID + '_';

			window[rlObj] = this.data.lightboxAR;

			this.rl.show(rlObj, e.id);
          
        });
    }


    /**
     * Destroy.
     */
    destroy(){
        if(this.destroyed) return;

        if(this.preloaderDO){
            this.preloaderDO.destroy();
        }

        if(this.data){
            this.data.destroy();
        }
        
        if(this.carouselManagerDO){
            this.carouselManagerDO.destroy();
        }

        if(this.errorWindowDO){
            this.errorWindowDO.destroy();
        }

        window.removeEventListener("resize", this.onResize);
        window.removeEventListener('scroll', this.onScroll);
        document.removeEventListener('visibilitychange', this.onVisibilityChange);

        clearTimeout(this.resizeTO);
        cancelAnimationFrame(this.myReq);

        this.stageContainer.parentElement.removeChild(this.stageContainer);

        FWDSSC.mainAR.splice(FWDSSC.mainAR.indexOf(this), 1);
        window[this.instance] = null;
        
    }

}