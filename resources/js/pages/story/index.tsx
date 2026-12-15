import { Head, Link } from '@inertiajs/react';
import type { ReactNode } from 'react';

interface StoryProps {
    location: { name: string };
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
            className="bg-card border-border scroll-mt-4 rounded-3xl border p-6 sm:p-8"
        >
            <div className="mb-5 flex items-center gap-4">
                <span
                    className={`font-display flex size-11 shrink-0 items-center justify-center rounded-2xl text-lg font-bold ${badge}`}
                    aria-hidden="true"
                >
                    {step}
                </span>
                <div>
                    <h2 className="font-display text-2xl font-bold tracking-tight">
                        {title}
                    </h2>
                    <p className="text-muted-foreground text-sm">{lead}</p>
                </div>
            </div>
            {children}
        </section>
    );
}

const Transition = ({ text }: { text: string }) => (
    <div className="flex flex-col items-center gap-2 py-1" aria-hidden="false">
        <span className="bg-border h-6 w-px" aria-hidden="true" />
        <p className="text-muted-foreground bg-secondary rounded-full px-4 py-2 text-center text-sm font-medium italic">
            {text}
        </p>
        <span className="bg-border h-6 w-px" aria-hidden="true" />
    </div>
);

function Steps({ items }: { items: string[] }) {
    return (
        <ul className="flex flex-col gap-2">
            {items.map((text, i) => (
                <li
                    key={text}
                    className="bg-muted flex items-start gap-3 rounded-2xl px-4 py-3"
                >
                    <span className="bg-navy text-navy-foreground mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full text-xs font-semibold">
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
        <div className="bg-navy text-navy-foreground flex-1 rounded-2xl px-4 py-3">
            <p className="text-xs text-white/70">{label}</p>
            <p className="font-display mt-1 text-2xl font-bold">{value}</p>
        </div>
    );
}

export default function Story({ location, weather, flood }: StoryProps) {
    const now = weather?.current;
    const forecast = weather?.daily;

    const discharge = flood?.daily?.river_discharge ?? [];
    const maxFlow = Math.max(
        1,
        ...discharge.filter((v): v is number => v !== null),
    );

    return (
        <div className="bg-background min-h-screen scroll-smooth">
            <div className="mx-auto flex w-full max-w-3xl flex-col gap-4 p-4 md:p-8">
                <Head title="Before, During and After a Typhoon" />

                {/* Hero */}
                <header className="bg-navy text-navy-foreground flex flex-col gap-5 rounded-3xl p-8">
                    <div>
                        <p className="text-sm font-medium text-white/70">
                            {location.name}
                        </p>
                        <h1 className="font-display mt-1 text-4xl font-bold tracking-tight">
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
                                className="bg-navy-muted hover:bg-sidebar-primary hover:text-sidebar-primary-foreground inline-flex min-h-11 items-center rounded-full px-5 text-sm font-semibold transition-colors"
                            >
                                {label}
                            </a>
                        ))}
                    </nav>
                </header>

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
                                    className="bg-muted flex flex-col gap-1 rounded-2xl p-4"
                                >
                                    <p className="text-sm font-semibold">
                                        {day(date)}
                                    </p>
                                    <p className="font-display text-xl font-bold">
                                        {forecast.temperature_2m_max[i]}°
                                        <span className="text-muted-foreground ml-1 text-sm font-medium">
                                            {forecast.temperature_2m_min[i]}°
                                        </span>
                                    </p>
                                    <p className="text-accent-foreground text-xs font-semibold">
                                        Rain: {forecast.precipitation_sum[i]} mm
                                    </p>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <p className="bg-warning text-warning-foreground rounded-2xl px-4 py-3 text-sm font-medium">
                            The forecast is unavailable right now. Check PAGASA
                            for updates.
                        </p>
                    )}
                    <Link
                        href="/go-bag"
                        className="bg-primary text-primary-foreground mt-5 inline-flex min-h-12 items-center rounded-xl px-6 font-semibold hover:opacity-90"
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
                        <p className="bg-warning text-warning-foreground mb-5 rounded-2xl px-4 py-3 text-sm font-medium">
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
                        className="border-input hover:bg-accent mt-5 inline-flex min-h-12 items-center rounded-xl border px-6 font-semibold"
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
                                            <span className="bg-secondary h-2.5 flex-1 overflow-hidden rounded-full">
                                                <span
                                                    className="bg-primary block h-2.5 rounded-full"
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
                            <p className="text-muted-foreground mt-3 text-xs">
                                This is an estimate, not an official flood
                                warning.
                            </p>
                        </div>
                    ) : (
                        <p className="bg-warning text-warning-foreground mb-5 rounded-2xl px-4 py-3 text-sm font-medium">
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

                <footer className="text-muted-foreground py-4 text-center text-sm">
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
