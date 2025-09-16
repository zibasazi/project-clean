/**
 * Wireframe Image Gallery Components with Golden Ratio Proportions
 * 
 * This component provides a comprehensive image gallery system using the golden ratio
 * for consistent, harmonious designs across the entire application.
 */

'use client';

import React, { useState, useRef, useEffect } from 'react';
import { cn } from '@/lib/utils';
import { WireframeUtils, WireframeProps, SPACING_SCALE, TYPOGRAPHY_SCALE } from '@/lib/wireframe-system';
import { ResponsiveWireframe } from '@/lib/responsive-wireframe';
import { 
  ChevronLeft, 
  ChevronRight, 
  X, 
  Download, 
  Share2, 
  Heart, 
  Star, 
  ZoomIn, 
  ZoomOut, 
  RotateCw, 
  Maximize,
  Minimize,
  Play,
  Pause,
  Volume2,
  VolumeX,
  Settings,
  MoreVertical
} from 'lucide-react';

// Gallery Variants
type GalleryVariant = 'grid' | 'masonry' | 'carousel' | 'lightbox' | 'slider';
type GallerySize = 'sm' | 'md' | 'lg' | 'xl';

// Image Item
interface ImageItem {
  id: string;
  src: string;
  alt: string;
  title?: string;
  description?: string;
  thumbnail?: string;
  width?: number;
  height?: number;
  aspectRatio?: 'square' | 'video' | 'golden' | 'portrait' | 'landscape' | 'auto';
}

// Wireframe Image Gallery Props
interface WireframeImageGalleryProps extends WireframeProps {
  images: ImageItem[];
  variant?: GalleryVariant;
  size?: GallerySize;
  showThumbnails?: boolean;
  showControls?: boolean;
  showCaptions?: boolean;
  isAutoPlay?: boolean;
  autoPlayInterval?: number;
  onImageClick?: (image: ImageItem, index: number) => void;
  className?: string;
}

// Wireframe Image Gallery Component
export const WireframeImageGallery: React.FC<WireframeImageGalleryProps> = ({
  images,
  variant = 'grid',
  size = 'md',
  showThumbnails = true,
  showControls = true,
  showCaptions = true,
  isAutoPlay = false,
  autoPlayInterval = 3000,
  onImageClick,
  padding = 'lg',
  margin = 'md',
  className,
  ...props
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(isAutoPlay);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (isPlaying && isAutoPlay) {
      intervalRef.current = setInterval(() => {
        setCurrentIndex((prev) => (prev + 1) % images.length);
      }, autoPlayInterval);
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isPlaying, isAutoPlay, autoPlayInterval, images.length]);

  const handlePrevious = () => {
    setCurrentIndex((prev) => (prev - 1 + images.length) % images.length);
  };

  const handleNext = () => {
    setCurrentIndex((prev) => (prev + 1) % images.length);
  };

  const handlePlayPause = () => {
    setIsPlaying(!isPlaying);
  };

  const handleZoomIn = () => {
    setZoom(prev => Math.min(prev + 0.25, 3));
  };

  const handleZoomOut = () => {
    setZoom(prev => Math.max(prev - 0.25, 0.25));
  };

  const handleRotate = () => {
    setRotation(prev => (prev + 90) % 360);
  };

  const handleFullscreen = () => {
    setIsFullscreen(!isFullscreen);
  };

  const galleryClasses = cn(
    'w-full',
    {
      'grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4': variant === 'grid',
      'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4': variant === 'masonry',
      'relative': variant === 'carousel' || variant === 'slider',
      'fixed inset-0 z-50 bg-black': variant === 'lightbox' || isFullscreen,
    },
    `p-${padding}`,
    `m-${margin}`,
    className
  );

  const renderGridGallery = () => (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
      {images.map((image, index) => (
        <WireframeImageItem
          key={image.id}
          image={image}
          size={size}
          showCaptions={showCaptions}
          onClick={() => onImageClick?.(image, index)}
        />
      ))}
    </div>
  );

  const renderMasonryGallery = () => (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {images.map((image, index) => (
        <WireframeImageItem
          key={image.id}
          image={image}
          size={size}
          showCaptions={showCaptions}
          onClick={() => onImageClick?.(image, index)}
        />
      ))}
    </div>
  );

  const renderCarouselGallery = () => (
    <div className="relative">
      <div className="relative overflow-hidden rounded-lg">
        <div
          className="flex transition-transform duration-300 ease-in-out"
          style={{ transform: `translateX(-${currentIndex * 100}%)` }}
        >
          {images.map((image, index) => (
            <div key={image.id} className="w-full flex-shrink-0">
              <WireframeImageItem
                image={image}
                size={size}
                showCaptions={showCaptions}
                onClick={() => onImageClick?.(image, index)}
              />
            </div>
          ))}
        </div>
      </div>
      
      {showControls && (
        <>
          <button
            onClick={handlePrevious}
            className="absolute left-4 top-1/2 -translate-y-1/2 p-2 bg-black/50 text-white rounded-full hover:bg-black/70 transition-colors duration-200"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          
          <button
            onClick={handleNext}
            className="absolute right-4 top-1/2 -translate-y-1/2 p-2 bg-black/50 text-white rounded-full hover:bg-black/70 transition-colors duration-200"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </>
      )}
      
      {showThumbnails && (
        <div className="flex space-x-2 rtl:space-x-reverse mt-4 overflow-x-auto">
          {images.map((image, index) => (
            <button
              key={image.id}
              onClick={() => setCurrentIndex(index)}
              className={cn(
                'flex-shrink-0 w-16 h-16 rounded-md overflow-hidden border-2 transition-colors duration-200',
                currentIndex === index
                  ? 'border-primary'
                  : 'border-gray-200 dark:border-gray-700'
              )}
            >
              <img
                src={image.thumbnail || image.src}
                alt={image.alt}
                className="w-full h-full object-cover"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );

  const renderLightboxGallery = () => (
    <div className="fixed inset-0 z-50 bg-black flex items-center justify-center">
      <div className="relative max-w-7xl max-h-full p-4">
        <div className="relative">
          <img
            src={images[currentIndex]?.src}
            alt={images[currentIndex]?.alt}
            className="max-w-full max-h-full object-contain"
            style={{
              transform: `scale(${zoom}) rotate(${rotation}deg)`,
              transition: 'transform 0.3s ease-in-out'
            }}
          />
        </div>
        
        {showControls && (
          <div className="absolute top-4 right-4 flex space-x-2 rtl:space-x-reverse">
            <button
              onClick={handleZoomIn}
              className="p-2 bg-black/50 text-white rounded-full hover:bg-black/70 transition-colors duration-200"
            >
              <ZoomIn className="w-5 h-5" />
            </button>
            
            <button
              onClick={handleZoomOut}
              className="p-2 bg-black/50 text-white rounded-full hover:bg-black/70 transition-colors duration-200"
            >
              <ZoomOut className="w-5 h-5" />
            </button>
            
            <button
              onClick={handleRotate}
              className="p-2 bg-black/50 text-white rounded-full hover:bg-black/70 transition-colors duration-200"
            >
              <RotateCw className="w-5 h-5" />
            </button>
            
            <button
              onClick={handleFullscreen}
              className="p-2 bg-black/50 text-white rounded-full hover:bg-black/70 transition-colors duration-200"
            >
              {isFullscreen ? <Minimize className="w-5 h-5" /> : <Maximize className="w-5 h-5" />}
            </button>
            
            <button
              onClick={() => setIsFullscreen(false)}
              className="p-2 bg-black/50 text-white rounded-full hover:bg-black/70 transition-colors duration-200"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        )}
        
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex space-x-2 rtl:space-x-reverse">
          <button
            onClick={handlePrevious}
            className="p-2 bg-black/50 text-white rounded-full hover:bg-black/70 transition-colors duration-200"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          
          <button
            onClick={handlePlayPause}
            className="p-2 bg-black/50 text-white rounded-full hover:bg-black/70 transition-colors duration-200"
          >
            {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
          </button>
          
          <button
            onClick={handleNext}
            className="p-2 bg-black/50 text-white rounded-full hover:bg-black/70 transition-colors duration-200"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
        
        {showCaptions && images[currentIndex]?.title && (
          <div className="absolute bottom-0 left-0 right-0 bg-black/50 text-white p-4">
            <h3 className="text-lg font-semibold">{images[currentIndex]?.title}</h3>
            {images[currentIndex]?.description && (
              <p className="text-sm text-gray-300">{images[currentIndex]?.description}</p>
            )}
          </div>
        )}
      </div>
    </div>
  );

  const renderGallery = () => {
    switch (variant) {
      case 'grid':
        return renderGridGallery();
      case 'masonry':
        return renderMasonryGallery();
      case 'carousel':
      case 'slider':
        return renderCarouselGallery();
      case 'lightbox':
        return renderLightboxGallery();
      default:
        return renderGridGallery();
    }
  };

  return (
    <div className={galleryClasses} {...props}>
      {renderGallery()}
    </div>
  );
};

// Wireframe Image Item Component
export const WireframeImageItem: React.FC<{
  image: ImageItem;
  size?: GallerySize;
  showCaptions?: boolean;
  onClick?: () => void;
  className?: string;
}> = ({ image, size = 'md', showCaptions = true, onClick, className }) => {
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);

  const itemClasses = cn(
    'relative group cursor-pointer overflow-hidden rounded-lg',
    {
      'aspect-square': image.aspectRatio === 'square',
      'aspect-video': image.aspectRatio === 'video',
      'aspect-[1.618/1]': image.aspectRatio === 'golden',
      'aspect-[3/4]': image.aspectRatio === 'portrait',
      'aspect-[4/3]': image.aspectRatio === 'landscape',
    },
    className
  );

  const imageClasses = cn(
    'w-full h-full object-cover transition-transform duration-300 group-hover:scale-105',
    {
      'opacity-0': isLoading,
      'opacity-100': !isLoading && !hasError,
    }
  );

  const handleImageLoad = () => {
    setIsLoading(false);
  };

  const handleImageError = () => {
    setIsLoading(false);
    setHasError(true);
  };

  return (
    <div className={itemClasses} onClick={onClick}>
      {isLoading && (
        <div className="absolute inset-0 bg-gray-200 dark:bg-gray-700 animate-pulse flex items-center justify-center">
          <div className="w-8 h-8 border-2 border-gray-300 border-t-primary rounded-full animate-spin" />
        </div>
      )}
      
      {hasError ? (
        <div className="absolute inset-0 bg-gray-200 dark:bg-gray-700 flex items-center justify-center">
          <div className="text-gray-500 dark:text-gray-400 text-center">
            <div className="w-8 h-8 mx-auto mb-2">
              <svg viewBox="0 0 24 24" fill="currentColor">
                <path d="M21 19V5c0-1.1-.9-2-2-2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2zM8.5 13.5l2.5 3.01L14.5 12l4.5 6H5l3.5-4.5z"/>
              </svg>
            </div>
            <p className="text-xs">خطا در بارگذاری</p>
          </div>
        </div>
      ) : (
        <img
          src={image.src}
          alt={image.alt}
          className={imageClasses}
          onLoad={handleImageLoad}
          onError={handleImageError}
        />
      )}
      
      {showCaptions && (image.title || image.description) && (
        <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-4">
          <div className="text-white">
            {image.title && (
              <h3 className="text-sm font-semibold mb-1">{image.title}</h3>
            )}
            {image.description && (
              <p className="text-xs text-gray-300">{image.description}</p>
            )}
          </div>
        </div>
      )}
      
      <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
        <div className="flex space-x-1 rtl:space-x-reverse">
          <button className="p-1 bg-black/50 text-white rounded-full hover:bg-black/70 transition-colors duration-200">
            <Heart className="w-4 h-4" />
          </button>
          <button className="p-1 bg-black/50 text-white rounded-full hover:bg-black/70 transition-colors duration-200">
            <Share2 className="w-4 h-4" />
          </button>
          <button className="p-1 bg-black/50 text-white rounded-full hover:bg-black/70 transition-colors duration-200">
            <Download className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

// Wireframe Image Upload Component
export const WireframeImageUpload: React.FC<{
  onImagesUploaded: (images: ImageItem[]) => void;
  maxImages?: number;
  maxSize?: number; // in MB
  acceptedTypes?: string[];
  className?: string;
}> = ({
  onImagesUploaded,
  maxImages = 10,
  maxSize = 5,
  acceptedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'],
  className
}) => {
  const [isDragging, setIsDragging] = useState(false);
  const [uploadedImages, setUploadedImages] = useState<ImageItem[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    
    const files = Array.from(e.dataTransfer.files);
    handleFiles(files);
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    handleFiles(files);
  };

  const handleFiles = (files: File[]) => {
    const validFiles = files.filter(file => {
      if (!acceptedTypes.includes(file.type)) {
        alert(`نوع فایل ${file.name} پشتیبانی نمی‌شود`);
        return false;
      }
      if (file.size > maxSize * 1024 * 1024) {
        alert(`حجم فایل ${file.name} بیش از ${maxSize} مگابایت است`);
        return false;
      }
      return true;
    });

    if (uploadedImages.length + validFiles.length > maxImages) {
      alert(`حداکثر ${maxImages} تصویر می‌توانید آپلود کنید`);
      return;
    }

    const newImages: ImageItem[] = validFiles.map((file, index) => ({
      id: `uploaded-${Date.now()}-${index}`,
      src: URL.createObjectURL(file),
      alt: file.name,
      title: file.name,
      width: 0,
      height: 0,
      aspectRatio: 'auto'
    }));

    setUploadedImages(prev => [...prev, ...newImages]);
    onImagesUploaded([...uploadedImages, ...newImages]);
  };

  const handleRemoveImage = (imageId: string) => {
    const updatedImages = uploadedImages.filter(img => img.id !== imageId);
    setUploadedImages(updatedImages);
    onImagesUploaded(updatedImages);
  };

  const uploadClasses = cn(
    'border-2 border-dashed rounded-lg p-8 text-center transition-colors duration-200',
    {
      'border-primary bg-primary/5': isDragging,
      'border-gray-300 dark:border-gray-600 hover:border-gray-400 dark:hover:border-gray-500': !isDragging,
    },
    className
  );

  return (
    <div className="w-full">
      <div
        className={uploadClasses}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
      >
        <div className="space-y-4">
          <div className="w-12 h-12 mx-auto bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center">
            <svg className="w-6 h-6 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
            </svg>
          </div>
          
          <div>
            <p className="text-sm font-medium text-gray-900 dark:text-white">
              تصاویر را اینجا بکشید یا کلیک کنید
            </p>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              حداکثر {maxImages} تصویر، هر کدام تا {maxSize} مگابایت
            </p>
          </div>
        </div>
      </div>
      
      <input
        ref={fileInputRef}
        type="file"
        multiple
        accept={acceptedTypes.join(',')}
        onChange={handleFileSelect}
        className="hidden"
      />
      
      {uploadedImages.length > 0 && (
        <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-4">
          {uploadedImages.map((image) => (
            <div key={image.id} className="relative group">
              <img
                src={image.src}
                alt={image.alt}
                className="w-full h-24 object-cover rounded-lg"
              />
              <button
                onClick={() => handleRemoveImage(image.id)}
                className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center text-xs hover:bg-red-600 transition-colors duration-200"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default WireframeImageGallery;
