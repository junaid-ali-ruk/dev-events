import React, { useState, useRef, ChangeEvent } from 'react';
import { Upload, X, Image as ImageIcon } from 'lucide-react';
import Image from 'next/image';

interface ImageUploadProps {
    label: string;
    onChange: (file: File | null) => void;
    error?: string;
    value?: string; // For initial value if editing (not used in create but good to have)
}

const ImageUpload = ({ label, onChange, error, value }: ImageUploadProps) => {
    const [preview, setPreview] = useState<string | null>(value || null);
    const [isDragging, setIsDragging] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            processFile(file);
        }
    };

    const processFile = (file: File) => {
        if (!file.type.startsWith('image/')) {
            // Handle error - could expose via callback or internal state
            return;
        }

        const objectUrl = URL.createObjectURL(file);
        setPreview(objectUrl);
        onChange(file);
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
        const file = e.dataTransfer.files?.[0];
        if (file) {
            processFile(file);
        }
    };

    const removeImage = () => {
        setPreview(null);
        onChange(null);
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    return (
        <div className="flex flex-col gap-2 w-full">
            <label className="text-light-100 text-sm font-medium">
                {label}
            </label>

            <div
                className={`relative border-2 border-dashed rounded-[10px] transition-all overflow-hidden min-h-[200px] flex flex-col items-center justify-center cursor-pointer group
          ${isDragging ? 'border-primary bg-dark-200/50' : 'border-dark-200 bg-dark-100 hover:border-primary/50'}
          ${error ? 'border-red-500' : ''}
        `}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
            >
                <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileChange}
                    accept="image/*"
                    className="hidden"
                />

                {preview ? (
                    <div className="relative w-full h-full min-h-[200px]">
                        <Image
                            src={preview}
                            alt="Preview"
                            fill
                            className="object-cover"
                        />
                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                            <p className="text-white font-medium">Click or drop to replace</p>
                        </div>
                        <button
                            type="button"
                            onClick={(e) => {
                                e.stopPropagation();
                                removeImage();
                            }}
                            className="absolute top-2 right-2 bg-black/50 text-white p-1 rounded-full hover:bg-red-500 transition-colors"
                        >
                            <X size={20} />
                        </button>
                    </div>
                ) : (
                    <div className="flex flex-col items-center gap-3 p-6 text-center">
                        <div className="bg-dark-200 p-3 rounded-full text-primary">
                            <Upload size={24} />
                        </div>
                        <div className="flex flex-col gap-1">
                            <p className="text-light-100 font-medium">Click to upload or drag and drop</p>
                            <p className="text-light-200 text-xs">SVG, PNG, JPG or GIF (max. 5MB)</p>
                        </div>
                    </div>
                )}
            </div>

            {error && <p className="text-red-500 text-xs mt-1">{error}</p>}
        </div>
    );
};

export default ImageUpload;
