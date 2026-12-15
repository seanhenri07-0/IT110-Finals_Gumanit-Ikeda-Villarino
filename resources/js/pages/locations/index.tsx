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

    const packedCount = items.data.filter((item) => item.is_packed).length;
    const totalCount = items.data.length;
    const percent =
        totalCount === 0 ? 0 : Math.round((packedCount / totalCount) * 100);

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
        <div className="min-h-screen bg-background px-4 py-8 sm:px-6">
            <Head title="Go-Bag" />
            <div className="mx-auto flex max-w-3xl flex-col gap-6">
                {/* Header with packing progress */}
                <section className="flex flex-col gap-5 rounded-3xl bg-navy p-6 text-navy-foreground sm:p-8">
                    <div className="flex flex-wrap items-end justify-between gap-3">
                        <div>
                            <p className="text-sm font-medium text-white/70">
                                Before the typhoon
                            </p>
                            <h1 className="font-display text-3xl font-bold tracking-tight">
                                My Go-Bag
                            </h1>
                        </div>
                        <p className="font-display text-xl font-bold">
                            {packedCount} of {totalCount} packed
                        </p>
                    </div>
                    <div
                        role="progressbar"
                        aria-label="Packing progress"
                        aria-valuemin={0}
                        aria-valuemax={100}
                        aria-valuenow={percent}
                        className="h-3 overflow-hidden rounded-full bg-navy-muted"
                    >
                        <div
                            className="h-3 rounded-full bg-sidebar-primary transition-all"
                            style={{ width: `${percent}%` }}
                        />
                    </div>
                </section>

                {/* Add / edit form */}
                <form
                    onSubmit={saveItem}
                    className="flex flex-col gap-4 rounded-3xl border border-border bg-card p-6"
                >
                    <h2 className="font-display text-lg font-bold">
                        {editingId === null ? 'Add an item' : 'Edit item'}
                    </h2>
                    <div className="flex flex-wrap gap-3">
                        <div className="flex min-w-48 flex-1 flex-col gap-1.5">
                            <label
                                htmlFor="item_name"
                                className="text-sm font-medium text-muted-foreground"
                            >
                                Item name
                            </label>
                            <Input
                                id="item_name"
                                placeholder="e.g. Flashlight"
                                value={form.data.item_name}
                                onChange={(e) =>
                                    form.setData('item_name', e.target.value)
                                }
                            />
                        </div>
                        <div className="flex w-full flex-col gap-1.5 sm:w-44">
                            <label
                                htmlFor="category"
                                className="text-sm font-medium text-muted-foreground"
                            >
                                Category
                            </label>
                            <Input
                                id="category"
                                placeholder="e.g. Safety"
                                value={form.data.category}
                                onChange={(e) =>
                                    form.setData('category', e.target.value)
                                }
                            />
                        </div>
                        <div className="flex w-24 flex-col gap-1.5">
                            <label
                                htmlFor="quantity"
                                className="text-sm font-medium text-muted-foreground"
                            >
                                Qty
                            </label>
                            <Input
                                id="quantity"
                                type="number"
                                min={1}
                                value={form.data.quantity}
                                onChange={(e) =>
                                    form.setData(
                                        'quantity',
                                        Number(e.target.value),
                                    )
                                }
                            />
                        </div>
                    </div>

                    {Object.values(form.errors).length > 0 && (
                        <div
                            role="alert"
                            className="rounded-2xl bg-warning px-4 py-3 text-sm font-medium text-warning-foreground"
                        >
                            {Object.values(form.errors).map((error) => (
                                <p key={error}>{error}</p>
                            ))}
                        </div>
                    )}

                    <div className="flex gap-2">
                        <Button
                            type="submit"
                            disabled={form.processing}
                            className="h-11 rounded-xl px-6"
                        >
                            {editingId === null ? 'Add item' : 'Save changes'}
                        </Button>
                        {editingId !== null && (
                            <Button
                                type="button"
                                variant="outline"
                                onClick={stopEdit}
                                className="h-11 rounded-xl px-6"
                            >
                                Cancel
                            </Button>
                        )}
                    </div>
                </form>

                {/* Filter + list */}
                <section className="flex flex-col gap-4 rounded-3xl border border-border bg-card p-6">
                    <div
                        role="group"
                        aria-label="Filter items"
                        className="flex flex-wrap gap-2"
                    >
                        {['All', 'Packed', 'Not packed'].map((option) => (
                            <Button
                                key={option}
                                size="sm"
                                aria-pressed={filter === option}
                                variant={
                                    filter === option ? 'default' : 'outline'
                                }
                                onClick={() => setFilter(option)}
                                className="h-10 rounded-full px-5"
                            >
                                {option}
                            </Button>
                        ))}
                    </div>

                    {shownItems.length === 0 && (
                        <div className="rounded-2xl bg-muted px-4 py-10 text-center text-muted-foreground">
                            <p className="font-semibold text-foreground">
                                No items to show
                            </p>
                            <p className="mt-1 text-sm">
                                Add something your family will need in an
                                emergency.
                            </p>
                        </div>
                    )}

                    <ul className="flex flex-col gap-2">
                        {shownItems.map((item) => (
                            <li
                                key={item.id}
                                className={`flex flex-wrap items-center gap-3 rounded-2xl border px-4 py-3 ${
                                    item.is_packed
                                        ? 'border-transparent bg-accent'
                                        : 'border-border bg-card'
                                } ${editingId === item.id ? 'ring-2 ring-ring' : ''}`}
                            >
                                <input
                                    type="checkbox"
                                    className="size-5 shrink-0 accent-primary"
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
                                <div className="min-w-40 flex-1">
                                    <p
                                        className={`font-semibold ${
                                            item.is_packed
                                                ? 'text-muted-foreground line-through'
                                                : ''
                                        }`}
                                    >
                                        {item.item_name}
                                    </p>
                                    <div className="mt-1 flex flex-wrap items-center gap-2 text-sm">
                                        <span className="rounded-full bg-secondary px-2.5 py-0.5 text-xs font-semibold text-secondary-foreground">
                                            {item.category}
                                        </span>
                                        <span className="text-muted-foreground">
                                            Qty {item.quantity}
                                        </span>
                                    </div>
                                </div>
                                <div className="flex gap-2">
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        className="h-10 rounded-xl px-4"
                                        onClick={() => startEdit(item)}
                                    >
                                        Edit
                                    </Button>
                                    <Button
                                        variant="destructive"
                                        size="sm"
                                        className="h-10 rounded-xl px-4"
                                        onClick={() =>
                                            router.delete(
                                                `/go-bag/${item.id}`,
                                                {
                                                    preserveScroll: true,
                                                    onSuccess: () =>
                                                        editingId === item.id &&
                                                        stopEdit(),
                                                },
                                            )
                                        }
                                    >
                                        Delete
                                    </Button>
                                </div>
                            </li>
                        ))}
                    </ul>

                    {(items.prev_page_url || items.next_page_url) && (
                        <nav
                            aria-label="Pagination"
                            className="flex justify-between gap-4 pt-2"
                        >
                            {items.prev_page_url ? (
                                <Link
                                    href={items.prev_page_url}
                                    className="rounded-xl border border-input px-5 py-2.5 text-sm font-semibold hover:bg-accent"
                                >
                                    Previous
                                </Link>
                            ) : (
                                <span />
                            )}
                            {items.next_page_url && (
                                <Link
                                    href={items.next_page_url}
                                    className="rounded-xl border border-input px-5 py-2.5 text-sm font-semibold hover:bg-accent"
                                >
                                    Next
                                </Link>
                            )}
                        </nav>
                    )}
                </section>
            </div>
        </div>
    );
}
