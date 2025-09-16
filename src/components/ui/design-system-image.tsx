'use client';

import React from 'react';
import { cn } from '@/lib/utils';
import { SPACING, BORDER_RADIUS, SHADOWS, ASPECT_RATIOS } from '@/lib/design-tokens';

interface ImageProps {
  src: string;
  alt: string;
  width?: number | string;
  height?: number | string;
  aspectRatio?: keyof typeof ASPECT_RATIOS;
  variant?: 'default' | 'rounded' | 'circle' | 'square';
  size?: 'sm' | 'md' | 'lg' | 'xl' | '2xl';
  objectFit?: 'cover' | 'contain' | 'fill' | 'none' | 'scale-down';
  className?: string;
  loading?: 'lazy' | 'eager';
  placeholder?: string;
  fallback?: string;
  onError?: () => void;
  onClick?: () => void;
}

export const Image: React.FC<ImageProps> = ({
  src,
  alt,
  width,
  height,
  aspectRatio = 'video',
  variant = 'default',
  size = 'md',
  objectFit = 'cover',
  className,
  loading = 'lazy',
  placeholder,
  fallback,
  onError,
  onClick,
}) => {
  const [imageSrc, setImageSrc] = React.useState(src);
  const [isLoading, setIsLoading] = React.useState(true);
  const [hasError, setHasError] = React.useState(false);

  const sizeStyles = {
    sm: 'w-16 h-16',
    md: 'w-24 h-24',
    lg: 'w-32 h-32',
    xl: 'w-48 h-48',
    '2xl': 'w-64 h-64',
  };

  const variantStyles = {
    default: 'rounded-none',
    rounded: 'rounded-lg',
    circle: 'rounded-full',
    square: 'rounded-none',
  };

  const handleError = () => {
    setHasError(true);
    if (fallback) {
      setImageSrc(fallback);
    }
    onError?.();
  };

  const handleLoad = () => {
    setIsLoading(false);
  };

  return (
    <div
      className={cn(
        'relative overflow-hidden',
        sizeStyles[size],
        variantStyles[variant],
        onClick && 'cursor-pointer',
        className
      )}
      style={{
        aspectRatio: ASPECT_RATIOS[aspectRatio],
        width: width,
        height: height,
      }}
      onClick={onClick}
    >
      {isLoading && placeholder && (
        <div
          className="absolute inset-0 bg-gray-200 animate-pulse flex items-center justify-center"
          style={{
            backgroundImage: `url(${placeholder})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
          }}
        />
      )}
      
      <img
        src={imageSrc}
        alt={alt}
        className={cn(
          'w-full h-full transition-opacity duration-300',
          isLoading ? 'opacity-0' : 'opacity-100'
        )}
        style={{
          objectFit,
        }}
        loading={loading}
        onError={handleError}
        onLoad={handleLoad}
      />
      
      {hasError && !fallback && (
        <div className="absolute inset-0 bg-gray-100 flex items-center justify-center">
          <span className="text-gray-400 text-sm">Failed to load</span>
        </div>
      )}
    </div>
  );
};

interface ImageGalleryProps {
  images: Array<{
    src: string;
    alt: string;
    caption?: string;
  }>;
  columns?: 1 | 2 | 3 | 4;
  gap?: keyof typeof SPACING;
  className?: string;
}

export const ImageGallery: React.FC<ImageGalleryProps> = ({
  images,
  columns = 3,
  gap = 'base',
  className,
}) => {
  const gridClasses = {
    1: 'grid-cols-1',
    2: 'grid-cols-1 md:grid-cols-2',
    3: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3',
    4: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4',
  };

  return (
    <div
      className={cn(
        'grid gap-4',
        gridClasses[columns],
        className
      )}
      style={{
        gap: `${SPACING[gap]}px`,
      }}
    >
      {images.map((image, index) => (
        <div key={index} className="space-y-2">
          <Image
            src={image.src}
            alt={image.alt}
            aspectRatio="square"
            variant="rounded"
            className="w-full"
          />
          {image.caption && (
            <p className="text-sm text-gray-600 text-center">
              {image.caption}
            </p>
          )}
        </div>
      ))}
    </div>
  );
};

interface ImageCarouselProps {
  images: Array<{
    src: string;
    alt: string;
    caption?: string;
  }>;
  autoplay?: boolean;
  interval?: number;
  showDots?: boolean;
  showArrows?: boolean;
  className?: string;
}

export const ImageCarousel: React.FC<ImageCarouselProps> = ({
  images,
  autoplay = false,
  interval = 5000,
  showDots = true,
  showArrows = true,
  className,
}) => {
  const [currentIndex, setCurrentIndex] = React.useState(0);

  React.useEffect(() => {
    if (autoplay && images.length > 1) {
      const timer = setInterval(() => {
        setCurrentIndex((prev) => (prev + 1) % images.length);
      }, interval);

      return () => clearInterval(timer);
    }
  }, [autoplay, interval, images.length]);

  const goToPrevious = () => {
    setCurrentIndex((prev) => (prev - 1 + images.length) % images.length);
  };

  const goToNext = () => {
    setCurrentIndex((prev) => (prev + 1) % images.length);
  };

  const goToSlide = (index: number) => {
    setCurrentIndex(index);
  };

  if (images.length === 0) return null;

  return (
    <div
      className={cn(
        'relative w-full h-96 bg-gray-100 rounded-lg overflow-hidden',
        className
      )}
    >
      {/* Main Image */}
      <div className="relative w-full h-full">
        <Image
          src={images[currentIndex].src}
          alt={images[currentIndex].alt}
          className="w-full h-full"
          aspectRatio="video"
          objectFit="cover"
        />
        
        {/* Caption */}
        {images[currentIndex].caption && (
          <div className="absolute bottom-0 left-0 right-0 bg-black bg-opacity-50 text-white p-4">
            <p className="text-sm">{images[currentIndex].caption}</p>
          </div>
        )}
      </div>

      {/* Navigation Arrows */}
      {showArrows && images.length > 1 && (
        <>
          <button
            onClick={goToPrevious}
            className="absolute left-4 top-1/2 transform -translate-y-1/2 w-10 h-10 bg-black bg-opacity-50 text-white rounded-full flex items-center justify-center hover:bg-opacity-75 transition-opacity duration-200"
          >
            ‹
          </button>
          <button
            onClick={goToNext}
            className="absolute right-4 top-1/2 transform -translate-y-1/2 w-10 h-10 bg-black bg-opacity-50 text-white rounded-full flex items-center justify-center hover:bg-opacity-75 transition-opacity duration-200"
          >
            ›
          </button>
        </>
      )}

      {/* Dots Indicator */}
      {showDots && images.length > 1 && (
        <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex space-x-2">
          {images.map((_, index) => (
            <button
              key={index}
              onClick={() => goToSlide(index)}
              className={cn(
                'w-2 h-2 rounded-full transition-colors duration-200',
                index === currentIndex ? 'bg-white' : 'bg-white bg-opacity-50'
              )}
            />
          ))}
        </div>
      )}
    </div>
  );
};

interface ImageUploadProps {
  onUpload: (files: File[]) => void;
  multiple?: boolean;
  accept?: string;
  maxSize?: number; // in MB
  className?: string;
}

export const ImageUpload: React.FC<ImageUploadProps> = ({
  onUpload,
  multiple = false,
  accept = 'image/*',
  maxSize = 10,
  className,
}) => {
  const [isDragging, setIsDragging] = React.useState(false);
  const [preview, setPreview] = React.useState<string[]>([]);

  const handleFileSelect = (files: FileList | null) => {
    if (!files) return;

    const fileArray = Array.from(files);
    const validFiles = fileArray.filter(file => {
      if (file.size > maxSize * 1024 * 1024) {
        alert(`File ${file.name} is too large. Maximum size is ${maxSize}MB.`);
        return false;
      }
      return true;
    });

    if (validFiles.length > 0) {
      onUpload(validFiles);
      
      // Create previews
      const previews = validFiles.map(file => URL.createObjectURL(file));
      setPreview(previews);
    }
  };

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
    handleFileSelect(e.dataTransfer.files);
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    handleFileSelect(e.target.files);
  };

  return (
    <div
      className={cn(
        'border-2 border-dashed border-gray-300 rounded-lg p-8 text-center transition-colors duration-200',
        isDragging ? 'border-blue-500 bg-blue-50' : 'hover:border-gray-400',
        className
      )}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      <input
        type="file"
        multiple={multiple}
        accept={accept}
        onChange={handleFileInput}
        className="hidden"
        id="image-upload"
      />
      
      <label
        htmlFor="image-upload"
        className="cursor-pointer"
      >
        <div className="space-y-4">
          <div className="w-12 h-12 mx-auto text-gray-400">
            📷
          </div>
          <div>
            <p className="text-lg font-medium text-gray-900">
              {isDragging ? 'Drop images here' : 'Click to upload or drag and drop'}
            </p>
            <p className="text-sm text-gray-500">
              {multiple ? 'Multiple files allowed' : 'Single file only'} • Max {maxSize}MB
            </p>
          </div>
        </div>
      </label>

      {/* Preview */}
      {preview.length > 0 && (
        <div className="mt-4 grid grid-cols-4 gap-2">
          {preview.map((url, index) => (
            <Image
              key={index}
              src={url}
              alt={`Preview ${index + 1}`}
              aspectRatio="square"
              variant="rounded"
              className="w-full h-20"
            />
          ))}
        </div>
      )}
    </div>
  );
};

// Export all components
export {
};
