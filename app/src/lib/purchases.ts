import { useSyncExternalStore } from 'react';
import { Platform } from 'react-native';
import Purchases, { PURCHASES_ERROR_CODE, type CustomerInfo, type PurchasesPackage } from 'react-native-purchases';

import { getAccess, setTrialEnd } from '@/lib/storage';
import { ensureUserId } from '@/lib/supabase';

// Subscriptions go through RevenueCat, which talks to the App Store for us. Without
// EXPO_PUBLIC_REVENUECAT_IOS_KEY in app/.env (or on the web), purchases stay fake so the
// whole flow can still be tried: every screen goes through the functions below.
const apiKey = process.env.EXPO_PUBLIC_REVENUECAT_IOS_KEY;
export const isPurchasesConfigured = Platform.OS === 'ios' && Boolean(apiKey);

/**
 * Build 6 (decided 21/12/2026): back to a paywall you can't skip, after a new onboarding. New users start
 * the free week (or pay) to use the app. People who installed Debout before build 6 keep the freemium of
 * 16/12: the alarm and the push-ups stay free, Debout Pro unlocks the league, squats and the night marmot.
 * In demo mode (no RevenueCat key, web preview) nothing is ever locked.
 */
export function mustSubscribe() {
  return isPurchasesConfigured && getAccess() === 'subscription';
}

export type Plan = {
  id: 'monthly' | 'yearly';
  title: string;
  price: string;
  detail: string;
  /** Label of the buy button: the free trial when the plan has one. */
  cta: string;
};

// Shown until the App Store prices load (and in demo mode). Decided 04/11/2026: 1 week free on the yearly plan.
export const PLANS: Plan[] = [
  {
    id: 'yearly',
    title: 'Annuel',
    price: '29,99 €/an',
    detail: '1 semaine gratuite · soit 0,58 €/semaine',
    cta: 'Essayer 1 semaine gratuite',
  },
  { id: 'monthly', title: 'Mensuel', price: '7,99 €/mois', detail: 'Sans engagement', cta: 'Continuer' },
];

/** Length of the free week, for the paywall's timeline (day 5: reminder, day 7: first payment). */
export const TRIAL_DAYS = 7;

/** "1 semaine", "3 jours"… from the App Store's free trial (introductory offer). */
function trialLength(units: number, unit: string) {
  const names: Record<string, [string, string]> = {
    DAY: ['jour', 'jours'],
    WEEK: ['semaine', 'semaines'],
    MONTH: ['mois', 'mois'],
  };
  const [one, many] = names[unit] ?? ['jour', 'jours'];
  return `${units} ${units > 1 ? many : one}`;
}

let pro = false;
let known = false; // false until RevenueCat has answered once
let configured = false;
const listeners = new Set<() => void>();

// Both plans unlock the project's only entitlement (`debout_pro` in the RevenueCat dashboard). Any active
// entitlement counts, so renaming it there can never lock out someone who paid.
const hasPro = (info: CustomerInfo) => Object.keys(info.entitlements.active).length > 0;

/** Remembers when the free week ends (if it will turn into a subscription), for the reminder 2 days before. */
function rememberTrial(info: CustomerInfo) {
  const trial = Object.values(info.entitlements.active).find((e) => e.periodType === 'TRIAL' && e.willRenew);
  setTrialEnd(trial?.expirationDate ? new Date(trial.expirationDate) : null);
}

function update(info: CustomerInfo) {
  rememberTrial(info);
  setPro(hasPro(info));
}

function setPro(value: boolean) {
  pro = value;
  known = true;
  listeners.forEach((listener) => listener());
}

export function isPro() {
  return pro;
}

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};
// In demo mode (web preview, no RevenueCat key) everything is unlocked so every screen can be tried.
const proSnapshot = () => (!isPurchasesConfigured ? true : known ? pro : null);

/** True with Debout Pro, false without it, null while RevenueCat hasn't answered yet. */
export function useProStatus(): boolean | null {
  return useSyncExternalStore(subscribe, proSnapshot, proSnapshot);
}

/**
 * True when a Pro feature (full league, squats, night marmot) must show its lock: only for early users
 * without Pro. New users either have the free week / a subscription, or are on the paywall.
 */
export function useProLocked() {
  return useProStatus() === false && getAccess() === 'early-free';
}

/** Called once at launch. Links purchases to the Supabase account when there is one. */
export async function initPurchases() {
  if (!isPurchasesConfigured || configured) return;
  configured = true;
  try {
    Purchases.configure({ apiKey: apiKey! });
    Purchases.addCustomerInfoUpdateListener(update);
    const userId = await ensureUserId();
    const info = userId ? (await Purchases.logIn(userId)).customerInfo : await Purchases.getCustomerInfo();
    update(info);
  } catch {
    // Offline or store unavailable: show the paywall, where buying or restoring retries.
    setPro(false);
  }
}

async function getPackages(): Promise<Record<Plan['id'], PurchasesPackage | null>> {
  const offering = (await Purchases.getOfferings()).current;
  return { yearly: offering?.annual ?? null, monthly: offering?.monthly ?? null };
}

/** The plans with the real App Store prices (in the buyer's currency), or the defaults. */
export async function loadPlans(): Promise<Plan[]> {
  if (!isPurchasesConfigured) return PLANS;
  try {
    const packages = await getPackages();
    return PLANS.map((plan) => {
      const product = packages[plan.id]?.product;
      if (!product) return plan;
      if (plan.id === 'monthly') return { ...plan, price: `${product.priceString}/mois` };
      // "soit 0,58 €/semaine": the yearly price told per week looks as small as it really is.
      const perWeek = product.pricePerWeekString ? `soit ${product.pricePerWeekString}/semaine` : null;
      const intro = product.introPrice;
      const trial = intro?.price === 0 ? trialLength(intro.periodNumberOfUnits, intro.periodUnit) : null;
      const free = trial ? `${trial} ${trial.includes('semaine') ? 'gratuite' : 'gratuits'}` : null;
      return {
        ...plan,
        price: `${product.priceString}/an`,
        detail: [free, perWeek].filter(Boolean).join(' · ') || plan.detail,
        cta: free ? `Essayer ${free}` : 'Continuer',
      };
    });
  } catch {
    return PLANS;
  }
}

/** True once subscribed, false if the buyer cancelled. Other errors are thrown for the paywall to show. */
export async function purchase(planId: Plan['id']): Promise<boolean> {
  if (!isPurchasesConfigured) {
    setPro(true);
    return true;
  }
  const aPackage = (await getPackages())[planId];
  if (!aPackage) throw new Error('Cette offre n’est pas disponible pour le moment.');
  try {
    const { customerInfo } = await Purchases.purchasePackage(aPackage);
    update(customerInfo);
    return pro;
  } catch (error) {
    if ((error as { code?: string }).code === PURCHASES_ERROR_CODE.PURCHASE_CANCELLED_ERROR) return false;
    throw error;
  }
}

export async function restore(): Promise<boolean> {
  if (!isPurchasesConfigured) return pro;
  update(await Purchases.restorePurchases());
  return pro;
}
