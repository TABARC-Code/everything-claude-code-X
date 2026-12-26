# Platforms and evidence

Read on 26 December 2026 through search summaries, not the full pages. Recheck before shipping.

## iOS notification sounds

Under 30 seconds, or the system plays the default. Linear PCM, MA4, µLaw or aLaw, in aiff, wav or caf. The WAVs these scripts write are 16-bit linear PCM.
Source: https://developer.apple.com/documentation/usernotifications/unnotificationsound

Ringtone (`.m4r`) length limits: not checked.

## Android

From Android 8, sound and vibration belong to a notification channel, and the user can override them.
Source: https://documentation.onesignal.com/docs/en/notification-sounds

As I understand it, a channel's sound cannot be changed once created, so a new sound needs a new channel ID. Not verified here. Audio formats for `res/raw`: not verified here.

## Low pitch

NFPA 72 asks for a 520 Hz square wave for fire alarms in some sleeping areas, because studies found it woke more people with hearing loss than a tone near 3 kHz. Reported figures vary.
Sources: https://www.asisonline.org/security-management-magazine/monthly-issues/security-technology/archive/2018/june/safety-and-low-frequency-alarms/ and https://www.jensenhughes.com/middle-east/insights/single-and-multi-station-low-frequency-audible-signaling

The `low` profile borrows the idea. It is not a fire alarm and does not comply with anything.

## Web and apps

WCAG 1.4.2: sound that autoplays for more than 3 seconds needs a way to stop it or control its volume apart from the system's.
Source: https://www.w3.org/WAI/WCAG21/Understanding/audio-control.html

## Not evidence

The `gentle` profile is a design judgement, not a clinical finding.
