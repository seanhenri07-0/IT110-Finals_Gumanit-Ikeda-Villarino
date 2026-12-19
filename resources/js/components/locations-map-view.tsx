import 'leaflet/dist/leaflet.css';
import { latLngBounds } from 'leaflet';
import { useEffect } from 'react';
import {
    CircleMarker,
    MapContainer,
    Popup,
    TileLayer,
    useMap,
} from 'react-leaflet';
import type { MapPoint } from '@/components/locations-map';

function FitToPoints({ points }: { points: MapPoint[] }) {
    const map = useMap();

    useEffect(() => {
        if (points.length === 0) {
            map.setView([12.8797, 121.774], 5);

            return;
        }

        if (points.length === 1) {
            map.setView([points[0].latitude, points[0].longitude], 10);

            return;
        }

        map.fitBounds(
            latLngBounds(points.map((p) => [p.latitude, p.longitude])),
            { padding: [30, 30] },
        );
    }, [map, points]);

    return null;
}

export default function LocationsMapView({ points }: { points: MapPoint[] }) {
    return (
        <MapContainer
            center={[12.8797, 121.774]}
            zoom={5}
            scrollWheelZoom={false}
            className="h-full w-full"
        >
            <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            <FitToPoints points={points} />
            {points.map((point) => (
                <CircleMarker
                    key={`${point.saved ? 'saved' : 'result'}-${point.id}`}
                    center={[point.latitude, point.longitude]}
                    radius={9}
                    pathOptions={{
                        color: point.saved ? '#f59e0b' : '#38bdf8',
                        fillOpacity: 0.8,
                    }}
                >
                    <Popup>{point.name}</Popup>
                </CircleMarker>
            ))}
        </MapContainer>
    );
}
