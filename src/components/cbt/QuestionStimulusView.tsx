import React from 'react';
import { ZoomIn, Image as ImageIcon } from 'lucide-react';
import { MathRenderer } from '@/src/components/cbt/MathRenderer.tsx';
import { ImagePosition, ImageAlignment, ImageSize } from '@/src/types/cbt.ts';

interface QuestionStimulusViewProps {
  questionText: string;
  imageUrl?: string;
  position?: ImagePosition;
  alignment?: ImageAlignment;
  size?: ImageSize;
  onImageClick?: (url: string) => void;
  className?: string;
}

export const QuestionStimulusView: React.FC<QuestionStimulusViewProps> = ({
  questionText,
  imageUrl,
  position = 'TOP',
  alignment = 'left',
  size = 'md',
  onImageClick,
  className = '',
}) => {
  // Size classes for max-width and max-height
  const getSizeClasses = () => {
    switch (size) {
      case 'sm':
        return 'max-w-[200px] max-h-48';
      case 'lg':
        return 'max-w-[500px] max-h-96';
      case 'full':
        return 'w-full max-h-[480px]';
      case 'md':
      default:
        return 'max-w-[340px] max-h-72';
    }
  };

  // Alignment classes
  const getAlignmentClasses = () => {
    switch (alignment) {
      case 'center':
        return 'mx-auto flex flex-col items-center';
      case 'right':
        return 'ml-auto flex flex-col items-end';
      case 'left':
      default:
        return 'mr-auto flex flex-col items-start';
    }
  };

  const renderImageElement = () => {
    if (!imageUrl) return null;

    return (
      <div className={`relative group ${getAlignmentClasses()} my-2 shrink-0`}>
        <div className="relative overflow-hidden rounded-2xl border border-slate-700/80 bg-slate-900/60 shadow-lg group-hover:border-indigo-500/60 transition">
          <img
            src={imageUrl}
            alt="Stimulus Soal"
            className={`${getSizeClasses()} object-contain rounded-2xl transition duration-200 group-hover:scale-[1.01] cursor-zoom-in`}
            onClick={() => onImageClick && onImageClick(imageUrl)}
          />
          <div
            onClick={() => onImageClick && onImageClick(imageUrl)}
            className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center cursor-zoom-in text-white text-xs font-semibold gap-1.5 backdrop-blur-[1px]"
          >
            <ZoomIn className="w-4 h-4" />
            <span>Perbesar Gambar</span>
          </div>
        </div>
        <div className="text-[10px] text-slate-400 mt-1 flex items-center gap-1 select-none">
          <ImageIcon className="w-3 h-3 text-indigo-400" />
          <span>Gambar Stimulus Soal • Klik untuk memperbesar</span>
        </div>
      </div>
    );
  };

  const renderTextElement = () => (
    <div className="text-slate-100 text-sm md:text-base leading-relaxed font-sans flex-1">
      <MathRenderer content={questionText} />
    </div>
  );

  // If no image, simply render text
  if (!imageUrl) {
    return <div className={`my-3 ${className}`}>{renderTextElement()}</div>;
  }

  // Position: TOP (Atas Teks)
  if (position === 'TOP') {
    return (
      <div className={`my-3 space-y-3 ${className}`}>
        {renderImageElement()}
        {renderTextElement()}
      </div>
    );
  }

  // Position: BOTTOM (Bawah Teks)
  if (position === 'BOTTOM') {
    return (
      <div className={`my-3 space-y-3 ${className}`}>
        {renderTextElement()}
        {renderImageElement()}
      </div>
    );
  }

  // Position: LEFT (Samping Kiri Teks)
  if (position === 'LEFT') {
    return (
      <div
        className={`my-3 flex flex-col md:flex-row gap-5 items-start justify-between ${className}`}
      >
        <div className="md:w-5/12 shrink-0">{renderImageElement()}</div>
        <div className="md:w-7/12 flex-1">{renderTextElement()}</div>
      </div>
    );
  }

  // Position: RIGHT (Samping Kanan Teks)
  if (position === 'RIGHT') {
    return (
      <div
        className={`my-3 flex flex-col md:flex-row gap-5 items-start justify-between ${className}`}
      >
        <div className="md:w-7/12 flex-1">{renderTextElement()}</div>
        <div className="md:w-5/12 shrink-0">{renderImageElement()}</div>
      </div>
    );
  }

  return (
    <div className={`my-3 space-y-3 ${className}`}>
      {renderImageElement()}
      {renderTextElement()}
    </div>
  );
};
