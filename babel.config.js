module.exports = function (api) {
  api.cache(true);

  const isAppSource = (filename) => {
    if (typeof filename !== 'string') return false;

    const normalizedFilename = filename.replace(/\\/g, '/');
    return (
      !normalizedFilename.includes('/node_modules/') &&
      ['/src/', '/components/'].some((directory) =>
        normalizedFilename.includes(directory)
      )
    );
  };

  return {
    presets: [['babel-preset-expo']],
    overrides: [
      {
        test: isAppSource,
        presets: ['nativewind/babel'],
      },
    ],

    plugins: [
      [
        'module-resolver',
        {
          root: ['./'],

          alias: {
            '@/constants/fonts': './src/constants/fonts',
            '@/context/FontsContext': './src/context/FontsContext',
            '@': './',
            'tailwind.config': './tailwind.config.js',
          },
        },
      ],
      'react-native-worklets/plugin',
    ],
  };
};
