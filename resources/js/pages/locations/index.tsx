import { Head, Link, router } from '@inertiajs/react';
import { MapPin, Plus, Search, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { FormEvent } from 'react';
import LocationsMap from '@/components/locations-map';
import type { MapPoint } from '@/components/locations-map';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

type SavedLocation = {
    id: number;
    place_name: string;
    latitude: number | string;
    longitude: number | string;
};
type SearchResult = {
    id: number;
    name: string;
    admin1?: string;
    latitude: number;
    longitude: number;
};
type Props = {
    locations: {
        data: SavedLocation[];
        prev_page_url: string | null;
        next_page_url: string | null;
    };
};

export default function Locations({ locations }: Props) {
    const [query, setQuery] = useState('');
    const [results, setResults] = useState<SearchResult[]>([]);
    const [message, setMessage] = useState('');
    const [searching, setSearching] = useState(false);

    const search = async (e: FormEvent) => {
        e.preventDefault();
        setResults([]);

        if (query.trim().length < 2) {
            setMessage('Type at least 2 letters.');

            return;
        }

        setMessage('');
        setSearching(true);

        try {
            const response = await fetch(
                `/locations/search?query=${encodeURIComponent(query.trim())}`,
                { headers: { Accept: 'application/json' } },
            );
            const data = await response.json();

            if (!response.ok) {
                setMessage(data.message ?? 'Search failed. Please try again.');
            } else if (data.locations.length === 0) {
                setMessage('No places found.');
            } else {
                setResults(data.locations);
            }
        } catch {
            setMessage('Search failed. Check your connection.');
        } finally {
            setSearching(false);
        }
    };

    const points = useMemo<MapPoint[]>(
        () => [
            ...locations.data.map((location) => ({
                id: location.id,
                name: location.place_name,
                latitude: Number(location.latitude),
                longitude: Number(location.longitude),
                saved: true,
            })),
            ...results.map((place) => ({
                id: place.id,
                name: place.name,
                latitude: place.latitude,
                longitude: place.longitude,
                saved: false,
            })),
        ],
        [locations.data, results],
    );

    const save = (place: SearchResult) => {
        router.post(
            '/locations',
            {
                place_name: place.name,
                latitude: place.latitude,
                longitude: place.longitude,
            },
            { preserveScroll: true, onSuccess: () => setResults([]) },
        );
    };

    return (
        <div className="mx-auto w-full max-w-3xl p-4 text-glass-fg md:p-8">
            <Head title="Locations" />

            {/* Header + search */}
            <div className="glass mb-5 p-6 sm:p-8">
                <div className="mb-5 flex items-center gap-4">
                    <span className="flex size-12 items-center justify-center rounded-2xl bg-sky-400 text-slate-900 shadow-lg shadow-sky-500/30">
                        <MapPin className="size-6" />
                    </span>
                    <div>
                        <h1 className="font-display text-3xl font-bold tracking-tight">
                            My Locations
                        </h1>
                        <p className="text-sm text-glass-fg/70">
                            Save places to monitor their weather and river
                            conditions.
                        </p>
                    </div>
                </div>

                <form onSubmit={search} className="flex gap-2">
                    <Input
                        className="glass-input"
                        aria-label="Search a city or municipality"
                        placeholder="Search a city or municipality"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                    />
                    <Button
                        type="submit"
                        disabled={searching}
                        className="bg-amber-400 text-slate-900 hover:bg-amber-300"
                    >
                        <Search />
                        {searching ? 'Searching...' : 'Search'}
                    </Button>
                </form>
                {message && (
                    <p className="mt-3 text-sm text-amber-800 dark:text-amber-200">
                        {message}
                    </p>
                )}
            </div>

            {/* Map */}
            <div className="glass mb-5 overflow-hidden p-2">
                <LocationsMap points={points} />
            </div>

            {/* Search results */}
            {results.length > 0 && (
                <div className="glass mb-5 flex flex-col gap-2 p-4 sm:p-5">
                    <h2 className="px-1 text-sm font-semibold tracking-wide text-glass-fg/70 uppercase">
                        Search results
                    </h2>
                    {results.map((place) => (
                        <div
                            key={place.id}
                            className="glass-soft flex items-center gap-3 px-4 py-3"
                        >
                            <span className="flex-1">
                                {place.name}
                                {place.admin1 ? `, ${place.admin1}` : ''}
                            </span>
                            <Button
                                size="sm"
                                className="bg-amber-400 text-slate-900 hover:bg-amber-300"
                                onClick={() => save(place)}
                            >
                                <Plus /> Save
                            </Button>
                        </div>
                    ))}
                </div>
            )}

            {/* Saved */}
            <div className="glass flex flex-col gap-2 p-4 sm:p-5">
                <h2 className="px-1 font-display text-xl font-semibold">
                    Saved
                </h2>
                {locations.data.length === 0 && (
                    <p className="glass-soft px-4 py-6 text-center text-glass-fg/70">
                        No saved locations yet.
                    </p>
                )}
                {locations.data.map((location) => (
                    <div
                        key={location.id}
                        className="glass-soft flex items-center gap-3 px-4 py-3"
                    >
                        <MapPin className="size-4 shrink-0 text-amber-600 dark:text-amber-300" />
                        <span className="min-w-0 flex-1">
                            {location.place_name}
                            <span className="ml-2 text-xs text-glass-fg/50">
                                ({location.latitude}, {location.longitude})
                            </span>
                        </span>
                        <Button
                            variant="destructive"
                            size="sm"
                            onClick={() =>
                                router.delete(`/locations/${location.id}`, {
                                    preserveScroll: true,
                                })
                            }
                        >
                            <Trash2 /> Delete
                        </Button>
                    </div>
                ))}
            </div>

            <div className="mt-5 flex gap-4 text-sm font-semibold">
                {locations.prev_page_url && (
                    <Link
                        href={locations.prev_page_url}
                        className="rounded-full bg-glass-fg/10 px-4 py-2 hover:bg-glass-fg/20"
                    >
                        Previous
                    </Link>
                )}
                {locations.next_page_url && (
                    <Link
                        href={locations.next_page_url}
                        className="rounded-full bg-glass-fg/10 px-4 py-2 hover:bg-glass-fg/20"
                    >
                        Next
                    </Link>
                )}
            </div>
        </div>
    );
}
