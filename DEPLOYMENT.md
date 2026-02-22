# Deployment Guide

Guide to building and deploying Famistry Mobile to iOS App Store and Google Play Store.

## Prerequisites

- Expo CLI: `npm install -g expo-cli`
- EAS CLI: `npm install -g eas-cli`
- Apple Developer Account ($99/year)
- Google Play Developer Account ($25 one-time)
- Xcode (for iOS development)
- Android SDK (for Android development)

## Setup EAS (Build Service)

### 1. Create EAS Account

```bash
# Login to your Expo account
npx expo login

# Or create new account
npx expo register
```

### 2. Initialize EAS

```bash
cd famistry-mobile
npx eas init --id <your-project-id>
```

Find your Project ID:
```bash
npx expo config --json | grep projectId
```

This creates `eas.json` configuration file.

## iOS Deployment

### 1. Set Up Apple Developer Account

1. Go to https://developer.apple.com
2. Sign up or log in
3. Enroll in Apple Developer Program ($99/year)
4. Accept agreements

### 2. Create App ID

1. Go to "Certificates, Identifiers & Profiles"
2. Click "Identifiers"
3. Click "+" to create new
4. Select "App IDs"
5. Enter:
   - **Bundle ID:** `com.imtiyazmd.famistry`
   - **Description:** Famistry Mobile

### 3. Create Provisioning Profile

1. Go to "Provisioning Profiles"
2. Click "+" to create new
3. Select:
   - **Type:** "Apple App Store"
   - **App ID:** Select your app ID from step 2

### 4. Update `app.json`

```json
{
  "expo": {
    "ios": {
      "bundleIdentifier": "com.imtiyazmd.famistry",
      "buildNumber": "1.0.0"
    }
  }
}
```

### 5. Build with EAS

```bash
npx eas build --platform ios --auto-submit
```

Add `--auto-submit` to automatically submit to App Store after build (requires TestFlight setup).

Without auto-submit:
```bash
npx eas build --platform ios
```

Build will be available for manual submission.

### 6. Submit to App Store

If not using auto-submit:

```bash
npx eas submit --platform ios --latest
```

This requires:
- Apple ID
- App-specific password (set in Apple ID account security)

### 7. Submit for Review

1. Go to App Store Connect
2. New version → Add for Review
3. Fill in screenshots, description, etc.
4. Submit for review
5. Apple reviews (1-3 days)
6. Released to App Store

## Android Deployment

### 1. Set Up Google Play Account

1. Go to https://play.google.com/console
2. Create Google Play Developer account ($25 one-time)
3. Add payment method
4. Complete account setup

### 2. Create App on Google Play Console

1. Click "Create app"
2. Enter:
   - **App name:** Famistry
   - **Default language:** English
   - **App category:** Family
   - **Content rating:** Complete questionnaire

### 3. Generate Signing Key

EAS can generate this automatically:

```bash
npx eas credentials
```

Select:
- Platform: `Android`
- Credential type: `Android Keystore`
- Let EAS generate new keystore

### 4. Update `app.json`

```json
{
  "expo": {
    "android": {
      "package": "com.imtiyazmd.famistry",
      "versionCode": 1,
      "googleServicesFile": "./google-services.json"
    }
  }
}
```

### 5. Build with EAS

```bash
npx eas build --platform android
```

Build takes 10-20 minutes.

### 6. Download Build

After build completes:

```bash
# Check build status
npx eas build:list

# Download APK/AAB
# From https://expo.dev/builds
```

### 7. Submit to Google Play

Upload build artifact (AAB file):

```bash
npx eas submit --platform android --latest
```

Or manually:
1. Go to Google Play Console
2. Your app → Release → Production
3. Upload AAB file
4. Add release notes
5. Review and publish

### 8. Publishing

Once submitted:
1. Google Play reviews (typically 24-48 hours)
2. Once approved, releases to Play Store
3. Available globally within minutes

## Versioning

### Update Version Numbers

```json
{
  "expo": {
    "version": "1.0.0",
    "ios": {
      "buildNumber": "1.0.0"
    },
    "android": {
      "versionCode": 1
    }
  }
}
```

For each release:
- `version`: Semver (1.0.0)
- `buildNumber` (iOS): Same as version
- `versionCode` (Android): Incrementing integer (1, 2, 3...)

## Environment Configuration

### Production Environment Variables

Create `.env.production`:

```env
BASE_API_URL=https://api.famistry.com
GOOGLE_CLIENT_ID=prod-client-id.apps.googleusercontent.com
GOOGLE_SCOPES=profile,email
```

Load in build:

```bash
source .env.production
npx eas build --platform ios
```

Or set in `eas.json`:

```json
{
  "build": {
    "production": {
      "env": {
        "BASE_API_URL": "https://api.famistry.com"
      }
    }
  }
}
```

## Testing Before Submission

### 1. Test on Device

```bash
# Build for testing
npx eas build --platform ios --profile preview
npx eas build --platform android --profile preview

# Install on device
# Follow build output instructions
```

### 2. Test Flight (iOS)

After TestFlight setup:

```bash
npx eas build --platform ios --auto-submit

# Invite testers in App Store Connect
# They'll receive TestFlight invite
```

### 3. Internal Testing Track (Android)

```bash
# Build and submit to internal testing
npx eas submit --platform android --auto-submit

# In Google Play Console → Testing → Internal testing
# Add testers, they'll install via Play Store link
```

## Build Profiles

Organize builds with profiles in `eas.json`:

```json
{
  "build": {
    "development": {
      "env": {
        "BASE_API_URL": "http://localhost:8080"
      }
    },
    "preview": {
      "env": {
        "BASE_API_URL": "https://staging-api.famistry.com"
      },
      "channel": "preview"
    },
    "production": {
      "env": {
        "BASE_API_URL": "https://api.famistry.com"
      },
      "channel": "production"
    }
  }
}
```

Build with profile:

```bash
npx eas build --platform ios --profile production
```

## OTA Updates (Optional)

Expo provides over-the-air (OTA) updates:

```bash
# Publish update
npx expo publish --channel production

# Users get automatic update
# No need to rebuild or resubmit to stores
```

⚠️ Note: OTA updates only work for JS changes, not native code.

## Troubleshooting

### Build Fails on EAS

Check build logs:
```bash
npx eas build:log
```

Common issues:
- Typo in `app.json`
- Invalid bundle ID
- Expired certificates
- Network connection issues

### Submission Fails

Verify:
1. Bundle ID matches iOS App ID
2. Package name matches Android app
3. Correct signing credentials
4. No forbidden content

### App Gets Rejected from Store

**iOS Common Rejections:**
- Missing privacy policy
- Unclear functionality
- Buggy or broken features
- Incomplete app information

**Android Common Rejections:**
- Inadequate content rating
- Policy violations
- Misleading ads
- Unclear icon/screenshots

Check rejection email for specific reasons.

### Build Stuck on EAS

```bash
# Cancel build
npx eas build:cancel <build-id>

# Retry
npx eas build --platform ios
```

## Post-Launch Checklist

- [ ] App released and available in both stores
- [ ] Download link works for both iOS and Android
- [ ] Test installation from store
- [ ] Test login flow
- [ ] Test backend connectivity
- [ ] Check app analytics setup
- [ ] Monitor crash reports
- [ ] Prepare release notes for next update
- [ ] Set up monitoring/alerting

## Subsequent Releases

For each new version:

1. **Increment version numbers**
   ```json
   {
     "version": "1.1.0",
     "ios": { "buildNumber": "1.1.0" },
     "android": { "versionCode": 2 }
   }
   ```

2. **Test thoroughly**
   ```bash
   npm start
   # Test on simulator/emulator/device
   ```

3. **Build for TestFlight/Internal**
   ```bash
   npx eas build --platform ios --profile preview
   npx eas build --platform android --profile preview
   ```

4. **Get feedback from testers**

5. **Build for production**
   ```bash
   npx eas build --platform ios --profile production
   npx eas build --platform android --profile production
   ```

6. **Submit to stores**
   ```bash
   npx eas submit --platform ios --latest
   npx eas submit --platform android --latest
   ```

7. **Monitor new release**
   - Check crash reports
   - Monitor user feedback
   - Be ready to hotfix if needed

## Update Release Notes Template

```
Version 1.1.0

🎉 New Features
- Feature A
- Feature B

🐛 Bug Fixes
- Fixed issue with login
- Fixed crash on family list

📦 Improvements
- Better error messages
- Faster data loading

⚠️ Known Issues
- None

🔐 Security
- Updated dependencies
```

## Monitoring & Analytics

Consider adding:

1. **Crash reporting:** Sentry, Rollbar
2. **Analytics:** Segment, Amplitude
3. **Performance:** New Relic, Datadog
4. **User feedback:** TestFlight feedback

Example Sentry setup:
```bash
npx expo install @sentry/react-native
```

```typescript
import * as Sentry from '@sentry/react-native'

Sentry.init({
  dsn: '<your-sentry-dsn>',
  environment: 'production',
})
```

## Production Maintenance

### Monthly Tasks
- [ ] Review and respond to user reviews
- [ ] Check analytics for issues
- [ ] Monitor crash reports
- [ ] Plan next release

### Quarterly Tasks
- [ ] Audit dependencies for vulnerabilities
- [ ] Update to latest Expo SDK
- [ ] Review and update OAuth credentials
- [ ] Security assessment

### Annual Tasks
- [ ] Major version release planning
- [ ] Renew developer accounts
- [ ] Review architecture and refactor as needed
- [ ] Plan feature roadmap

## Support Links

- EAS Documentation: https://docs.expo.dev/build/introduction/
- App Store Connect: https://appstoreconnect.apple.com
- Google Play Console: https://play.google.com/console
- Expo Docs: https://docs.expo.dev
- Troubleshooting: https://docs.expo.dev/build/troubleshooting/

## Security Checklist

Before production release:

- [ ] Remove all debug logs
- [ ] Ensure HTTPS for API endpoints
- [ ] Valid SSL certificate on backend
- [ ] Remove test accounts
- [ ] Verify production database
- [ ] Update privacy policy
- [ ] Update terms of service
- [ ] Enable analytics
- [ ] Set up crash reporting
- [ ] Configure monitoring
- [ ] Document known issues
- [ ] Prepare support process
