/**
 * Canvas-drawn replicas of real FlocknGo app screens. Two people appear in the story:
 * Rohan, who organises (sign in, home, create community, schedule activity), and Asha, a member
 * (WhatsApp notification, invitation, activity page, order, Razorpay checkout, payment confirmation,
 * the joined activity). Wording and colours follow the live app (dev.flockngo.com).
 *
 * Every pixel is a pure function of scroll progress, so scrubbing backwards un-types, un-taps and
 * un-scrolls exactly. Layouts are authored in a 360 x 780 "unit" phone and scaled by K.
 * Sample data only: the names, places and amounts are made up for the story.
 */
export const SCREEN_W = 720
export const SCREEN_H = 1560
const K = 2
const UW = 360
const UH = 780

type Ctx = CanvasRenderingContext2D

export interface Assets {
  logo: HTMLImageElement | null
}
