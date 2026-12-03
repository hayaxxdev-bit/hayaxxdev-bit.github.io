export const ROUTES = ['home', 'maple', 'project', 'about', 'contact'] as const
export type Route = (typeof ROUTES)[number]

export function isRoute(value: string | undefined): value is Route {
    return ROUTES.some((route) => route === value)
}