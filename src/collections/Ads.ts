import type { CollectionConfig } from 'payload'

export const Ads: CollectionConfig = {
  slug: 'ads',
  admin: { useAsTitle: 'title' },
  fields: [
    { name: 'title', type: 'text', required: true, label: 'Nama Klien / Kampanye' },
    {
      name: 'placement',
      type: 'select',
      required: true,
      defaultValue: 'leaderboard',
      options: [
        { label: '1. Top Leaderboard (970×90 - Tipis Atas)', value: 'leaderboard' },
        { label: '2. Sidebar Box (300×250 - Kotak Samping)', value: 'sidebar-box' },
        { label: '3. Mid-Page Billboard (970×250 - Besar Tengah)', value: 'billboard' },
        { label: '4. Compact Bottom (468×60 - Kecil Bawah)', value: 'compact-bottom' },
      ],
    },
    { name: 'bannerImage', type: 'upload', relationTo: 'media', required: true },
    { name: 'targetUrl', type: 'text', required: true, defaultValue: 'https://example.com' },
    { name: 'isActive', type: 'checkbox', label: 'Aktifkan Iklan?', defaultValue: true },
  ],
}
