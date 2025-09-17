import { Trash2 } from 'lucide-react';
import { Button } from './button';
import { useState } from 'react';
import { useToast } from '@/hooks/use-toast';

interface DeleteButtonProps {
  onDelete: () => Promise<void>;
  itemType: 'job' | 'contractor';
  isCompact?: boolean;
}

export function DeleteButton({ onDelete, itemType, isCompact = false }: DeleteButtonProps) {
  const [isDeleting, setIsDeleting] = useState(false);
  const { toast } = useToast();

  const handleDelete = async () => {
    if (window.confirm(`Are you sure you want to delete this ${itemType}? This action cannot be undone.`)) {
      try {
        setIsDeleting(true);
        await onDelete();
        toast({
          title: 'Deleted Successfully',
          description: `The ${itemType} has been deleted.`,
        });
      } catch (error) {
        toast({
          title: 'Delete Failed',
          description: `Failed to delete the ${itemType}. Please try again.`,
          variant: 'destructive',
        });
      } finally {
        setIsDeleting(false);
      }
    }
  };

  if (isCompact) {
    return (
      <Button
        variant="ghost"
        size="icon"
        onClick={handleDelete}
        disabled={isDeleting}
        className="h-8 w-8 text-red-600 hover:bg-red-100 hover:text-red-700"
      >
        <Trash2 className="h-4 w-4" />
      </Button>
    );
  }

  return (
    <Button
      variant="destructive"
      onClick={handleDelete}
      disabled={isDeleting}
      className="flex items-center gap-2"
    >
      <Trash2 className="h-4 w-4" />
      {isDeleting ? `Deleting ${itemType}...` : `Delete ${itemType}`}
    </Button>
  );
}
