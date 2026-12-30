import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { trpc } from '@/lib/trpc';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { TRPCClientErrorLike } from '@trpc/client';
import type { AppRouter } from '@server/trpc/router';
import CategorySelect from '@/components/categories/CategorySelect';
import {
   Dialog,
   DialogContent,
   DialogHeader,
   DialogTitle,
} from '@/components/ui/dialog';
import SuggestCategoryTooltip from '@/components/shared/SuggestCategoryTooltip';

export default function CreateCollectionModal({
   onClose,
   isLoading,
}: {
   onClose: () => void;
   isLoading?: boolean;
}) {
   const navigate = useNavigate();
   const [title, setTitle] = useState('');
   const [description, setDescription] = useState('');
   const [error, setError] = useState('');
   const [categoryId, setCategoryId] = useState('');

   const createCollection = trpc.collections.create.useMutation({
      onSuccess: (collection) => navigate(`/collections/${collection.id}`),
      onError: (err: TRPCClientErrorLike<AppRouter>) => setError(err.message),
   });

   const handleSubmit = async () => {
      createCollection.mutate({
         title,
         description,
         categoryId: categoryId || null,
      });
   };

   return (
      <Dialog
         open
         onOpenChange={(open) => {
            if (!open && !isLoading) onClose();
         }}
      >
         <DialogContent className="sm:max-w-md">
            <DialogHeader>
               <DialogTitle className="text-lg font-semibold">
                  <h1 className="text-xl font-semibold">Create a collection</h1>
               </DialogTitle>
            </DialogHeader>
            <div className="space-y-2 mt-3">
               <Label htmlFor="title">Title</Label>
               <Input
                  id="title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
               />
            </div>

            <div className="space-y-2 mt-3">
               <Label htmlFor="description">Description</Label>
               <Textarea
                  id="description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="max-h-44 scrollbar overflow-y-auto wrap-anywhere"
               />
            </div>

            <div className="space-y-2 mt-3 mb-2">
               <div className="flex items-center gap-2">
                  <Label htmlFor="category">Category</Label>
                  <SuggestCategoryTooltip />
               </div>
               <CategorySelect
                  id="category"
                  value={categoryId}
                  onChange={setCategoryId}
               />
            </div>

            {error && <p className="text-sm text-error">{error}</p>}

            <Button
               onClick={handleSubmit}
               disabled={createCollection.isPending || !title}
            >
               {createCollection.isPending ? 'Creating...' : 'Create'}
            </Button>
         </DialogContent>
      </Dialog>
   );
}
