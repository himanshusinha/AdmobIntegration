
import React, {useEffect, useState} from 'react';

import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';

import mobileAds, {
  TestIds,
  InterstitialAd,
  AppOpenAd,
  RewardedAd,
  NativeAd,
  NativeAdView,
  NativeAsset,
  NativeAssetType,
  NativeMediaView,
  AdEventType,
  RewardedAdEventType,
} from 'react-native-google-mobile-ads';

// Google Test Ad IDs
const interstitial = InterstitialAd.createForAdRequest(
  TestIds.INTERSTITIAL,
);

const appOpen = AppOpenAd.createForAdRequest(
  TestIds.APP_OPEN,
);

const rewarded = RewardedAd.createForAdRequest(
  TestIds.REWARDED,
);

const App = () => {
  const [sdkReady, setSdkReady] = useState(false);

  const [nativeAd, setNativeAd] = useState<NativeAd | null>(
    null,
  );

  const [interstitialLoaded, setInterstitialLoaded] =
    useState(false);

  const [appOpenLoaded, setAppOpenLoaded] =
    useState(false);

  const [rewardedLoaded, setRewardedLoaded] =
    useState(false);

  const [message, setMessage] = useState(
    'Initializing AdMob...',
  );

  // 1. Initialize Google Mobile Ads SDK
  useEffect(() => {
    let mounted = true;

    mobileAds()
      .initialize()
      .then(() => {
        if (mounted) {
          setSdkReady(true);
          setMessage('AdMob SDK initialized successfully');
        }
      })
      .catch(error => {
        console.log('SDK Initialization Error:', error);

        if (mounted) {
          setMessage('SDK initialization failed');
        }
      });

    return () => {
      mounted = false;
    };
  }, []);

  // 2. Native Advanced Ad
  useEffect(() => {
    if (!sdkReady) {
      return;
    }

    let mounted = true;
    let loadedAd: NativeAd | null = null;

    NativeAd.createForAdRequest(TestIds.NATIVE)
      .then(ad => {
        loadedAd = ad;

        if (mounted) {
          setNativeAd(ad);
        } else {
          ad.destroy();
        }
      })
      .catch(error => {
        console.log('Native Ad Error:', error);
      });

    return () => {
      mounted = false;

      if (loadedAd) {
        loadedAd.destroy();
      }

      setNativeAd(null);
    };
  }, [sdkReady]);

  // 3. Interstitial Ad
  useEffect(() => {
    if (!sdkReady) {
      return;
    }

    const unsubscribeLoaded = interstitial.addAdEventListener(
      AdEventType.LOADED,
      () => {
        console.log('Interstitial Loaded');
        setInterstitialLoaded(true);
      },
    );

    const unsubscribeClosed = interstitial.addAdEventListener(
      AdEventType.CLOSED,
      () => {
        console.log('Interstitial Closed');

        setInterstitialLoaded(false);
        interstitial.load();
      },
    );

    const unsubscribeError = interstitial.addAdEventListener(
      AdEventType.ERROR,
      error => {
        console.log('Interstitial Error:', error);
        setInterstitialLoaded(false);
      },
    );

    interstitial.load();

    return () => {
      unsubscribeLoaded();
      unsubscribeClosed();
      unsubscribeError();
    };
  }, [sdkReady]);

  // 4. App Open Ad
  useEffect(() => {
    if (!sdkReady) {
      return;
    }

    const unsubscribeLoaded = appOpen.addAdEventListener(
      AdEventType.LOADED,
      () => {
        console.log('App Open Loaded');
        setAppOpenLoaded(true);
      },
    );

    const unsubscribeClosed = appOpen.addAdEventListener(
      AdEventType.CLOSED,
      () => {
        console.log('App Open Closed');

        setAppOpenLoaded(false);
        appOpen.load();
      },
    );

    const unsubscribeError = appOpen.addAdEventListener(
      AdEventType.ERROR,
      error => {
        console.log('App Open Error:', error);
        setAppOpenLoaded(false);
      },
    );

    appOpen.load();

    return () => {
      unsubscribeLoaded();
      unsubscribeClosed();
      unsubscribeError();
    };
  }, [sdkReady]);

  // 5. Rewarded Ad
  useEffect(() => {
    if (!sdkReady) {
      return;
    }

    const unsubscribeLoaded = rewarded.addAdEventListener(
      RewardedAdEventType.LOADED,
      () => {
        console.log('Rewarded Loaded');
        setRewardedLoaded(true);
      },
    );

    const unsubscribeEarned = rewarded.addAdEventListener(
      RewardedAdEventType.EARNED_REWARD,
      reward => {
        console.log('Reward Earned:', reward);

        setMessage(
          `Reward: ${reward.amount} ${reward.type}`,
        );
      },
    );

    const unsubscribeClosed = rewarded.addAdEventListener(
      AdEventType.CLOSED,
      () => {
        console.log('Rewarded Closed');

        setRewardedLoaded(false);
        rewarded.load();
      },
    );

    const unsubscribeError = rewarded.addAdEventListener(
      AdEventType.ERROR,
      error => {
        console.log('Rewarded Error:', error);
        setRewardedLoaded(false);
      },
    );

    rewarded.load();

    return () => {
      unsubscribeLoaded();
      unsubscribeEarned();
      unsubscribeClosed();
      unsubscribeError();
    };
  }, [sdkReady]);

  // Show Interstitial
  const showInterstitial = () => {
    if (interstitialLoaded) {
      interstitial.show();
    } else {
      setMessage('Interstitial is not ready');
    }
  };

  // Show App Open
  const showAppOpen = () => {
    if (appOpenLoaded) {
      appOpen.show();
    } else {
      setMessage('App Open is not ready');
    }
  };

  // Show Rewarded
  const showRewarded = () => {
    if (rewardedLoaded) {
      rewarded.show();
    } else {
      setMessage('Rewarded Ad is not ready');
    }
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}>

      <Text style={styles.heading}>
        AdMob Integration
      </Text>

      <Text style={styles.subtitle}>
        React Native Google Mobile Ads
      </Text>

      {/* SDK Status */}
      <View style={styles.statusCard}>
        <Text style={styles.statusTitle}>
          SDK Status
        </Text>

        <Text style={styles.statusText}>
          {sdkReady ? 'Initialized' : 'Initializing...'}
        </Text>

        {!sdkReady && <ActivityIndicator />}
      </View>

      {/* Native Advanced */}
      <Text style={styles.sectionTitle}>
        Native Advanced Ad
      </Text>

      {nativeAd ? (
        <NativeAdView
          nativeAd={nativeAd}
          style={styles.nativeContainer}>

          <NativeAsset assetType={NativeAssetType.HEADLINE}>
            <Text style={styles.nativeHeadline}>
              {nativeAd.headline}
            </Text>
          </NativeAsset>

          {nativeAd.advertiser ? (
            <NativeAsset assetType={NativeAssetType.ADVERTISER}>
              <Text style={styles.nativeAdvertiser}>
                {nativeAd.advertiser}
              </Text>
            </NativeAsset>
          ) : null}

          <NativeMediaView style={styles.nativeMedia} />

          {nativeAd.body ? (
            <NativeAsset assetType={NativeAssetType.BODY}>
              <Text style={styles.nativeBody}>
                {nativeAd.body}
              </Text>
            </NativeAsset>
          ) : null}

          {nativeAd.callToAction ? (
            <NativeAsset
              assetType={NativeAssetType.CALL_TO_ACTION}>

              <View style={styles.nativeButton}>
                <Text style={styles.nativeButtonText}>
                  {nativeAd.callToAction}
                </Text>
              </View>
            </NativeAsset>
          ) : null}

        </NativeAdView>
      ) : (
        <Text style={styles.loadingText}>
          Native Ad Loading...
        </Text>
      )}

      {/* Interstitial */}
      <Text style={styles.sectionTitle}>
        Interstitial Ad
      </Text>

      <TouchableOpacity
        style={styles.button}
        onPress={showInterstitial}>

        <Text style={styles.buttonText}>
          {interstitialLoaded
            ? 'Show Interstitial Ad'
            : 'Interstitial Loading...'}
        </Text>
      </TouchableOpacity>

      {/* App Open */}
      <Text style={styles.sectionTitle}>
        App Open Ad
      </Text>

      <TouchableOpacity
        style={styles.button}
        onPress={showAppOpen}>

        <Text style={styles.buttonText}>
          {appOpenLoaded
            ? 'Show App Open Ad'
            : 'App Open Loading...'}
        </Text>
      </TouchableOpacity>

      {/* Rewarded */}
      <Text style={styles.sectionTitle}>
        Rewarded Ad
      </Text>

      <TouchableOpacity
        style={styles.button}
        onPress={showRewarded}>

        <Text style={styles.buttonText}>
          {rewardedLoaded
            ? 'Watch Rewarded Ad'
            : 'Rewarded Loading...'}
        </Text>
      </TouchableOpacity>

      {/* Message */}
      <View style={styles.statusCard}>
        <Text style={styles.statusTitle}>
          Message
        </Text>

        <Text style={styles.statusText}>
          {message}
        </Text>
      </View>

    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F6FA',
  },

  content: {
    padding: 20,
    paddingBottom: 40,
  },

  heading: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#151515',
    textAlign: 'center',
    marginTop: 20,
  },

  subtitle: {
    fontSize: 14,
    color: '#777',
    textAlign: 'center',
    marginTop: 8,
    marginBottom: 25,
  },

  sectionTitle: {
    fontSize: 19,
    fontWeight: 'bold',
    color: '#222',
    marginTop: 25,
    marginBottom: 12,
  },

  statusCard: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 12,
    marginTop: 10,
  },

  statusTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#222',
  },

  statusText: {
    fontSize: 14,
    color: '#555',
    marginTop: 8,
  },

  button: {
    backgroundColor: '#2457D6',
    padding: 16,
    borderRadius: 10,
    alignItems: 'center',
  },

  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },

  loadingText: {
    color: '#777',
    fontSize: 14,
  },

  nativeContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 12,
    overflow: 'hidden',
  },

  nativeHeadline: {
    color: '#222',
    fontSize: 18,
    fontWeight: 'bold',
  },

  nativeAdvertiser: {
    color: '#777',
    fontSize: 12,
    marginTop: 5,
  },

  nativeMedia: {
    width: '100%',
    height: 180,
    marginTop: 10,
  },

  nativeBody: {
    color: '#555',
    fontSize: 14,
    marginTop: 10,
  },

  nativeButton: {
    backgroundColor: '#2457D6',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 12,
  },

  nativeButtonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
});

export default App;
