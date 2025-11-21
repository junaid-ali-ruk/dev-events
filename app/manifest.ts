import { MetadataRoute } from 'next'

export default function manifest(): MetadataRoute.Manifest {
    return {
        name: 'DevEvent',
        short_name: 'DevEvent',
        description: 'The Hub for Every Dev Event You Mustn\'t Miss',
        start_url: '/',
        display: 'standalone',
        background_color: '#000000',
        theme_color: '#5dfeca',
        icons: [
            {
                src: '/favicon.ico',
                sizes: 'any',
                type: 'image/x-icon',
            },
        ],
    }
}
