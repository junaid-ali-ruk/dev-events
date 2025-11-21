import React, { useState, KeyboardEvent } from 'react';
import { X, Plus } from 'lucide-react';

interface TagInputProps {
    label: string;
    tags: string[];
    onChange: (tags: string[]) => void;
    error?: string;
    placeholder?: string;
}

const TagInput = ({ label, tags, onChange, error, placeholder = "Add a tag..." }: TagInputProps) => {
    const [inputValue, setInputValue] = useState('');

    const handleAddTag = () => {
        const trimmed = inputValue.trim();
        if (trimmed && !tags.includes(trimmed)) {
            onChange([...tags, trimmed]);
            setInputValue('');
        }
    };

    const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            handleAddTag();
        }
    };

    const removeTag = (tagToRemove: string) => {
        onChange(tags.filter(tag => tag !== tagToRemove));
    };

    return (
        <div className="flex flex-col gap-2 w-full">
            <label className="text-light-100 text-sm font-medium">
                {label}
            </label>

            <div className="flex flex-wrap gap-2 mb-2">
                {tags.map((tag) => (
                    <div key={tag} className="bg-dark-100 text-light-100 text-xs rounded-[6px] px-3 py-1.5 flex items-center gap-2 border border-dark-200">
                        <span>{tag}</span>
                        <button
                            type="button"
                            onClick={() => removeTag(tag)}
                            className="text-light-200 hover:text-red-400 transition-colors"
                        >
                            <X size={12} />
                        </button>
                    </div>
                ))}
            </div>

            <div className="flex gap-2">
                <input
                    type="text"
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder={placeholder}
                    className="flex-1 bg-dark-200 text-white rounded-[6px] px-5 py-2.5 outline-none focus:ring-2 focus:ring-primary/50 transition-all placeholder:text-light-200/50 border-transparent"
                />
                <button
                    type="button"
                    onClick={handleAddTag}
                    className="bg-dark-200 hover:bg-dark-100 text-primary border border-dark-200 rounded-[6px] px-4 flex items-center justify-center transition-colors"
                >
                    <Plus size={20} />
                </button>
            </div>

            {error && <p className="text-red-500 text-xs mt-1">{error}</p>}
        </div>
    );
};

export default TagInput;
