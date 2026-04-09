/** @type {import('next').NextConfig} */
const nextConfig = {
  transpilePackages: [
    '@designable/react',
    '@designable/core',
    '@designable/formily-transformer',
    '@designable/formily-antd',
    '@designable/react-settings-form',
  ],
  i18n: {
    locales: ['en', 'zh', 'ja'],
    defaultLocale: 'en',
    localeDetection: false,
  },
}

module.exports = nextConfig
