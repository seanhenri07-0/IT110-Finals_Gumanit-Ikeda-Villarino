import { Head, Link, router, usePage } from '@inertiajs/react';
import {
    ArrowRight,
    Backpack,
    ExternalLink,
    Droplets,
    MapPin,
    Thermometer,
    Wind,
} from 'lucide-react';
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
        <section id={id} className="glass scroll-mt-24 p-6 sm:p-8">
            <div className="mb-6 flex items-center gap-4">
                <span
                    className={`flex size-12 shrink-0 items-center justify-center rounded-2xl font-display text-xl font-bold shadow-lg ${badge}`}
                    aria-hidden="true"
                >
                    {step}
                </span>
                <div>
                    <h2 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">
                        {title}
                    </h2>
                    <p className="text-sm text-glass-fg/70">{lead}</p>
                </div>
            </div>
            {children}
        </section>
    );
}

const Transition = ({ text }: { text: string }) => (
    <div className="flex flex-col items-center gap-2 py-1" aria-hidden="false">
        <span className="h-6 w-px bg-glass-fg/25" aria-hidden="true" />
        <p className="rounded-full border border-glass-fg/15 bg-glass-fg/10 px-5 py-2 text-center text-sm font-medium text-glass-fg/80 italic backdrop-blur-md">
            {text}
        </p>
        <span className="h-6 w-px bg-glass-fg/25" aria-hidden="true" />
    </div>
);

function Steps({ items, dot }: { items: string[]; dot: string }) {
    return (
        <ul className="flex flex-col gap-2.5">
            {items.map((text, i) => (
                <li
                    key={text}
                    className="glass-soft flex items-start gap-3 px-4 py-3.5"
                >
                    <span
                        className={`mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full text-xs font-bold ${dot}`}
                    >
                        {i + 1}
                    </span>
                    <span className="text-sm leading-relaxed text-glass-fg/90">
                        {text}
                    </span>
                </li>
            ))}
        </ul>
    );
}

function Stat({
    label,
    value,
    icon,
}: {
    label: string;
    value: string;
    icon: ReactNode;
}) {
    return (
        <div className="glass-soft flex flex-1 basis-40 items-center gap-4 px-5 py-4">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-amber-400/20 text-amber-600 dark:text-amber-300">
                {icon}
            </span>
            <div>
                <p className="text-xs tracking-wide text-glass-fg/60 uppercase">
                    {label}
                </p>
                <p className="font-display text-2xl font-bold">{value}</p>
            </div>
        </div>
    );
}

function Notice({ children }: { children: ReactNode }) {
    return (
        <p className="rounded-2xl border border-amber-300/30 bg-amber-300/10 px-4 py-3 text-sm font-medium text-amber-900 dark:text-amber-100">
            {children}
        </p>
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
        <div className="min-h-screen scroll-smooth bg-transparent text-glass-fg">
            <div className="mx-auto flex w-full max-w-5xl flex-col gap-5 p-4 md:p-8">
                <Head title="Before, During and After a Typhoon" />

                {/* Top bar */}
                <nav
                    aria-label="Account navigation"
                    className="flex items-center justify-between"
                >
                    <span className="font-display text-lg font-bold tracking-tight">
                        Sino Ang Bagyo
                    </span>
                    <div className="flex gap-2">
                        {page.props.auth.user ? (
                            <Link
                                href="/go-bag"
                                className="rounded-full border border-glass-fg/20 bg-glass-fg/10 px-4 py-2 text-sm font-semibold backdrop-blur-md transition-colors hover:bg-glass-fg/20"
                            >
                                My Go-Bag
                            </Link>
                        ) : (
                            <>
                                <Link
                                    href="/login"
                                    className="rounded-full px-4 py-2 text-sm font-semibold transition-colors hover:bg-glass-fg/10"
                                >
                                    Log in
                                </Link>
                                <Link
                                    href="/register"
                                    className="rounded-full bg-amber-400 px-4 py-2 text-sm font-semibold text-slate-900 transition-colors hover:bg-amber-300"
                                >
                                    Register
                                </Link>
                            </>
                        )}
                    </div>
                </nav>

                {/* Hero + map */}
                <div className="grid gap-5 lg:grid-cols-5">
                    <header className="glass flex flex-col justify-between gap-6 p-8 lg:col-span-3">
                        <div>
                            <p className="inline-flex items-center gap-1.5 rounded-full bg-glass-fg/10 px-3 py-1 text-sm font-medium text-glass-fg/90">
                                <MapPin className="size-4 text-amber-600 dark:text-amber-300" />
                                {location.name}
                            </p>

                            <h1 className="mt-5 font-display text-4xl font-bold tracking-tight sm:text-5xl">
                                Sino Ang Bagyo
                            </h1>

                            <p className="mt-3 max-w-md text-base text-glass-fg/80">
                                When a typhoon is coming, is your family ready?
                                Prepare, stay safe and recover.
                            </p>
                        </div>

                        {page.props.auth.user && (
                            <div>
                                <label
                                    htmlFor="location-selector"
                                    className="mb-1.5 block text-sm font-medium text-glass-fg/80"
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
                                    className="w-full max-w-sm rounded-xl border border-glass-fg/25 bg-glass-fg/10 px-3 py-2.5 text-sm text-glass-fg focus:ring-2 focus:ring-amber-300/60 focus:outline-none [&>option]:text-gray-900"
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
                                    <p className="mt-1.5 text-xs text-glass-fg/60">
                                        Save a location first to monitor its
                                        weather and river conditions.
                                    </p>
                                )}
                            </div>
                        )}
                    </header>

                    {/* Map */}
                    <div className="glass overflow-hidden p-2 lg:col-span-2">
                        <LocationsMap points={mapPoints} />
                    </div>
                </div>

                {/* Sticky stage navigation */}
                <nav
                    aria-label="Typhoon stages"
                    className="sticky top-3 z-20 mx-auto flex w-full max-w-md gap-1.5 rounded-full border border-glass-fg/15 bg-white/70 p-1.5 shadow-xl shadow-black/30 backdrop-blur-xl dark:bg-slate-950/60"
                >
                    {[
                        ['#before', 'Before'],
                        ['#during', 'During'],
                        ['#after', 'After'],
                    ].map(([href, label]) => (
                        <a
                            key={href}
                            href={href}
                            className="inline-flex min-h-10 flex-1 items-center justify-center rounded-full text-sm font-semibold text-glass-fg/80 transition-colors hover:bg-amber-400 hover:text-slate-900"
                        >
                            {label}
                        </a>
                    ))}
                </nav>

                {/* Before */}
                <Section
                    id="before"
                    step={1}
                    title="Before: Get ready"
                    lead={`The coming days in ${location.name}.`}
                    badge="bg-sky-400 text-slate-900 shadow-sky-500/30"
                >
                    {forecast ? (
                        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
                            {forecast.time.map((date, i) => (
                                <div
                                    key={date}
                                    className="glass-soft flex flex-col gap-1.5 p-4"
                                >
                                    <p className="text-sm font-semibold text-glass-fg/80">
                                        {day(date)}
                                    </p>
                                    <p className="font-display text-2xl font-bold">
                                        {forecast.temperature_2m_max[i]}°
                                        <span className="ml-1.5 text-sm font-medium text-glass-fg/50">
                                            {forecast.temperature_2m_min[i]}°
                                        </span>
                                    </p>
                                    <p className="flex items-center gap-1.5 text-xs font-semibold text-sky-700 dark:text-sky-200">
                                        <Droplets className="size-3.5" />
                                        {forecast.precipitation_sum[i]} mm
                                    </p>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <Notice>
                            The forecast is unavailable right now. Check PAGASA
                            for updates.
                        </Notice>
                    )}
                    <Link href="/go-bag" className="btn-sun mt-6">
                        <Backpack className="size-5" />
                        Pack your Go-Bag
                        <ArrowRight className="size-4" />
                    </Link>
                </Section>

                <Transition text="Your bag is packed. What if the rain starts?" />

                {/* During */}
                <Section
                    id="during"
                    step={2}
                    title="During: Stay safe"
                    lead="Current conditions and what to do."
                    badge="bg-amber-400 text-slate-900 shadow-amber-500/30"
                >
                    {now ? (
                        <div className="mb-6 flex flex-wrap gap-3">
                            <Stat
                                label="Temperature"
                                value={`${now.temperature_2m}°C`}
                                icon={<Thermometer className="size-5" />}
                            />
                            <Stat
                                label="Rain"
                                value={`${now.precipitation} mm`}
                                icon={<Droplets className="size-5" />}
                            />
                            <Stat
                                label="Wind"
                                value={`${now.wind_speed_10m} km/h`}
                                icon={<Wind className="size-5" />}
                            />
                        </div>
                    ) : (
                        <div className="mb-6">
                            <Notice>Current weather is unavailable.</Notice>
                        </div>
                    )}
                    <Steps
                        dot="bg-amber-400 text-slate-900"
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
                        className="btn-ghost-glass mt-6"
                    >
                        Official warnings from PAGASA
                        <ExternalLink className="size-4" />
                    </a>
                </Section>

                <Transition text="The storm has passed, but stay careful." />

                {/* After */}
                <Section
                    id="after"
                    step={3}
                    title="After: Recover"
                    lead="Watch the river and check your home."
                    badge="bg-emerald-400 text-slate-900 shadow-emerald-500/30"
                >
                    {flood?.daily ? (
                        <div className="mb-6">
                            <p className="mb-3 text-sm font-semibold text-glass-fg/90">
                                Estimated nearby river flow (m³/s)
                            </p>
                            <ul className="glass-soft flex flex-col gap-3 p-4 hover:bg-glass-fg/[0.06]">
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
                                            <span className="w-24 shrink-0 font-medium text-glass-fg/80">
                                                {day(date)}
                                            </span>
                                            <span className="h-2.5 flex-1 overflow-hidden rounded-full bg-glass-fg/10">
                                                <span
                                                    className="block h-2.5 rounded-full bg-gradient-to-r from-sky-400 to-emerald-300"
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
                            <p className="mt-3 text-xs text-glass-fg/60">
                                This is an estimate, not an official flood
                                warning.
                            </p>
                        </div>
                    ) : (
                        <div className="mb-6">
                            <Notice>
                                River data is unavailable right now.
                            </Notice>
                        </div>
                    )}
                    <Steps
                        dot="bg-emerald-400 text-slate-900"
                        items={[
                            'Wait for officials to say it is safe to return.',
                            'Stay away from fallen power lines.',
                            'Boil or treat water before drinking it.',
                        ]}
                    />
                </Section>

                <footer className="py-4 text-center text-sm text-glass-fg/60">
                    <a
                        href="https://open-meteo.com/"
                        target="_blank"
                        rel="noreferrer"
                        className="underline hover:text-glass-fg"
                    >
                        Weather data by Open-Meteo.com
                    </a>
                </footer>
            </div>
        </div>
    );
}
