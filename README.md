# Sino Ang Bagyo

Sino Ang Bagyo helps families prepare for, stay safe during and recover from typhoons, using local weather forecasts.

# જ⁀◝✩ MEMBERS જ⁀◝✩

꒰ঌ♡ Sean Henri Gumanit
꒰ঌ♡ Katsumi Mae Ikeda
꒰ঌ♡ Van Kristel Villarino

## Features

- Has three stages: Before, During and After a typhoon
- Weather forecast and river outlook for saved places
- Go-bag checlist, family plan and notes (create, view, edit, delete)
- Cached forecasts with a fallback when the API is unavailable
- Desktop and mobile layouts

## Tech Stack

- Laravel
- React, TypeScript and Inertia.js
- PostgreSQL
- Tailwind CSS
- Open-Meteo Forecast, Flood and Geocoding APIs

## Setup

1. Clone the repository:
    ```bash
    git clone https://github.com/seanhenri07-0/IT110-Finals_Gumanit-Ikeda-Villarino.git
    cd IT110-Finals_Gumanit-Ikeda-Villarino
    ```
2. Install dependencies:
    ```bash
    composer install
    npm install
    ```
3. Copy `.env.example` to `.env`:
    ```bash
    cp .env.example .env
    ```
<<<<<<< HEAD
4. Create a PostgreSQL database named `SinoAngBagyo`, then update `.env`:
=======
4. Create a PostgreSQL database named `handatayo`, then update `.env`:
>>>>>>> 683e41fb6dff205aee4257c84c6549fc158a7995
    ```env
    DB_CONNECTION=pgsql
    DB_HOST=127.0.0.1
    DB_PORT=5432
<<<<<<< HEAD
    DB_DATABASE=SinoAngBagyo
=======
    DB_DATABASE=handatayo
>>>>>>> 683e41fb6dff205aee4257c84c6549fc158a7995
    DB_USERNAME=postgres
    DB_PASSWORD=your_password
    ```
5. Generate the app key and create the tables:
    ```bash
    php artisan key:generate
    php artisan migrate
    ```
6. Start the frontend:
    ```bash
    npm run dev
    ```
7. In a second terminal, start Laravel:
    ```bash
    php artisan serve
    ```
8. Open http://127.0.0.1:8000

## Credits

Weather data by [Open-Meteo](https://open-meteo.com/), licensed under CC BY 4.0.
