import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown } from 'lucide-react';

const Dropdown = ({
  label,
  trigger,
  onChange,
  options = [],
  className = '',
  align = 'left'
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const getSelectedLabel = () => {
    if (typeof trigger === 'object' && trigger !== null && !React.isValidElement(trigger)) {
      const selected = options.find((opt) => opt.value === trigger.value);
      return selected ? selected.label : trigger.placeholder || 'Select...';
    }
    return '';
  };

  const getTriggerValue = () => {
    if (typeof trigger === 'object' && trigger !== null && !React.isValidElement(trigger)) {
      return trigger.value;
    }
    return '';
  };

  const handleSelect = (value) => {
    onChange && onChange(value);
    setIsOpen(false);
  };

  const alignClass = align === 'right' ? 'right-0' : 'left-0';
  const triggerValue = getTriggerValue();
  const selectedLabel = getSelectedLabel();

  return (
    <div className={`relative ${className}`} ref={dropdownRef}>
      {label && (
        <label className="block text-sm font-medium text-slate-700 mb-1.5">
          {label}
        </label>
      )}
      {React.isValidElement(trigger) ? (
        <div onClick={() => setIsOpen(!isOpen)}>{trigger}</div>
      ) : (
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          className="w-full px-4 py-2 border border-slate-300 rounded-lg bg-white text-left text-sm focus:outline-none focus:ring-2 focus:ring-amber-500 flex justify-between items-center"
        >
          <span className={triggerValue ? 'text-slate-900' : 'text-slate-400'}>
            {selectedLabel}
          </span>
          <ChevronDown
            className={`h-4 w-4 text-slate-500 transition-transform ${isOpen ? 'rotate-180' : ''}`}
          />
        </button>
      )}
      {isOpen && (
        <div className={`absolute z-50 w-full mt-1 bg-white border border-slate-200 rounded-lg shadow-lg max-h-60 overflow-auto py-1 ${alignClass}`}>
          {options.map((option) => (
            <div
              key={option.value}
              onClick={() => handleSelect(option.value)}
              className={`px-3 py-2 text-sm cursor-pointer transition-colors hover:bg-amber-50 ${
                option.value === triggerValue
                  ? 'bg-amber-50 text-amber-900 font-medium'
                  : 'text-slate-700'
              }`}
            >
              {option.label}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Dropdown;
