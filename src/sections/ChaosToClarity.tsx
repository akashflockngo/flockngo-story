import React, { useEffect, useRef } from 'react'
import { gsap } from '../config/gsap'

// Real organiser pain from FlocknGo's positioning: lists that recirculate, endless debates, payment screenshots flooding chats
const BUBBLES = [
  { t: "Who's in??", l: 6, tp: 14, r: -8 },
  { t: 'Updated list v7', l: 62, tp: 10, r: 6 },
  { t: 'Sent the payment screenshot', l: 14, tp: 38, r: 5 },
  { t: 'Pickup point?', l: 70, tp: 34, r: -6 },
  { t: 'Is it still on?', l: 38, tp: 8, r: 3 },
  { t: 'Add me pls', l: 4, tp: 64, r: -4 },
  { t: 'Final FINAL list', l: 56, tp: 62, r: 8 },
  { t: 'Can I bring a friend?', l: 30, tp: 76, r: -7 },
  { t: 'Paid (see above)', l: 74, tp: 72, r: 4 },
  { t: 'What time again?', l: 44, tp: 48, r: -3 },
]

const CAPTIONS = [
  { h: 'Every group wants to get together.', p: 'Then the lists start going round.' },
  { h: 'Who’s in, who paid, what time?', p: 'Somewhere between message 40 and message 400, the plan gets lost.' },
  { h: 'One message with everything in it.', p: 'FlocknGo sends each member the plan and a link to join it.' },
]
