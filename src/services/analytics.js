const GA_ID = import.meta.env.VITE_GA_MEASUREMENT_ID;

export function initAnalytics() {
    if (!GA_ID || !import.meta.env.PROD) return;
    if (window.gtag) return;
    window[`ga-disable-${GA_ID}`] = false;

    window.dataLayer = window.dataLayer || [];

    window.gtag = function () {
        window.dataLayer.push(arguments);
    };

    window.gtag('consent', 'default', {
        analytics_storage: 'denied',
        ad_storage: 'denied',
        ad_user_data: 'denied',
        ad_personalization: 'denied',
    });

    window.gtag('consent', 'update', {
        analytics_storage: 'granted',
    });

    window.gtag('js', new Date());

    window.gtag('config', GA_ID, {
        allow_google_signals: false,
        allow_ad_personalization_signals: false,
    });

    const script = document.createElement('script');

    script.async = true;
    script.src =
        `https://www.googletagmanager.com/gtag/js?id=${GA_ID}`;

    document.head.appendChild(script);
}

export function disableAnalytics() {
    if (!GA_ID) return;

    window[`ga-disable-${GA_ID}`] = true;

    const cookieNames = [
        '_ga',
        `_ga_${GA_ID.replace('G-', '')}`,
    ];

    cookieNames.forEach((name) => {
        document.cookie = `${name}=; Max-Age=0; path=/`;

        document.cookie =
            `${name}=; Max-Age=0; path=/; domain=mohair-studio.rs`;

        document.cookie =
            `${name}=; Max-Age=0; path=/; domain=${window.location.hostname}`;
    });
}