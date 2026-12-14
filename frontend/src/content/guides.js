/**
 * Guides / resources content. Plain data so the build-time SEO generator can
 * read titles, descriptions and dates for static HTML and the sitemap.
 *
 * Body blocks: { h2 }, { h3 }, { p }, { ul: [] }, { ol: [] }, { note }.
 * Inline links use Markdown syntax: [anchor text](/internal-path).
 *
 * Editorial rules: write for the reader first, only describe what TurboStore
 * actually does, no invented statistics, update `updated` when you edit.
 */
export const GUIDE_CATEGORIES = {
  'virtual-numbers': { label: 'Virtual numbers', hub: '/virtual-numbers' },
  'social-media':    { label: 'Social media marketing', hub: '/social-media-services' },
}

export const GUIDES = [
  {
    slug: 'what-is-a-virtual-phone-number',
    category: 'virtual-numbers',
    title: 'What Is a Virtual Phone Number? A Plain-English Guide',
    description:
      'Learn what a virtual phone number is, how it receives SMS without a physical SIM, when it is useful, and its limits, explained in plain English.',
    published: '2026-11-27',
    updated: '2026-11-27',
    readingMinutes: 6,
    related: ['receive-sms-verification-code-online', 'virtual-number-vs-physical-sim'],
    body: [
      { p: 'A virtual phone number is a real phone number that is not tied to a SIM card in your pocket. Instead of ringing a handset, messages sent to the number are received by a telecom provider and delivered to you over the internet, for example in a web dashboard.' },
      { p: 'People most often use virtual numbers to receive one-time SMS codes (OTPs) when signing up for an app or website, without exposing their personal number.' },

      { h2: 'How does a virtual number work?' },
      { p: 'Telecom providers hold large pools of numbers from different countries. When you rent one, the provider routes incoming SMS for that number to its platform, and a service like TurboStore shows the message to you as soon as it arrives.' },
      { ol: [
        'You choose a country and the app or website you need a code for.',
        'A number from that country is assigned to you for a limited time.',
        'You enter the number on the app or website that asked for it.',
        'The verification SMS is delivered to your dashboard, usually within moments.',
      ] },

      { h2: 'Common reasons to use one' },
      { ul: [
        'Privacy: keep your personal number off sign-up forms and marketing lists.',
        'Testing: developers and QA teams can check SMS sign-up flows without a drawer full of SIM cards.',
        'Separate profiles: keep a work or project account apart from your personal one.',
        'Country-specific sign-ups: some services ask for a number from a particular country.',
      ] },

      { h2: 'Temporary vs long-term numbers' },
      { p: 'Most SMS verification numbers are temporary: they are assigned to you for a short window to receive a code. After that, the number may be reassigned. This is ideal for one-time verification, but it means you should not rely on a temporary number for an account you will need to recover later by SMS.' },
      { note: 'Tip: for important accounts, add a recovery method you control long-term, such as an email address or authenticator app, after you verify.' },

      { h2: 'Limitations to know about' },
      { ul: [
        'Some apps detect and reject virtual numbers, and acceptance can change over time.',
        'Availability varies by country and by service; stock changes throughout the day.',
        'Always follow the terms of the platform you are signing up to and the laws where you live.',
      ] },

      { h2: 'Getting a virtual number with TurboStore' },
      { p: 'On TurboStore you pick the country and service, see the live price before you buy, and pay from your wallet. If no SMS arrives before the order window closes, the order is cancelled and the amount is returned to your wallet. Learn more on our [virtual numbers page](/virtual-numbers) or follow the step-by-step [guide to receiving an SMS verification code](/guides/receive-sms-verification-code-online).' },
    ],
  },

  {
    slug: 'receive-sms-verification-code-online',
    category: 'virtual-numbers',
    title: 'How to Receive an SMS Verification Code Online (Step by Step)',
    seoTitle: 'How to Receive an SMS Verification Code Online',
    description:
      'A step-by-step guide to receiving SMS verification codes (OTPs) online with a virtual number: choosing a country, getting the code and what to do if it does not arrive.',
    published: '2026-11-27',
    updated: '2026-11-27',
    readingMinutes: 5,
    related: ['what-is-a-virtual-phone-number', 'virtual-number-vs-physical-sim'],
    body: [
      { p: 'Many apps ask you to confirm a phone number by sending a one-time code by SMS. If you would rather not use your personal number, or you need a number from another country, you can receive that code online with a virtual number. Here is how it works on TurboStore.' },

      { h2: 'Before you start' },
      { ul: [
        'Create a free [TurboStore account](/register) and fund your wallet.',
        'Know which app or website you need the code for, because numbers are matched to the service.',
        'Have the app’s sign-up or verification screen open, ready for the number.',
      ] },

      { h2: 'Step 1: Choose a country' },
      { p: 'Open **Buy Number** in your dashboard and pick a country. Some services only accept numbers from certain regions, so choose the country the app expects if it is strict about it.' },

      { h2: 'Step 2: Choose the service' },
      { p: 'Search for the app (for example a messaging or social app) and select it. You will see the live price and availability for that country before you confirm.' },

      { h2: 'Step 3: Enter the number in the app' },
      { p: 'After you confirm, a number is assigned to you. Copy it into the app’s verification screen exactly as shown, including the country code, and request the code.' },

      { h2: 'Step 4: Read your code' },
      { p: 'Keep the order open in **Orders**. The SMS appears there as soon as the provider receives it. Enter the code in the app to finish verifying.' },

      { h2: 'If the code does not arrive' },
      { ul: [
        'Wait a little and request the code again from the app; delivery can take a short while.',
        'Check that you entered the number with the right country code.',
        'If nothing arrives before the order window closes, the order is cancelled and the amount goes back to your TurboStore wallet, so you can try another number or country.',
      ] },
      { note: 'Use virtual numbers responsibly and in line with each platform’s terms of service. Do not use them for accounts you need to recover by SMS long-term.' },

      { h2: 'Next steps' },
      { p: 'New to this? Read [what a virtual phone number is](/guides/what-is-a-virtual-phone-number), or see how it compares with a regular SIM in [virtual number vs physical SIM](/guides/virtual-number-vs-physical-sim).' },
    ],
  },

  {
    slug: 'virtual-number-vs-physical-sim',
    category: 'virtual-numbers',
    title: 'Virtual Number vs Physical SIM: Which Should You Use for Verification?',
    seoTitle: 'Virtual Number vs Physical SIM for Verification',
    description:
      'Compare virtual phone numbers and physical SIM cards for SMS verification: privacy, cost, convenience, reliability and account recovery, so you can choose the right one.',
    published: '2026-11-27',
    updated: '2026-11-27',
    readingMinutes: 5,
    related: ['what-is-a-virtual-phone-number', 'receive-sms-verification-code-online'],
    body: [
      { p: 'Both a physical SIM card and a virtual number can receive SMS verification codes. Which one you should use depends on how important the account is and how long you need the number.' },

      { h2: 'Quick comparison' },
      { ul: [
        '**Setup:** a SIM needs a device and usually a mobile plan; a virtual number is assigned online in moments.',
        '**Privacy:** a virtual number keeps your personal number off sign-up forms; a SIM exposes it.',
        '**Countries:** a virtual number can come from a country you are not in; a local SIM is tied to its network’s country.',
        '**Longevity:** your SIM number stays yours; most verification numbers are temporary.',
        '**Account recovery:** a SIM you keep can receive recovery codes for years; a temporary number cannot.',
      ] },

      { h2: 'When a virtual number is the better choice' },
      { ul: [
        'One-time sign-ups where you only need the code once.',
        'Testing SMS flows during development or QA.',
        'Keeping a side project, trial or marketplace account separate from your personal number.',
      ] },

      { h2: 'When to use your own SIM' },
      { ul: [
        'Banking, payments and government services.',
        'Your primary email, messaging or social accounts that you may need to recover.',
        'Any account where losing access would be costly.',
      ] },

      { h2: 'A sensible approach' },
      { p: 'Use a virtual number for one-time or low-stakes verifications, and your own SIM (plus an authenticator app or recovery email) for accounts that matter. That combination gives you privacy without risking lock-outs.' },
      { p: 'Ready to try it? See how [TurboStore virtual numbers](/virtual-numbers) work, or follow our [step-by-step SMS verification guide](/guides/receive-sms-verification-code-online).' },
    ],
  },

  {
    slug: 'choose-social-media-marketing-service',
    category: 'social-media',
    title: 'How to Choose a Social Media Marketing Service: A Practical Checklist',
    seoTitle: 'How to Choose a Social Media Marketing Service',
    description:
      'A practical checklist for choosing a social media marketing service for Instagram, TikTok, Facebook, X or YouTube: goals, deliverables, timelines and red flags.',
    published: '2026-11-27',
    updated: '2026-11-27',
    readingMinutes: 6,
    related: [],
    body: [
      { p: 'Hiring help for your social media can save hours each week, but services vary widely in quality. Use this checklist to compare providers and choose one that fits your goals.' },

      { h2: '1. Start with a clear goal' },
      { p: 'Decide what success looks like before you browse: more enquiries, better content, consistent posting, a product launch or a paid ad campaign. A clear goal makes it easier to compare offers and judge results.' },

      { h2: '2. Match the service to the platform' },
      { p: 'Instagram, TikTok, Facebook, X and YouTube reward different formats. Look for a provider with experience on the platform your audience actually uses, and examples of similar work.' },

      { h2: '3. Check exactly what is delivered' },
      { ul: [
        'What you receive (for example number of posts, videos, ad sets or reports).',
        'The delivery time and how many revisions are included.',
        'Who owns the content and ad creatives afterwards.',
        'What access the provider needs to your accounts, and whether that is really necessary.',
      ] },

      { h2: '4. Watch for red flags' },
      { ul: [
        'Guaranteed overnight results or "viral" promises.',
        'Requests for your password instead of proper role-based access.',
        'Vague deliverables with no timeline.',
        'Tactics that break the platform’s rules, which can get an account restricted.',
      ] },

      { h2: '5. Compare reviews and track record' },
      { p: 'Read reviews from verified buyers where available, and start with a smaller package before committing to a larger one.' },

      { h2: 'Finding providers on TurboStore' },
      { p: 'The TurboStore marketplace lists services from independent providers across Facebook, Instagram, X (Twitter), TikTok and YouTube marketing, content creation, account management and ad campaigns. Each listing shows its deliverables and delivery time, and orders are tracked in your dashboard. Explore the categories on our [social media marketing services page](/social-media-services).' },
    ],
  },
]

export function getGuide(slug) {
  return GUIDES.find(g => g.slug === slug) || null
}
