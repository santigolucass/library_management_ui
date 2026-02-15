import { BookPlus, Loader2 } from 'lucide-react'

import type { BookCreateInput } from '../../types/api'

interface BookFormProps {
    form: BookCreateInput
    onChange: (key: keyof BookCreateInput, value: string | number) => void
    onSubmit: (e: React.FormEvent) => void
    onCancel: () => void
    editingId: number | null
    isSubmitting: boolean
}

export function BookForm({
    form,
    onChange,
    onSubmit,
    onCancel,
    editingId,
    isSubmitting,
}: BookFormProps) {
    return (
        <form onSubmit={onSubmit} className="panel p-5 md:p-6">
            <div className="flex items-center justify-between gap-3">
                <h2 className="text-lg font-semibold text-slate-900">{editingId ? 'Edit book details' : 'Create a new book'}</h2>
                {editingId ? <span className="pill">Editing #{editingId}</span> : null}
            </div>

            <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
                <label className="text-sm font-medium text-slate-700">
                    Title
                    <input
                        required
                        value={form.title}
                        onChange={(event) => onChange('title', event.target.value)}
                        placeholder="Book title"
                        className="input-field"
                    />
                </label>
                <label className="text-sm font-medium text-slate-700">
                    Author
                    <input
                        required
                        value={form.author}
                        onChange={(event) => onChange('author', event.target.value)}
                        placeholder="Author name"
                        className="input-field"
                    />
                </label>
                <label className="text-sm font-medium text-slate-700">
                    Genre
                    <input
                        required
                        value={form.genre}
                        onChange={(event) => onChange('genre', event.target.value)}
                        placeholder="Genre"
                        className="input-field"
                    />
                </label>
                <label className="text-sm font-medium text-slate-700">
                    ISBN
                    <input
                        required
                        value={form.isbn}
                        onChange={(event) => onChange('isbn', event.target.value)}
                        placeholder="ISBN"
                        className="input-field"
                    />
                </label>
                <label className="text-sm font-medium text-slate-700 md:col-span-2">
                    Total copies
                    <input
                        required
                        min={0}
                        type="number"
                        value={form.total_copies}
                        onChange={(event) => onChange('total_copies', Number(event.target.value))}
                        placeholder="Total copies"
                        className="input-field md:max-w-52"
                    />
                </label>
            </div>

            <div className="mt-5 flex flex-wrap gap-2">
                <button className="btn-primary" type="submit" disabled={isSubmitting}>
                    {isSubmitting ? <Loader2 className="animate-spin" size={16} /> : <BookPlus size={16} />}
                    {editingId ? 'Save changes' : 'Create book'}
                </button>
                {editingId ? (
                    <button
                        type="button"
                        className="btn-secondary"
                        onClick={onCancel}
                    >
                        Cancel
                    </button>
                ) : null}
            </div>
        </form>
    )
}
