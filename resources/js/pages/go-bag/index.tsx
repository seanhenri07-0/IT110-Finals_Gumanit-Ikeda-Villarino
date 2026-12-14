import { Head, Link, router, useForm } from '@inertiajs/react';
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

export default function GoBag({ items }: Props) {
    const form = useForm({ item_name: '', category: '', quantity: 1 });

    const addItem = (e: FormEvent) => {
        e.preventDefault();
        form.post('/go-bag', {
            preserveScroll: true,
            onSuccess: () => form.reset(),
        });
    };

    return (
        <div className="max-w-2xl p-6">
            <Head title="Go-Bag" />
            <h1 className="mb-4 text-2xl font-bold">My Go-Bag</h1>

            <form onSubmit={addItem} className="mb-6 flex flex-wrap gap-2">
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
                    Add
                </Button>
            </form>
            {Object.values(form.errors).map((error) => (
                <p key={error} className="text-sm text-red-500">
                    {error}
                </p>
            ))}

            {items.data.length === 0 && <p>No items yet.</p>}
            {items.data.map((item) => (
                <div key={item.id} className="flex items-center gap-3 py-2">
                    <input
                        type="checkbox"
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
                        variant="destructive"
                        size="sm"
                        onClick={() =>
                            router.delete(`/go-bag/${item.id}`, {
                                preserveScroll: true,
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
