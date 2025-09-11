import { useState, useEffect } from 'react';

export interface DeviceProfile {
  isTouch: boolean;
  deviceType: 'phone' | 'tablet' | 'desktop';
  dprClamp: [number, number];
  isPortrait: boolean;
  safeAreaSupport: boolean;
}

const BREAKPOINTS = {
  PHONE: 768,
  TABLET: 1200,
} as const;

export function useDeviceProfile(): DeviceProfile {
  const [profile, setProfile] = useState<DeviceProfile>(() => {
    // Safe initial state for SSR
    if (typeof window === 'undefined') {
      return {
        isTouch: false,
        deviceType: 'desktop',
        dprClamp: [1, 3],
        isPortrait: false,
        safeAreaSupport: false,
      };
    }

    return getDeviceProfile();
  });

  useEffect(() => {
    const updateProfile = () => {
      setProfile(getDeviceProfile());
    };

    // Listen for orientation and resize changes
    window.addEventListener('resize', updateProfile);
    window.addEventListener('orientationchange', updateProfile);

    // Initial update
    updateProfile();

    return () => {
      window.removeEventListener('resize', updateProfile);
      window.removeEventListener('orientationchange', updateProfile);
    };
  }, []);

  return profile;
}

function getDeviceProfile(): DeviceProfile {
  const width = window.innerWidth;
  const height = window.innerHeight;
  
  // Detect touch capability using media queries and touch points
  const hasCoarsePointer = window.matchMedia('(pointer: coarse)').matches;
  const hasTouchPoints = navigator.maxTouchPoints > 0;
  const isTouch = hasCoarsePointer || hasTouchPoints;
  
  // Determine device type based on screen width
  let deviceType: DeviceProfile['deviceType'] = 'desktop';
  if (width < BREAKPOINTS.PHONE) {
    deviceType = 'phone';
  } else if (width < BREAKPOINTS.TABLET) {
    deviceType = 'tablet';
  }
  
  // Set DPR limits based on device type for performance
  let dprClamp: [number, number] = [1, 3];
  switch (deviceType) {
    case 'phone':
      dprClamp = [1, 1.5]; // Limit DPR on phones for performance
      break;
    case 'tablet':
      dprClamp = [1, 2];
      break;
    case 'desktop':
      dprClamp = [1, 3];
      break;
  }
  
  const isPortrait = height > width;
  
  // Check for safe area support (iOS Safari, Chrome on Android with notches)
  const safeAreaSupport = CSS.supports('padding: env(safe-area-inset-top)');
  
  return {
    isTouch,
    deviceType,
    dprClamp,
    isPortrait,
    safeAreaSupport,
  };
}