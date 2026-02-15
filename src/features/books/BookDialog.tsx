import { Loader2 } from 'lucide-react'
import * as React from 'react'

import { Button } from '../../components/ui/Button'
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '../../components/ui/Dialog'
import { Input } from '../../components/ui/Input'
import type { BookCreateInput } from '../../types/api'

interface BookDialogProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    form: BookCreateInput
    onChange: (key: keyof BookCreateInput, value: string | number) => void
    onSubmit: (e: React.FormEvent) => void
    editingId: number | null
    isSubmitting: boolean
}

export function BookDialog({
    open,
    onOpenChange,
    form,
    onChange,
    onSubmit,
    editingId,
    isSubmitting,
}: BookDialogProps) {
    // Reset form when dialog closes? logic is in parent

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[425px]">
                <form onSubmit={onSubmit}>
                    <DialogHeader>
                        <DialogTitle>{editingId ? 'Edit Book' : 'Add New Book'}</DialogTitle>
                        <DialogDescription>
                            {editingId
                                ? 'Make changes to the book details here. Click save when you\'re done.'
                                : 'Fill in the details to add a new book to the library catalog.'}
                        </DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                        <div className="grid gap-2">
                            <label htmlFor="title" className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                                Title
                            </label>
                            <Input
                                id="title"
                                required
                                value={form.title}
                                onChange={(e) => onChange('title', e.target.value)}
                                placeholder="The Great Gatsby"
                            />
                        </div>
                        <div className="grid gap-2">
                            <label htmlFor="author" className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                                Author
                            </label>
                            <Input
                                id="author"
                                required
                                value={form.author}
                                onChange={(e) => onChange('author', e.target.value)}
                                placeholder="F. Scott Fitzgerald"
                            />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="grid gap-2">
                                <label htmlFor="genre" className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                                    Genre
                                </label>
                                <Input
                                    id="genre"
                                    required
                                    value={form.genre}
                                    onChange={(e) => onChange('genre', e.target.value)}
                                    placeholder="Classic"
                                />
                            </div>
                            <div className="grid gap-2">
                                <label htmlFor="isbn" className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                                    ISBN
                                </label>
                                <Input
                                    id="isbn"
                                    required
                                    value={form.isbn}
                                    onChange={(e) => onChange('isbn', e.target.value)}
                                    placeholder="978-..."
                                />
                            </div>
                        </div>
                        <div className="grid gap-2">
                            <label htmlFor="copies" className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                                Total Copies
                            </label>
                            <Input
                                id="copies"
                                type="number"
                                min={0}
                                required
                                value={form.total_copies}
                                onChange={(e) => onChange('total_copies', Number(e.target.value))}
                                placeholder="1"
                            />
                        </div>
                    </div>
                    <DialogFooter>
                        <Button type="button" variant="secondary" onClick={() => onOpenChange(false)}>
                            Cancel
                        </Button>
                        <Button type="submit" disabled={isSubmitting}>
                            {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                            {editingId ? 'Save Changes' : 'Add Book'}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    )
}
