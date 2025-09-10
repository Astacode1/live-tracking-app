import { useState } from 'react';
import { Category } from '../lib/api';
import { useCategories, useCreateCategory } from '../hooks/useTasks';
import { Button } from './ui/button';
import { Input } from './ui/input';

interface CategoryDropdownProps {
  value?: string;
  onChange: (categoryId: string | undefined) => void;
  placeholder?: string;
  className?: string;
}

export const CategoryDropdown = ({ value, onChange, placeholder = "Select category", className }: CategoryDropdownProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');
  
  const { data: categories = [], isLoading } = useCategories();
  const createCategoryMutation = useCreateCategory();

  const selectedCategory = categories.find(cat => cat.id === value);

  const handleSelect = (categoryId: string | undefined) => {
    onChange(categoryId);
    setIsOpen(false);
  };

  const handleCreateCategory = async () => {
    if (!newCategoryName.trim()) return;
    
    try {
      const newCategory = await createCategoryMutation.mutateAsync({
        name: newCategoryName.trim(),
        color: '#3b82f6' // Default blue color
      });
      onChange(newCategory.id);
      setNewCategoryName('');
      setIsCreating(false);
      setIsOpen(false);
    } catch (error) {
      console.error('Error creating category:', error);
    }
  };

  const colors = [
    '#3b82f6', '#ef4444', '#10b981', '#f59e0b', 
    '#8b5cf6', '#06b6d4', '#f97316', '#84cc16'
  ];

  if (isLoading) {
    return (
      <div className={`w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-50 ${className}`}>
        Loading categories...
      </div>
    );
  }

  return (
    <div className={`relative ${className}`}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="w-full px-3 py-2 text-left border border-gray-300 rounded-md bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            {selectedCategory ? (
              <>
                <div 
                  className="w-3 h-3 rounded-full"
                  style={{ backgroundColor: selectedCategory.color || '#3b82f6' }}
                />
                <span>{selectedCategory.name}</span>
              </>
            ) : (
              <span className="text-gray-500">{placeholder}</span>
            )}
          </div>
          <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </div>
      </button>

      {isOpen && (
        <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-md shadow-lg max-h-60 overflow-auto">
          <div className="py-1">
            <button
              type="button"
              onClick={() => handleSelect(undefined)}
              className="w-full px-3 py-2 text-left hover:bg-gray-100 flex items-center gap-2"
            >
              <div className="w-3 h-3 rounded-full border-2 border-gray-300" />
              <span className="text-gray-500">No category</span>
            </button>
            
            {categories.map((category) => (
              <button
                key={category.id}
                type="button"
                onClick={() => handleSelect(category.id)}
                className="w-full px-3 py-2 text-left hover:bg-gray-100 flex items-center gap-2"
              >
                <div 
                  className="w-3 h-3 rounded-full"
                  style={{ backgroundColor: category.color || '#3b82f6' }}
                />
                <span>{category.name}</span>
                {category._count && (
                  <span className="ml-auto text-xs text-gray-500">
                    {category._count.tasks} tasks
                  </span>
                )}
              </button>
            ))}
            
            <hr className="my-1" />
            
            {!isCreating ? (
              <button
                type="button"
                onClick={() => setIsCreating(true)}
                className="w-full px-3 py-2 text-left hover:bg-gray-100 text-blue-600 font-medium"
              >
                + Create new category
              </button>
            ) : (
              <div className="p-3 border-t">
                <Input
                  type="text"
                  placeholder="Category name"
                  value={newCategoryName}
                  onChange={(e) => setNewCategoryName(e.target.value)}
                  onKeyPress={(e) => {
                    if (e.key === 'Enter') {
                      handleCreateCategory();
                    } else if (e.key === 'Escape') {
                      setIsCreating(false);
                      setNewCategoryName('');
                    }
                  }}
                  className="mb-2"
                  autoFocus
                />
                <div className="flex gap-2">
                  <Button
                    type="button"
                    onClick={handleCreateCategory}
                    disabled={!newCategoryName.trim() || createCategoryMutation.isPending}
                    size="sm"
                  >
                    {createCategoryMutation.isPending ? '...' : 'Create'}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      setIsCreating(false);
                      setNewCategoryName('');
                    }}
                    size="sm"
                  >
                    Cancel
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
