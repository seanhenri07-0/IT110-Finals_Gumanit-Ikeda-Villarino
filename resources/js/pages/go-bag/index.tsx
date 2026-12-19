import { Head, Link, router, useForm } from '@inertiajs/react';
import { Backpack, Pencil, Trash2 } from 'lucide-react';
import { useState } from 'react';
import type { FormEvent } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

type Item = {
    id: number;
    item_name: string;
    category: string;
    quantity: number;
    is_packed: boolean;
};
type Props = {
    items: {
        data: Item[];
        prev_page_url: string | null;
        next_page_url: string | null;
    };
};

const emptyItem = { item_name: '', category: '', quantity: 1 };

export default function GoBag({ items }: Props) {
    const [editingId, setEditingId] = useState<number | null>(null);
    const form = useForm(emptyItem);

    const [filter, setFilter] = useState('All');
    const shownItems = items.data.filter(
        (item) => filter === 'All' || item.is_packed === (filter === 'Packed'),
    );
    const packedCount = items.data.filter((item) => item.is_packed).length;
    const packedPct = items.data.length
        ? Math.round((packedCount / items.data.length) * 100)
        : 0;

    const startEdit = (item: Item) => {
        setEditingId(item.id);
        form.clearErrors();
        form.setData({
            item_name: item.item_name,
            category: item.category,
            quantity: item.quantity,
        });
    };

    const stopEdit = () => {
        setEditingId(null);
        form.clearErrors();
        form.setData(emptyItem);
    };

    const saveItem = (e: FormEvent) => {
        e.preventDefault();
        const options = { preserveScroll: true, onSuccess: stopEdit };

        if (editingId === null) {
            form.post('/go-bag', options);
        } else {
            form.patch(`/go-bag/${editingId}`, options);
        }
    };

    return (
        <div className="mx-auto w-full max-w-3xl p-4 text-glass-fg md:p-8">
            <Head title="Go-Bag" />

            {/* Header + progress */}
            <div className="glass mb-5 p-6 sm:p-8">
                <div className="flex items-center gap-4">
                    <span className="flex size-12 items-center justify-center rounded-2xl bg-amber-400 text-slate-900 shadow-lg shadow-amber-500/30">
                        <Backpack className="size-6" />
                    </span>
                    <div>
                        <h1 className="font-display text-3xl font-bold tracking-tight">
                            My Go-Bag
                        </h1>
                        <p className="text-sm text-glass-fg/70">
                            {packedCount} of {items.data.length} items packed
                        </p>
                    </div>
                </div>
                <div
                    className="mt-5 h-2.5 overflow-hidden rounded-full bg-glass-fg/10"
                    role="progressbar"
                    aria-valuenow={packedPct}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-label="Packed items"
                >
                    <div
                        className="h-full rounded-full bg-gradient-to-r from-amber-400 to-orange-400 transition-all"
                        style={{ width: `${packedPct}%` }}
                    />
                </div>
            </div>

            {/* Add / edit form */}
            <form
                onSubmit={saveItem}
                className="glass mb-5 flex flex-wrap gap-2 p-4 sm:p-5"
            >
                <Input
                    className="glass-input min-w-40 flex-1"
                    placeholder="Item name"
                    value={form.data.item_name}
                    onChange={(e) => form.setData('item_name', e.target.value)}
                />
                <Input
                    className="glass-input w-40"
                    placeholder="Category"
                    value={form.data.category}
                    onChange={(e) => form.setData('category', e.target.value)}
                />
                <Input
                    className="glass-input w-24"
                    type="number"
                    min={1}
                    aria-label="Quantity"
                    value={form.data.quantity}
                    onChange={(e) =>
                        form.setData('quantity', Number(e.target.value))
                    }
                />
                <Button
                    type="submit"
                    disabled={form.processing}
                    className="bg-amber-400 text-slate-900 hover:bg-amber-300"
                >
                    {editingId === null ? 'Add' : 'Save'}
                </Button>
                {editingId !== null && (
                    <Button
                        type="button"
                        variant="outline"
                        className="glass-btn"
                        onClick={stopEdit}
                    >
                        Cancel
                    </Button>
                )}
            </form>
            {Object.values(form.errors).map((error) => (
                <p
                    key={error}
                    className="mb-2 text-sm text-red-600 dark:text-red-300"
                >
                    {error}
                </p>
            ))}

            {/* Filter pills */}
            <div className="mb-3 flex gap-2">
                {['All', 'Packed', 'Not packed'].map((option) => (
                    <button
                        key={option}
                        type="button"
                        onClick={() => setFilter(option)}
                        className={`rounded-full px-4 py-1.5 text-sm font-semibold transition-colors ${
                            filter === option
                                ? 'bg-amber-400 text-slate-900'
                                : 'border border-glass-fg/20 bg-glass-fg/10 text-glass-fg hover:bg-glass-fg/20'
                        }`}
                    >
                        {option}
                    </button>
                ))}
            </div>

            {/* Items */}
            <div className="flex flex-col gap-2">
                {shownItems.length === 0 && (
                    <p className="glass-soft px-4 py-6 text-center text-glass-fg/70">
                        No items to show.
                    </p>
                )}
                {shownItems.map((item) => (
                    <div
                        key={item.id}
                        className="glass-soft flex flex-wrap items-center gap-3 px-4 py-3"
                    >
                        <input
                            type="checkbox"
                            className="size-5"
                            aria-label={`Packed: ${item.item_name}`}
                            checked={item.is_packed}
                            onChange={() =>
                                router.patch(
                                    `/go-bag/${item.id}`,
                                    { is_packed: !item.is_packed },
                                    { preserveScroll: true },
                                )
                            }
                        />
                        <span
                            className={`min-w-0 flex-1 ${item.is_packed ? 'text-glass-fg/50 line-through' : ''}`}
                        >
                            {item.item_name}
                            <span className="ml-1 text-glass-fg/60">
                                ({item.quantity})
                            </span>
                            <span className="ml-2 rounded-full bg-glass-fg/10 px-2 py-0.5 text-xs text-glass-fg/70">
                                {item.category}
                            </span>
                        </span>
                        <Button
                            variant="outline"
                            size="sm"
                            className="glass-btn"
                            onClick={() => startEdit(item)}
                        >
                            <Pencil /> Edit
                        </Button>
                        <Button
                            variant="destructive"
                            size="sm"
                            onClick={() =>
                                router.delete(`/go-bag/${item.id}`, {
                                    preserveScroll: true,
                                    onSuccess: () =>
                                        editingId === item.id && stopEdit(),
                                })
                            }
                        >
                            <Trash2 /> Delete
                        </Button>
                    </div>
                ))}
            </div>

            <div className="mt-5 flex gap-4 text-sm font-semibold">
                {items.prev_page_url && (
                    <Link
                        href={items.prev_page_url}
                        className="rounded-full bg-glass-fg/10 px-4 py-2 hover:bg-glass-fg/20"
                    >
                        Previous
                    </Link>
                )}
                {items.next_page_url && (
                    <Link
                        href={items.next_page_url}
                        className="rounded-full bg-glass-fg/10 px-4 py-2 hover:bg-glass-fg/20"
                    >
                        Next
                    </Link>
                )}
            </div>
        </div>
    );
}
