import { Head, Link, router } from '@inertiajs/react';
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
        <div className="max-w-2xl p-6">
            <Head title="Locations" />
            <h1 className="mb-4 text-2xl font-bold">My Locations</h1>

            <form onSubmit={search} className="mb-4 flex gap-2">
                <Input
                    aria-label="Search a city or municipality"
                    placeholder="Search a city or municipality"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                />
                <Button type="submit" disabled={searching}>
                    {searching ? 'Searching...' : 'Search'}
                </Button>
            </form>
            {message && <p className="mb-4 text-sm">{message}</p>}

                        <LocationsMap points={points} />

            {results.map((place) => (
                <div key={place.id} className="flex items-center gap-3 py-2">
                    <span className="flex-1">
                        {place.name}
                        {place.admin1 ? `, ${place.admin1}` : ''}
                    </span>
                    <Button size="sm" onClick={() => save(place)}>
                        Save
                    </Button>
                </div>
            ))}

            <h2 className="mt-6 mb-2 text-xl font-semibold">Saved</h2>
            {locations.data.length === 0 && <p>No saved locations yet.</p>}
            {locations.data.map((location) => (
                <div key={location.id} className="flex items-center gap-3 py-2">
                    <span className="flex-1">
                        {location.place_name} ({location.latitude},{' '}
                        {location.longitude})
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
                        Delete
                    </Button>
                </div>
            ))}

            <div className="mt-4 flex gap-4">
                {locations.prev_page_url && (
                    <Link href={locations.prev_page_url}>Previous</Link>
                )}
                {locations.next_page_url && (
                    <Link href={locations.next_page_url}>Next</Link>
                )}
            </div>
        </div>
    );
}
