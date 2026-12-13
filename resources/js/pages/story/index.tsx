import { Head } from '@inertiajs/react';

interface StoryProps {
    location: {
        name: string;
        latitude: number;
        longitude: number;
        is_default: boolean;
    };
    weather: any;
    flood: any;
}

export default function Story({ location, weather, flood }: StoryProps) {
    return (
        <>
            <Head title="Flood Preparedness | Before, During & After" />

            <main className="min-h-screen bg-slate-100 p-8 text-slate-900">
                <h1 className="mb-4 text-3xl font-bold">
                    Flood Preparedness
                </h1>

                <p className="mb-6 text-lg">
                    Welcome to your weather and flood preparedness guide.
                </p>

                <section className="rounded-xl bg-white p-6 shadow">
                    <h2 className="mb-2 text-xl font-semibold">
                        Selected Location
                    </h2>

                    <p>{location.name}</p>
                    <p>Latitude: {location.latitude}</p>
                    <p>Longitude: {location.longitude}</p>
                </section>

                <section className="mt-6 rounded-xl bg-white p-6 shadow">
                    <h2 className="mb-2 text-xl font-semibold">
                        Weather Information
                    </h2>

                    {weather ? (
                        <p>
                            Temperature: {weather.current?.temperature_2m}°C
                        </p>
                    ) : (
                        <p>Weather information is currently unavailable.</p>
                    )}
                </section>

                <section className="mt-6 rounded-xl bg-white p-6 shadow">
                    <h2 className="mb-2 text-xl font-semibold">
                        Flood Information
                    </h2>

                    {flood ? (
                        <p>
                            River discharge:{' '}
                            {flood.daily?.river_discharge?.[0]} m³/s
                        </p>
                    ) : (
                        <p>Flood information is currently unavailable.</p>
                    )}
                </section>
            </main>
        </>
    );
}