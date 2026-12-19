import { lazy, Suspense, useEffect, useState } from 'react';

export type MapPoint = {
    id: number | string;
    name: string;
    latitude: number;
    longitude: number;
    saved: boolean;
};

const MapView = lazy(() => import('@/components/locations-map-view'));

export default function LocationsMap({ points }: { points: MapPoint[] }) {
    const [mounted, setMounted] = useState(false);

    useEffect(() => setMounted(true), []);

    return (
        <div className="h-72 overflow-hidden rounded-xl border">
            {mounted && (
                <Suspense
                    fallback={<p className="p-4 text-sm">Loading map...</p>}
                >
                    <MapView points={points} />
                </Suspense>
            )}
        </div>
    );
}
