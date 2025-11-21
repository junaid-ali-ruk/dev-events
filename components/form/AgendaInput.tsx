import React, { useState, KeyboardEvent } from 'react';
import { X, Plus, GripVertical } from 'lucide-react';

interface AgendaInputProps {
    label: string;
    items: string[];
    onChange: (items: string[]) => void;
    error?: string;
    placeholder?: string;
}

const AgendaInput = ({ label, items, onChange, error, placeholder = "e.g. 10:00 AM - Keynote Speech" }: AgendaInputProps) => {
    const [inputValue, setInputValue] = useState('');

    const handleAddItem = () => {
        const trimmed = inputValue.trim();
        if (trimmed) {
            onChange([...items, trimmed]);
            setInputValue('');
        }
    };

    const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            handleAddItem();
        }
    };

    const removeItem = (indexToRemove: number) => {
        onChange(items.filter((_, index) => index !== indexToRemove));
    };

    return (
        <div className="flex flex-col gap-2 w-full">
            <label className="text-light-100 text-sm font-medium">
                {label}
            </label>

            <div className="flex flex-col gap-2 mb-2">
                {items.map((item, index) => (
                    <div key={index} className="bg-dark-100 text-light-100 text-sm rounded-[6px] px-4 py-3 flex items-center justify-between border border-dark-200 group">
                        <div className="flex items-center gap-3">
                            <span className="text-primary font-mono text-xs opacity-50">{(index + 1).toString().padStart(2, '0')}</span>
                            <span>{item}</span>
                        </div>
                        <button
                            type="button"
                            onClick={() => removeItem(index)}
                            className="text-light-200 hover:text-red-400 transition-colors opacity-0 group-hover:opacity-100"
                        >
                            <X size={16} />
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
                    onClick={handleAddItem}
                    className="bg-dark-200 hover:bg-dark-100 text-primary border border-dark-200 rounded-[6px] px-4 flex items-center justify-center transition-colors"
                >
                    <Plus size={20} />
                </button>
            </div>

            {error && <p className="text-red-500 text-xs mt-1">{error}</p>}
        </div>
    );
};

export default AgendaInput;
