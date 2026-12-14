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
    title,
    lead,
    color,
    children,
}: {
    id: string;
    title: string;
    lead: string;
    color: string;
    children: ReactNode;
}) {
    return (
        <section
            id={id}
            className={`scroll-mt-4 rounded-2xl border-l-8 bg-card p-6 shadow ${color}`}
        >
            <h2 className="text-2xl font-bold">{title}</h2>
            <p className="mb-4 text-muted-foreground">{lead}</p>
            {children}
        </section>
    );
}

const Transition = ({ text }: { text: string }) => (
    <p className="py-2 text-center text-lg text-muted-foreground italic">
        {text} ↓
    </p>
);

export default function Story({ location, weather, flood }: StoryProps) {
    const now = weather?.current;
    const forecast = weather?.daily;

    return (
        <div className="mx-auto flex w-full max-w-3xl flex-col gap-4 scroll-smooth p-4 md:p-8">
            <Head title="Before, During and After a Typhoon" />

            <header className="rounded-2xl bg-sky-900 p-8 text-white">
                <h1 className="text-4xl font-bold">Sino Ang Bagyo</h1>
                <p className="mt-2 text-lg">
                    When a typhoon is coming, is your family ready? Prepare,
                    stay safe and recover.
                </p>
                <nav className="mt-4 flex gap-4 font-semibold underline">
                    <a href="#before">Before</a>
                    <a href="#during">During</a>
                    <a href="#after">After</a>
                </nav>
            </header>

            <Section
                id="before"
                title="Before: Get ready"
                lead={`The coming days in ${location.name}.`}
                color="border-sky-500"
            >
                {forecast ? (
                    <div className="grid grid-cols-2 gap-2 md:grid-cols-4">
                        {forecast.time.map((date, i) => (
                            <div key={date} className="rounded-lg border p-3">
                                <p className="font-semibold">{day(date)}</p>
                                <p>
                                    {forecast.temperature_2m_min[i]}° to{' '}
                                    {forecast.temperature_2m_max[i]}°C
                                </p>
                                <p className="text-sm">
                                    Rain: {forecast.precipitation_sum[i]} mm
                                </p>
                            </div>
                        ))}
                    </div>
                ) : (
                    <p>
                        The forecast is unavailable right now. Check PAGASA for
                        updates.
                    </p>
                )}
                <Link
                    href="/go-bag"
                    className="mt-4 inline-block font-semibold underline"
                >
                    Pack your Go-Bag
                </Link>
            </Section>

            <Transition text="Your bag is packed. What if the rain starts?" />

            <Section
                id="during"
                title="During: Stay safe"
                lead="Current conditions and what to do."
                color="border-amber-500"
            >
                {now ? (
                    <p className="mb-3 text-lg">
                        {now.temperature_2m}°C · Rain {now.precipitation} mm ·
                        Wind {now.wind_speed_10m} km/h
                    </p>
                ) : (
                    <p className="mb-3">Current weather is unavailable.</p>
                )}
                <ul className="mb-3 list-disc pl-5">
                    <li>Stay indoors and away from windows.</li>
                    <li>Do not walk or drive through floodwater.</li>
                    <li>
                        Move to higher ground if local officials tell you to.
                    </li>
                    <li>For emergencies, call 911.</li>
                </ul>
                <a
                    href="https://www.pagasa.dost.gov.ph"
                    target="_blank"
                    rel="noreferrer"
                    className="font-semibold underline"
                >
                    Official warnings from PAGASA
                </a>
            </Section>

            <Transition text="The storm has passed, but stay careful." />

            <Section
                id="after"
                title="After: Recover"
                lead="Watch the river and check your home."
                color="border-emerald-500"
            >
                {flood?.daily ? (
                    <>
                        <p className="font-semibold">
                            Estimated nearby river flow (m³/s)
                        </p>
                        <ul className="my-2 grid grid-cols-2 gap-1 md:grid-cols-4">
                            {flood.daily.time.map((date, i) => (
                                <li key={date}>
                                    {day(date)}:{' '}
                                    {flood.daily?.river_discharge[i] ?? 'n/a'}
                                </li>
                            ))}
                        </ul>
                        <p className="mb-3 text-sm text-muted-foreground">
                            This is an estimate, not an official flood warning.
                        </p>
                    </>
                ) : (
                    <p className="mb-3">River data is unavailable right now.</p>
                )}
                <ul className="list-disc pl-5">
                    <li>Wait for officials to say it is safe to return.</li>
                    <li>Stay away from fallen power lines.</li>
                    <li>Boil or treat water before drinking it.</li>
                </ul>
            </Section>

            <footer className="text-center text-sm text-muted-foreground">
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
    );
}
