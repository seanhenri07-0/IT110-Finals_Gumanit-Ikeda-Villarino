import { Head, Link, router, useForm } from '@inertiajs/react';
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
        <div className="max-w-2xl p-6">
            <Head title="Go-Bag" />
            <h1 className="mb-4 text-2xl font-bold">My Go-Bag</h1>

            <form onSubmit={saveItem} className="mb-6 flex flex-wrap gap-2">
                <Input
                    className="flex-1"
                    placeholder="Item name"
                    value={form.data.item_name}
                    onChange={(e) => form.setData('item_name', e.target.value)}
                />
                <Input
                    className="w-40"
                    placeholder="Category"
                    value={form.data.category}
                    onChange={(e) => form.setData('category', e.target.value)}
                />
                <Input
                    className="w-24"
                    type="number"
                    min={1}
                    aria-label="Quantity"
                    value={form.data.quantity}
                    onChange={(e) =>
                        form.setData('quantity', Number(e.target.value))
                    }
                />
                <Button type="submit" disabled={form.processing}>
                    {editingId === null ? 'Add' : 'Save'}
                </Button>
                {editingId !== null && (
                    <Button type="button" variant="outline" onClick={stopEdit}>
                        Cancel
                    </Button>
                )}
            </form>
            {Object.values(form.errors).map((error) => (
                <p key={error} className="text-sm text-red-500">
                    {error}
                </p>
            ))}

            <div className="mb-2 flex gap-2">
                {['All', 'Packed', 'Not packed'].map((option) => (
                    <Button
                        key={option}
                        size="sm"
                        variant={filter === option ? 'default' : 'outline'}
                        onClick={() => setFilter(option)}
                    >
                        {option}
                    </Button>
                ))}
            </div>

            {shownItems.length === 0 && <p>No items to show.</p>}
            {shownItems.map((item) => (
                <div key={item.id} className="flex items-center gap-3 py-2">
                    <input
                        type="checkbox"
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
                    <span className="flex-1">
                        {item.item_name} ({item.quantity}) - {item.category}
                    </span>
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => startEdit(item)}
                    >
                        Edit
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
                        Delete
                    </Button>
                </div>
            ))}

            <div className="mt-4 flex gap-4">
                {items.prev_page_url && (
                    <Link href={items.prev_page_url}>Previous</Link>
                )}
                {items.next_page_url && (
                    <Link href={items.next_page_url}>Next</Link>
                )}
            </div>
        </div>
    );
}
