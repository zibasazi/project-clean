// Advanced Mobile Testing System - Mobile-First Quality Assurance
export interface MobileDevice {
  id: string;
  name: string;
  type: 'smartphone' | 'tablet' | 'phablet';
  os: 'iOS' | 'Android' | 'Windows' | 'Other';
  osVersion: string;
  screenSize: string;
  resolution: string;
  pixelRatio: number;
  viewport: {
    width: number;
    height: number;
  };
  features: string[];
  limitations: string[];
  marketShare: number;
}

export interface MobileTest {
  id: string;
  name: string;
  description: string;
  devices: string[];
  features: string[];
  type: 'visual' | 'functional' | 'performance' | 'usability' | 'accessibility';
  priority: 'low' | 'medium' | 'high' | 'critical';
  frequency: 'continuous' | 'daily' | 'weekly' | 'monthly';
}

export interface MobileIssue {
  id: string;
  deviceId: string;
  testId: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  description: string;
  feature: string;
  page: string;
  issue: string;
  solution: string;
  status: 'open' | 'in-progress' | 'resolved' | 'false-positive';
  createdAt: Date;
  updatedAt: Date;
}

// Mobile Devices
export const MOBILE_DEVICES: Record<string, MobileDevice> = {
  'iphone-15-pro': {
    id: 'iphone-15-pro',
    name: 'iPhone 15 Pro',
    type: 'smartphone',
    os: 'iOS',
    osVersion: '17.0+',
    screenSize: '6.1"',
    resolution: '2556x1179',
    pixelRatio: 3,
    viewport: { width: 393, height: 852 },
    features: ['Touch ID', 'Face ID', '5G', 'NFC', 'Wireless Charging'],
    limitations: ['No headphone jack', 'Limited storage options'],
    marketShare: 8.0
  },
  'iphone-14': {
    id: 'iphone-14',
    name: 'iPhone 14',
    type: 'smartphone',
    os: 'iOS',
    osVersion: '16.0+',
    screenSize: '6.1"',
    resolution: '2532x1170',
    pixelRatio: 3,
    viewport: { width: 390, height: 844 },
    features: ['Touch ID', 'Face ID', '5G', 'NFC'],
    limitations: ['No headphone jack'],
    marketShare: 12.0
  },
  'iphone-se': {
    id: 'iphone-se',
    name: 'iPhone SE',
    type: 'smartphone',
    os: 'iOS',
    osVersion: '15.0+',
    screenSize: '4.7"',
    resolution: '1334x750',
    pixelRatio: 2,
    viewport: { width: 375, height: 667 },
    features: ['Touch ID', 'NFC'],
    limitations: ['Small screen', 'No Face ID', 'Limited storage'],
    marketShare: 5.0
  },
  'ipad-pro': {
    id: 'ipad-pro',
    name: 'iPad Pro',
    type: 'tablet',
    os: 'iOS',
    osVersion: '16.0+',
    screenSize: '12.9"',
    resolution: '2732x2048',
    pixelRatio: 2,
    viewport: { width: 1024, height: 1366 },
    features: ['Apple Pencil', 'Face ID', '5G', 'NFC'],
    limitations: ['Expensive', 'Large size'],
    marketShare: 3.0
  },
  'ipad-air': {
    id: 'ipad-air',
    name: 'iPad Air',
    type: 'tablet',
    os: 'iOS',
    osVersion: '15.0+',
    screenSize: '10.9"',
    resolution: '2360x1640',
    pixelRatio: 2,
    viewport: { width: 820, height: 1180 },
    features: ['Apple Pencil', 'Touch ID'],
    limitations: ['No Face ID'],
    marketShare: 4.0
  },
  'samsung-galaxy-s24': {
    id: 'samsung-galaxy-s24',
    name: 'Samsung Galaxy S24',
    type: 'smartphone',
    os: 'Android',
    osVersion: '14.0+',
    screenSize: '6.2"',
    resolution: '2340x1080',
    pixelRatio: 2.75,
    viewport: { width: 360, height: 780 },
    features: ['Fingerprint', '5G', 'NFC', 'Wireless Charging'],
    limitations: ['Bloatware', 'Fragmented updates'],
    marketShare: 6.0
  },
  'samsung-galaxy-a54': {
    id: 'samsung-galaxy-a54',
    name: 'Samsung Galaxy A54',
    type: 'smartphone',
    os: 'Android',
    osVersion: '13.0+',
    screenSize: '6.4"',
    resolution: '2340x1080',
    pixelRatio: 2.75,
    viewport: { width: 360, height: 780 },
    features: ['Fingerprint', '5G', 'NFC'],
    limitations: ['Mid-range performance'],
    marketShare: 8.0
  },
  'google-pixel-8': {
    id: 'google-pixel-8',
    name: 'Google Pixel 8',
    type: 'smartphone',
    os: 'Android',
    osVersion: '14.0+',
    screenSize: '6.2"',
    resolution: '2400x1080',
    pixelRatio: 3,
    viewport: { width: 360, height: 800 },
    features: ['Fingerprint', '5G', 'NFC', 'Wireless Charging'],
    limitations: ['Limited availability'],
    marketShare: 2.0
  },
  'samsung-galaxy-tab': {
    id: 'samsung-galaxy-tab',
    name: 'Samsung Galaxy Tab',
    type: 'tablet',
    os: 'Android',
    osVersion: '13.0+',
    screenSize: '10.4"',
    resolution: '2000x1200',
    pixelRatio: 1.5,
    viewport: { width: 800, height: 1280 },
    features: ['S Pen', 'Fingerprint', 'NFC'],
    limitations: ['Android tablet limitations'],
    marketShare: 3.0
  },
  'oneplus-11': {
    id: 'oneplus-11',
    name: 'OnePlus 11',
    type: 'smartphone',
    os: 'Android',
    osVersion: '13.0+',
    screenSize: '6.7"',
    resolution: '3216x1440',
    pixelRatio: 3,
    viewport: { width: 360, height: 800 },
    features: ['Fingerprint', '5G', 'NFC', 'Fast Charging'],
    limitations: ['Limited availability'],
    marketShare: 1.0
  }
};

// Mobile Tests
export const MOBILE_TESTS: Record<string, MobileTest> = {
  'responsive-design': {
    id: 'responsive-design',
    name: 'Responsive Design Test',
    description: 'Test responsive design across different screen sizes',
    devices: ['iphone-15-pro', 'iphone-se', 'ipad-pro', 'samsung-galaxy-s24', 'samsung-galaxy-tab'],
    features: ['Layout', 'Typography', 'Images', 'Navigation', 'Forms'],
    type: 'visual',
    priority: 'critical',
    frequency: 'continuous'
  },
  'touch-interactions': {
    id: 'touch-interactions',
    name: 'Touch Interactions Test',
    description: 'Test touch-based interactions and gestures',
    devices: ['iphone-15-pro', 'samsung-galaxy-s24', 'google-pixel-8', 'ipad-pro'],
    features: ['Tap', 'Swipe', 'Pinch', 'Long Press', 'Scroll'],
    type: 'functional',
    priority: 'critical',
    frequency: 'daily'
  },
  'mobile-performance': {
    id: 'mobile-performance',
    name: 'Mobile Performance Test',
    description: 'Test performance on mobile devices',
    devices: ['iphone-15-pro', 'samsung-galaxy-s24', 'google-pixel-8', 'oneplus-11'],
    features: ['Load Time', 'Rendering', 'Battery Usage', 'Memory Usage'],
    type: 'performance',
    priority: 'high',
    frequency: 'weekly'
  },
  'mobile-usability': {
    id: 'mobile-usability',
    name: 'Mobile Usability Test',
    description: 'Test usability on mobile devices',
    devices: ['iphone-15-pro', 'samsung-galaxy-s24', 'ipad-pro', 'samsung-galaxy-tab'],
    features: ['Navigation', 'Content Readability', 'Form Usability', 'Error Handling'],
    type: 'usability',
    priority: 'high',
    frequency: 'weekly'
  },
  'mobile-accessibility': {
    id: 'mobile-accessibility',
    name: 'Mobile Accessibility Test',
    description: 'Test accessibility on mobile devices',
    devices: ['iphone-15-pro', 'samsung-galaxy-s24', 'google-pixel-8', 'ipad-pro'],
    features: ['Screen Reader', 'Voice Control', 'Zoom', 'High Contrast'],
    type: 'accessibility',
    priority: 'high',
    frequency: 'weekly'
  },
  'mobile-specific-features': {
    id: 'mobile-specific-features',
    name: 'Mobile-Specific Features Test',
    description: 'Test mobile-specific features and APIs',
    devices: ['iphone-15-pro', 'samsung-galaxy-s24', 'google-pixel-8'],
    features: ['Geolocation', 'Camera', 'Accelerometer', 'Gyroscope', 'Vibration'],
    type: 'functional',
    priority: 'medium',
    frequency: 'monthly'
  }
};

// Mobile Testing Manager
export class MobileTestingManager {
  private devices: Map<string, MobileDevice> = new Map();
  private tests: Map<string, MobileTest> = new Map();
  private issues: Map<string, MobileIssue> = new Map();

  constructor() {
    this.initializeDevices();
    this.initializeTests();
  }

  private initializeDevices(): void {
    Object.entries(MOBILE_DEVICES).forEach(([key, device]) => {
      this.devices.set(key, device);
    });
  }

  private initializeTests(): void {
    Object.entries(MOBILE_TESTS).forEach(([key, test]) => {
      this.tests.set(key, test);
    });
  }

  // Get device
  getDevice(id: string): MobileDevice | undefined {
    return this.devices.get(id);
  }

  // Get all devices
  getAllDevices(): MobileDevice[] {
    return Array.from(this.devices.values());
  }

  // Get devices by type
  getDevicesByType(type: string): MobileDevice[] {
    return Array.from(this.devices.values()).filter(device => 
      device.type === type
    );
  }

  // Get devices by OS
  getDevicesByOS(os: string): MobileDevice[] {
    return Array.from(this.devices.values()).filter(device => 
      device.os === os
    );
  }

  // Get test
  getTest(id: string): MobileTest | undefined {
    return this.tests.get(id);
  }

  // Get all tests
  getAllTests(): MobileTest[] {
    return Array.from(this.tests.values());
  }

  // Get tests by type
  getTestsByType(type: string): MobileTest[] {
    return Array.from(this.tests.values()).filter(test => 
      test.type === type
    );
  }

  // Add issue
  addIssue(issue: MobileIssue): void {
    this.issues.set(issue.id, issue);
  }

  // Get issues by device
  getIssuesByDevice(deviceId: string): MobileIssue[] {
    return Array.from(this.issues.values()).filter(issue => 
      issue.deviceId === deviceId
    );
  }

  // Get issues by severity
  getIssuesBySeverity(severity: string): MobileIssue[] {
    return Array.from(this.issues.values()).filter(issue => 
      issue.severity === severity
    );
  }

  // Calculate mobile compatibility score
  calculateMobileCompatibilityScore(): number {
    const devices = Array.from(this.devices.values());
    const totalDevices = devices.length;
    
    if (totalDevices === 0) return 0;

    const compatibleDevices = devices.filter(device => {
      const deviceIssues = Array.from(this.issues.values()).filter(issue => 
        issue.deviceId === device.id && issue.status !== 'resolved'
      );
      return deviceIssues.length === 0;
    });

    return Math.round((compatibleDevices.length / totalDevices) * 100);
  }

  // Calculate platform compatibility score
  calculatePlatformCompatibilityScore(platform: string): number {
    const platformDevices = this.getDevicesByOS(platform);
    const totalPlatformDevices = platformDevices.length;
    
    if (totalPlatformDevices === 0) return 0;

    const compatiblePlatformDevices = platformDevices.filter(device => {
      const deviceIssues = Array.from(this.issues.values()).filter(issue => 
        issue.deviceId === device.id && issue.status !== 'resolved'
      );
      return deviceIssues.length === 0;
    });

    return Math.round((compatiblePlatformDevices.length / totalPlatformDevices) * 100);
  }

  // Generate mobile testing report
  generateMobileReport(): object {
    const devices = Array.from(this.devices.values());
    const issues = Array.from(this.issues.values());
    
    const report = {
      overallCompatibility: this.calculateMobileCompatibilityScore(),
      iosCompatibility: this.calculatePlatformCompatibilityScore('iOS'),
      androidCompatibility: this.calculatePlatformCompatibilityScore('Android'),
      totalDevices: devices.length,
      totalIssues: issues.length,
      devicesByType: {
        smartphone: devices.filter(d => d.type === 'smartphone').length,
        tablet: devices.filter(d => d.type === 'tablet').length,
        phablet: devices.filter(d => d.type === 'phablet').length
      },
      devicesByOS: {
        iOS: devices.filter(d => d.os === 'iOS').length,
        Android: devices.filter(d => d.os === 'Android').length,
        Windows: devices.filter(d => d.os === 'Windows').length,
        Other: devices.filter(d => d.os === 'Other').length
      },
      issuesByDevice: this.getIssuesByDeviceCount(issues),
      issuesBySeverity: {
        critical: issues.filter(i => i.severity === 'critical').length,
        high: issues.filter(i => i.severity === 'high').length,
        medium: issues.filter(i => i.severity === 'medium').length,
        low: issues.filter(i => i.severity === 'low').length
      },
      recommendations: this.generateMobileRecommendations(issues)
    };

    return report;
  }

  // Get issues by device count
  private getIssuesByDeviceCount(issues: MobileIssue[]): Record<string, number> {
    const deviceIssues: Record<string, number> = {};
    
    issues.forEach(issue => {
      const device = this.devices.get(issue.deviceId);
      if (device) {
        const deviceName = `${device.name} (${device.os})`;
        deviceIssues[deviceName] = (deviceIssues[deviceName] || 0) + 1;
      }
    });

    return deviceIssues;
  }

  // Generate mobile recommendations
  private generateMobileRecommendations(issues: MobileIssue[]): string[] {
    const recommendations: string[] = [];
    
    const criticalIssues = issues.filter(i => i.severity === 'critical' && i.status !== 'resolved');
    if (criticalIssues.length > 0) {
      recommendations.push(`Address ${criticalIssues.length} critical mobile issues`);
    }

    const iosIssues = issues.filter(i => 
      this.devices.get(i.deviceId)?.os === 'iOS' && i.status !== 'resolved'
    );
    if (iosIssues.length > 0) {
      recommendations.push(`Fix ${iosIssues.length} iOS-specific issues`);
    }

    const androidIssues = issues.filter(i => 
      this.devices.get(i.deviceId)?.os === 'Android' && i.status !== 'resolved'
    );
    if (androidIssues.length > 0) {
      recommendations.push(`Fix ${androidIssues.length} Android-specific issues`);
    }

    const touchIssues = issues.filter(i => 
      i.feature.includes('Touch') || i.feature.includes('Swipe') || i.feature.includes('Tap')
    );
    if (touchIssues.length > 0) {
      recommendations.push(`Improve touch interactions - ${touchIssues.length} issues found`);
    }

    const performanceIssues = issues.filter(i => 
      i.feature.includes('Performance') || i.feature.includes('Load Time')
    );
    if (performanceIssues.length > 0) {
      recommendations.push(`Optimize mobile performance - ${performanceIssues.length} issues found`);
    }

    recommendations.push('Implement mobile-first design approach');
    recommendations.push('Test on real devices, not just emulators');
    recommendations.push('Optimize for touch interactions and gestures');

    return recommendations;
  }

  // Get mobile recommendations
  getMobileRecommendations(): string[] {
    const recommendations: string[] = [];
    const devices = Array.from(this.devices.values());
    const issues = Array.from(this.issues.values());

    // Check for high-market-share devices
    const highMarketShareDevices = devices.filter(d => d.marketShare > 5);
    const highMarketShareIssues = issues.filter(i => 
      highMarketShareDevices.some(d => d.id === i.deviceId) && i.status !== 'resolved'
    );
    if (highMarketShareIssues.length > 0) {
      recommendations.push(`Fix ${highMarketShareIssues.length} issues in high-market-share devices`);
    }

    // Check for smartphone vs tablet issues
    const smartphoneIssues = issues.filter(i => 
      this.devices.get(i.deviceId)?.type === 'smartphone' && i.status !== 'resolved'
    );
    const tabletIssues = issues.filter(i => 
      this.devices.get(i.deviceId)?.type === 'tablet' && i.status !== 'resolved'
    );
    if (smartphoneIssues.length > tabletIssues.length) {
      recommendations.push(`Focus on smartphone optimization - ${smartphoneIssues.length} issues found`);
    }

    // Check for touch interaction issues
    const touchIssues = issues.filter(i => 
      i.feature.includes('Touch') || i.feature.includes('Swipe') || i.feature.includes('Tap')
    );
    if (touchIssues.length > 0) {
      recommendations.push(`Improve touch interactions - ${touchIssues.length} issues found`);
    }

    return recommendations;
  }
}

// Export mobile testing manager
export const mobileTesting = new MobileTestingManager();
