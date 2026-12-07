declare global {
    interface Window {
        grecaptcha: {
            enterprise: {
                ready: (cb: () => void) => void;
                execute: (siteKey: string, options: { action: string }) => Promise<string>;
                render: (container: HTMLElement, options: object) => number;
                getResponse: (widgetId?: number) => string;
                reset: (widgetId?: number) => void;
            };
        };
    }
}
export {};