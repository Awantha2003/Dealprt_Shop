import React, { useRef, useState } from 'react';
import { ImageIcon, LinkIcon, PlusIcon, RefreshCwIcon, XIcon } from 'lucide-react';
import { cn } from '../../utils/cn';

interface ProductImageUploaderProps {
  images: string[];
  onChange: (images: string[]) => void;
  error?: string;
}

/**
 * Image handling approach (documented in the README):
 * files selected from disk are read with FileReader and stored as base64 data
 * URLs, and remote images can be added by URL. Both are persisted in
 * `Product.imageUrls`, so swapping in real object storage later only changes
 * how the URL is produced.
 */
export function ProductImageUploader({ images, onChange, error }: ProductImageUploaderProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [urlDraft, setUrlDraft] = useState('');
  const [showUrlField, setShowUrlField] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  const mainImage = images[Math.min(activeIndex, Math.max(0, images.length - 1))];

  const readFiles = (files: FileList | null, replaceIndex?: number) => {
    if (!files || files.length === 0) return;
    setLocalError(null);
    const accepted = Array.from(files).filter((file) => {
      if (!file.type.startsWith('image/')) {
        setLocalError('Only image files can be uploaded.');
        return false;
      }
      if (file.size > 3_000_000) {
        setLocalError('Images must be smaller than 3 MB.');
        return false;
      }
      return true;
    });

    accepted.forEach((file) => {
      const reader = new FileReader();
      reader.onload = () => {
        const dataUrl = String(reader.result);
        if (replaceIndex !== undefined) {
          onChange(images.map((image, index) => index === replaceIndex ? dataUrl : image));
        } else {
          onChange([...images, dataUrl]);
        }
      };
      reader.readAsDataURL(file);
    });
  };

  const replaceActive = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.onchange = () => readFiles(input.files, activeIndex);
    input.click();
  };

  const addUrl = () => {
    const value = urlDraft.trim();
    if (!value) return;
    if (!/^https?:\/\//i.test(value)) {
      setLocalError('Enter a valid image URL starting with http:// or https://');
      return;
    }
    setLocalError(null);
    onChange([...images, value]);
    setUrlDraft('');
    setShowUrlField(false);
  };

  const removeAt = (index: number) => {
    onChange(images.filter((_, i) => i !== index));
    setActiveIndex(0);
  };

  return (
    <div>
      <p className="mb-2 text-sm font-semibold text-cyprus">Product Image</p>

      {/* Main preview with in-frame Browse / Replace controls */}
      <div className="relative overflow-hidden rounded-card border border-[#EDF1F1] bg-white">
        <div className="flex h-[300px] items-center justify-center p-6">
          {mainImage ?
          <img
            src={mainImage}
            alt="Selected product preview"
            className="max-h-full max-w-full object-contain" /> :


          <div className="text-center">
              <ImageIcon className="mx-auto h-9 w-9 text-[#CBD5D5]" aria-hidden />
              <p className="mt-2 text-sm text-muted">No image selected yet</p>
            </div>
          }
        </div>

        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="absolute bottom-4 left-4 inline-flex items-center gap-2 rounded-lg border border-[#E2E7E7] bg-white px-3 py-2 text-sm font-semibold text-cyprus shadow-sm transition hover:bg-aqua">
          
          <ImageIcon className="h-4 w-4 text-muted" aria-hidden />
          Browse
        </button>
        <button
          type="button"
          onClick={replaceActive}
          disabled={images.length === 0}
          className="absolute bottom-4 right-4 inline-flex items-center gap-2 rounded-lg border border-[#E2E7E7] bg-white px-3 py-2 text-sm font-semibold text-cyprus shadow-sm transition hover:bg-aqua disabled:cursor-not-allowed disabled:opacity-50">
          
          <RefreshCwIcon className="h-4 w-4 text-muted" aria-hidden />
          Replace
        </button>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          multiple
          className="sr-only"
          aria-label="Upload product images"
          onChange={(event) => readFiles(event.target.files)} />
        
      </div>

      {/* Thumbnails + Add Image tile */}
      <ul className="mt-4 grid grid-cols-3 gap-3">
        {images.map((image, index) =>
        <li key={`${image.slice(0, 24)}-${index}`} className="relative">
            <button
            type="button"
            onClick={() => setActiveIndex(index)}
            aria-label={`Preview image ${index + 1}`}
            aria-pressed={index === activeIndex}
            className={cn(
              'flex h-[92px] w-full items-center justify-center overflow-hidden rounded-card border bg-white p-2 transition',
              index === activeIndex ?
              'border-ocean ring-2 ring-ocean/20' :
              'border-[#EDF1F1] hover:border-surf'
            )}>
            
              <img src={image} alt="" className="max-h-full max-w-full object-contain" />
            </button>
            <button
            type="button"
            onClick={() => removeAt(index)}
            aria-label={`Remove image ${index + 1}`}
            title="Remove image"
            className="absolute -right-1.5 -top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-white text-muted shadow-sm ring-1 ring-[#E2E7E7] transition hover:text-danger">
            
              <XIcon className="h-3 w-3" aria-hidden />
            </button>
          </li>
        )}

        <li>
          <div className="flex h-[92px] w-full flex-col items-center justify-center gap-1.5 rounded-card border border-dashed border-[#CBD5D5] bg-white">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex flex-col items-center gap-1.5 text-xs font-semibold text-ocean">
              
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-ocean text-white">
                <PlusIcon className="h-3.5 w-3.5" aria-hidden />
              </span>
              Add Image
            </button>
          </div>
        </li>
      </ul>

      {/* Optional URL entry (documented base64 / URL approach) */}
      <div className="mt-3">
        {showUrlField ?
        <div className="flex gap-2">
            <div className="relative flex-1">
              <LinkIcon
              className="pointer-events-none absolute inset-y-0 left-3 my-auto h-4 w-4 text-muted"
              aria-hidden />
            
              <input
              type="url"
              autoFocus
              value={urlDraft}
              onChange={(event) => setUrlDraft(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Enter') {
                  event.preventDefault();
                  addUrl();
                }
              }}
              aria-label="Image URL"
              placeholder="https://cdn.example.com/product.jpg"
              className="h-10 w-full rounded-lg border border-[#E8EDED] bg-[#F8FAFA] pl-9 pr-3 text-sm text-cyprus placeholder:text-muted focus:border-ocean focus:bg-white focus:ring-2 focus:ring-ocean/20" />
            
            </div>
            <button
            type="button"
            onClick={addUrl}
            className="rounded-lg border border-[#E2E7E7] bg-white px-3.5 text-sm font-semibold text-cyprus transition hover:bg-aqua">
            
              Add
            </button>
          </div> :

        <button
          type="button"
          onClick={() => setShowUrlField(true)}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-brandPurple transition hover:underline">
          
            <LinkIcon className="h-3.5 w-3.5" aria-hidden />
            Add image by URL instead
          </button>
        }
      </div>

      {(localError || error) &&
      <p className="mt-2 text-xs font-medium text-danger">{localError ?? error}</p>
      }
    </div>);

}