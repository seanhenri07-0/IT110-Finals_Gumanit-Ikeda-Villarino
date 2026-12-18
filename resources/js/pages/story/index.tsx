import { Head, Link, router, usePage } from '@inertiajs/react';
import { useMemo } from 'react';
import type { ReactNode } from 'react';
import LocationsMap from '@/components/locations-map';


interface StoryProps {
    location: {
        name: string;
        latitude: number;
        longitude: number;
        is_default: boolean;
        selected_id: number | null;
    };
    savedLocations: {
        id: number;
        place_name: string;
    }[];
    weather: {
        current?: {
            temperature_2m: number;
            precipitation: number;
            wind_speed_10m: number;
        };
        daily?: {
            time: string[];
            temperature_2m_max: number[];
            temperature_2m_min: number[];
            precipitation_sum: number[];
        };
    } | null;
    flood: {
        daily?: { time: string[]; river_discharge: (number | null)[] };
    } | null;
}

const day = (date: string) =>
    new Date(`${date}T00:00:00`).toLocaleDateString('en-PH', {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
    });

function Section({
    id,
    step,
    title,
    lead,
    badge,
    children,
}: {
    id: string;
    step: number;
    title: string;
    lead: string;
    badge: string;
    children: ReactNode;
}) {
    return (
        <section
            id={id}
            className="scroll-mt-4 rounded-3xl border border-border bg-card p-6 sm:p-8"
        >
            <div className="mb-5 flex items-center gap-4">
                <span
                    className={`flex size-11 shrink-0 items-center justify-center rounded-2xl font-display text-lg font-bold ${badge}`}
                    aria-hidden="true"
                >
                    {step}
                </span>
                <div>
                    <h2 className="font-display text-2xl font-bold tracking-tight">
                        {title}
                    </h2>
                    <p className="text-sm text-muted-foreground">{lead}</p>
                </div>
            </div>
            {children}
        </section>
    );
}

const Transition = ({ text }: { text: string }) => (
    <div className="flex flex-col items-center gap-2 py-1" aria-hidden="false">
        <span className="h-6 w-px bg-border" aria-hidden="true" />
        <p className="rounded-full bg-secondary px-4 py-2 text-center text-sm font-medium text-muted-foreground italic">
            {text}
        </p>
        <span className="h-6 w-px bg-border" aria-hidden="true" />
    </div>
);

function Steps({ items }: { items: string[] }) {
    return (
        <ul className="flex flex-col gap-2">
            {items.map((text, i) => (
                <li
                    key={text}
                    className="flex items-start gap-3 rounded-2xl bg-muted px-4 py-3"
                >
                    <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-navy text-xs font-semibold text-navy-foreground">
                        {i + 1}
                    </span>
                    <span className="text-sm leading-relaxed">{text}</span>
                </li>
            ))}
        </ul>
    );
}

function Stat({ label, value }: { label: string; value: string }) {
    return (
        <div className="flex-1 rounded-2xl bg-navy px-4 py-3 text-navy-foreground">
            <p className="text-xs text-white/70">{label}</p>
            <p className="mt-1 font-display text-2xl font-bold">{value}</p>
        </div>
    );
}

export default function Story({
    location,
    weather,
    flood,
    savedLocations,
}: StoryProps) {
    const page = usePage();
        const mapPoints = useMemo(
        () => [
            {
                id: 'current',
                name: location.name,
                latitude: location.latitude,
                longitude: location.longitude,
                saved: true,
            },
        ],
        [location.name, location.latitude, location.longitude],
    );
    const now = weather?.current;
    const forecast = weather?.daily;

    const discharge = flood?.daily?.river_discharge ?? [];
    const maxFlow = Math.max(
        1,
        ...discharge.filter((v): v is number => v !== null),
    );

    return (
       <div className="min-h-screen scroll-smooth bg-transparent">
            <div className="mx-auto flex w-full max-w-3xl flex-col gap-4 p-4 md:p-8">
                <Head title="Before, During and After a Typhoon" />

                {/* Hero */}
                <header className="flex flex-col gap-5 rounded-3xl bg-navy p-8 text-navy-foreground">
                    <nav
                        aria-label="Account navigation"
                        className="flex justify-end gap-3"
                    >
                        {page.props.auth.user ? (
                            <Link
                                href="/go-bag"
                                className="rounded-full bg-navy-muted px-4 py-2 text-sm font-semibold hover:bg-sidebar-primary"
                            >
                                My Go-Bag
                            </Link>
                        ) : (
                            <>
                                <Link
                                    href="/login"
                                    className="rounded-full px-4 py-2 text-sm font-semibold transition-colors hover:bg-navy-muted"
                                >
                                    Log in
                                </Link>
                                <Link
                                    href="/register"
                                    className="rounded-full bg-white px-4 py-2 text-sm font-semibold text-navy transition-colors hover:bg-white/80"
                                >
                                    Register
                                </Link>
                            </>
                        )}
                    </nav>

                    <div>
                        <p className="text-sm font-medium text-white/70">
                            {location.name}
                        </p>

                        {page.props.auth.user && (
                            <div className="mt-3">
                                <label
                                    htmlFor="location-selector"
                                    className="mb-1 block text-sm font-medium text-white/80"
                                >
                                    Monitor another location
                                </label>

                                <select
                                    id="location-selector"
                                    value={location.selected_id ?? 'default'}
                                    onChange={(event) => {
                                        const selectedId = event.target.value;

                                        if (selectedId === 'default') {
                                            router.post('/locations/default');
                                        } else if (selectedId) {
                                            router.post(
                                                `/locations/${selectedId}/select`,
                                            );
                                        }
                                    }}
                                    className="w-full max-w-sm rounded-lg border border-white/30 bg-white px-3 py-2 text-sm text-gray-900"
                                    size={1}
                                >
                                    <option value="default">
                                        Default Location
                                    </option>
                                    <option value="" disabled>
                                        Select a saved location
                                    </option>

                                    {savedLocations.map((savedLocation) => (
                                        <option
                                            key={savedLocation.id}
                                            value={savedLocation.id}
                                        >
                                            {savedLocation.place_name}
                                        </option>
                                    ))}
                                </select>

                                {savedLocations.length === 0 && (
                                    <p className="mt-1 text-xs text-white/70">
                                        Save a location first to monitor its
                                        weather and river conditions.
                                    </p>
                                )}
                            </div>
                        )}

                        <h1 className="mt-4 font-display text-4xl font-bold tracking-tight">
                            Sino Ang Bagyo
                        </h1>

                        <p className="mt-3 max-w-xl text-base text-white/85">
                            When a typhoon is coming, is your family ready?
                            Prepare, stay safe and recover.
                        </p>
                    </div>

                    <nav
                        aria-label="Typhoon stages"
                        className="flex flex-wrap gap-2"
                    >
                        {[
                            ['#before', 'Before'],
                            ['#during', 'During'],
                            ['#after', 'After'],
                        ].map(([href, label]) => (
                            <a
                                key={href}
                                href={href}
                                className="inline-flex min-h-11 items-center rounded-full bg-navy-muted px-5 text-sm font-semibold transition-colors hover:bg-sidebar-primary hover:text-sidebar-primary-foreground"
                            >
                                {label}
                            </a>
                        ))}
                    </nav>
                </header>

                                {/* Map */}
                <LocationsMap points={mapPoints} />

                {/* Before */}
                <Section
                    id="before"
                    step={1}
                    title="Before: Get ready"
                    lead={`The coming days in ${location.name}.`}
                    badge="bg-primary text-primary-foreground"
                >
                    {forecast ? (
                        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
                            {forecast.time.map((date, i) => (
                                <div
                                    key={date}
                                    className="flex flex-col gap-1 rounded-2xl bg-muted p-4"
                                >
                                    <p className="text-sm font-semibold">
                                        {day(date)}
                                    </p>
                                    <p className="font-display text-xl font-bold">
                                        {forecast.temperature_2m_max[i]}°
                                        <span className="ml-1 text-sm font-medium text-muted-foreground">
                                            {forecast.temperature_2m_min[i]}°
                                        </span>
                                    </p>
                                    <p className="text-xs font-semibold text-accent-foreground">
                                        Rain: {forecast.precipitation_sum[i]} mm
                                    </p>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <p className="rounded-2xl bg-warning px-4 py-3 text-sm font-medium text-warning-foreground">
                            The forecast is unavailable right now. Check PAGASA
                            for updates.
                        </p>
                    )}
                    <Link
                        href="/go-bag"
                        className="mt-5 inline-flex min-h-12 items-center rounded-xl bg-primary px-6 font-semibold text-primary-foreground hover:opacity-90"
                    >
                        Pack your Go-Bag
                    </Link>
                </Section>

                <Transition text="Your bag is packed. What if the rain starts?" />

                {/* During */}
                <Section
                    id="during"
                    step={2}
                    title="During: Stay safe"
                    lead="Current conditions and what to do."
                    badge="bg-warning-solid text-white"
                >
                    {now ? (
                        <div className="mb-5 flex flex-wrap gap-3">
                            <Stat
                                label="Temperature"
                                value={`${now.temperature_2m}°C`}
                            />
                            <Stat
                                label="Rain"
                                value={`${now.precipitation} mm`}
                            />
                            <Stat
                                label="Wind"
                                value={`${now.wind_speed_10m} km/h`}
                            />
                        </div>
                    ) : (
                        <p className="mb-5 rounded-2xl bg-warning px-4 py-3 text-sm font-medium text-warning-foreground">
                            Current weather is unavailable.
                        </p>
                    )}
                    <Steps
                        items={[
                            'Stay indoors and away from windows.',
                            'Do not walk or drive through floodwater.',
                            'Move to higher ground if local officials tell you to.',
                            'For emergencies, call 911.',
                        ]}
                    />
                    <a
                        href="https://www.pagasa.dost.gov.ph"
                        target="_blank"
                        rel="noreferrer"
                        className="mt-5 inline-flex min-h-12 items-center rounded-xl border border-input px-6 font-semibold hover:bg-accent"
                    >
                        Official warnings from PAGASA
                    </a>
                </Section>

                <Transition text="The storm has passed, but stay careful." />

                {/* After */}
                <Section
                    id="after"
                    step={3}
                    title="After: Recover"
                    lead="Watch the river and check your home."
                    badge="bg-emerald-700 text-white"
                >
                    {flood?.daily ? (
                        <div className="mb-5">
                            <p className="mb-3 text-sm font-semibold">
                                Estimated nearby river flow (m³/s)
                            </p>
                            <ul className="flex flex-col gap-3">
                                {flood.daily.time.map((date, i) => {
                                    const value = discharge[i];
                                    const pct =
                                        value === null || value === undefined
                                            ? 0
                                            : Math.round(
                                                  (value / maxFlow) * 100,
                                              );
                                    return (
                                        <li
                                            key={date}
                                            className="flex items-center gap-3 text-sm"
                                        >
                                            <span className="w-24 shrink-0 font-medium">
                                                {day(date)}
                                            </span>
                                            <span className="h-2.5 flex-1 overflow-hidden rounded-full bg-secondary">
                                                <span
                                                    className="block h-2.5 rounded-full bg-primary"
                                                    style={{
                                                        width: `${pct}%`,
                                                    }}
                                                />
                                            </span>
                                            <span className="w-14 shrink-0 text-right font-semibold">
                                                {value ?? 'n/a'}
                                            </span>
                                        </li>
                                    );
                                })}
                            </ul>
                            <p className="mt-3 text-xs text-muted-foreground">
                                This is an estimate, not an official flood
                                warning.
                            </p>
                        </div>
                    ) : (
                        <p className="mb-5 rounded-2xl bg-warning px-4 py-3 text-sm font-medium text-warning-foreground">
                            River data is unavailable right now.
                        </p>
                    )}
                    <Steps
                        items={[
                            'Wait for officials to say it is safe to return.',
                            'Stay away from fallen power lines.',
                            'Boil or treat water before drinking it.',
                        ]}
                    />
                </Section>

                <footer className="py-4 text-center text-sm text-muted-foreground">
                    <a
                        href="https://open-meteo.com/"
                        target="_blank"
                        rel="noreferrer"
                        className="underline"
                    >
                        Weather data by Open-Meteo.com
                    </a>
                </footer>
            </div>
        </div>
    );
}
