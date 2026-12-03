const { getDefaultConfig } = require('expo/metro-config');
const { withNativewind } = require('nativewind/metro');

const config = getDefaultConfig(__dirname);

const { transformer, resolver } = config;

config.transformer = {
  ...transformer,
  babelTransformerPath: require.resolve('react-native-svg-transformer/expo'),
};
config.resolver = {
  ...resolver,
  assetExts: resolver.assetExts.filter((extension) => extension !== 'svg'),
  sourceExts: [...resolver.sourceExts, 'svg'],
};

const nativewindConfig = withNativewind(config, { inlineRem: 16 });

const previousResolve = nativewindConfig.resolver.resolveRequest;
const fromExpoAsset = /[\\/]node_modules[\\/]expo-asset[\\/]/;

nativewindConfig.resolver.resolveRequest = (context, moduleName, platform) => {
  if (
    moduleName === 'react-native' &&
    platform !== 'web' &&
    fromExpoAsset.test(context.originModulePath)
  ) {
    return context.resolveRequest(context, moduleName, platform);
  }
  const resolve = previousResolve ?? context.resolveRequest;
  return resolve(context, moduleName, platform);
};

module.exports = nativewindConfig;
