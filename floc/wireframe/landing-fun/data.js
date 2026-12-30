export const PEOPLE = [
  { name: "Priya", tone: 1 }, { name: "Sam", tone: 4 }, { name: "Jo", tone: 2 },
  { name: "Alex", tone: 3 }, { name: "Maya", tone: 6 }, { name: "Kit", tone: 7 },
];
export const YOU = { name: "You", tone: 5 };
export const who = (name) => PEOPLE.find((p) => p.name === name) || YOU;

export const FEATURES = [
  { key: "where", tab: "Where", icon: "local", tone: "blue", title: "Decide where, together", line: "Everyone puts up an idea. The group votes one to the top.", before: "i sent a link last week somewhere", by: "Kit" },
  { key: "when", tab: "When", icon: "dates", tone: "yellow", title: "Dates that work for everyone", line: "Everyone shades their free days once. The weeks that work for all six show up.", before: "september? not the second week", by: "Maya" },
  { key: "plan", tab: "The plan", icon: "pin", tone: "green", title: "The whole trip on one map", line: "Where you sleep each night, drawn on the map as you go. The one thing each day, or every hour, if that’s you.", before: "what are we doing tuesday", by: "Alex" },
  { key: "money", tab: "Money", icon: "money", tone: "red", title: "Split the bill, not the group", line: "Log what you paid. Everyone gets one number.", before: "flat was 960, send me your bit", by: "Priya" },
  { key: "packing", tab: "Packing", icon: "packing", tone: "blue", title: "No more packing anxiety", line: "Claim the shared things. Nothing doubles up, nothing gets left.", before: "who’s bringing the speaker", by: "Sam", pro: "Pro: a list built from the forecast and the plan" },
  { key: "notes", tab: "Notes", icon: "notes", tone: "yellow", title: "The group’s shared notebook", line: "A page for the restaurants, the day trips, the house rules. Everyone writes at once.", before: "where was that restaurant list", by: "Jo" },
  { key: "tickets", tab: "Tickets", icon: "files", tone: "green", title: "Find the booking in seconds", line: "Passes and bookings live on the trip. Nobody forwards anything.", before: "can someone forward the boarding pass", by: "Alex", pro: "Pro: extra trip storage, for every pass and scan" },
];

export const PRO_NOW = [
  { icon: "money", tone: "red", name: "Estimate your cost", eg: "See what the trip costs you and whether it fits your budget." },
  { icon: "sun", tone: "yellow", name: "See the forecast", eg: "Each stop’s forecast, up to 16 days ahead." },
  { icon: "packing", tone: "blue", name: "Get a packing list", eg: "Floc writes your list from where you go and the weather there." },
  { icon: "mail", tone: "green", name: "Bookings read for you", eg: "Forward a booking. Floc finds the trip and fills in the details for you to save." },
  { icon: "files", tone: "grey", name: "More room for your files", eg: "Your own space for tickets and photos on each trip." },
];
export const PRO_SOON = [
  { icon: "camera", name: "Scan a receipt", eg: "Take a photo and the cost goes into Money." },
  { icon: "flight", name: "Alerts for your flights", eg: "Hear when your flight is late, cancelled or changes gate." },
  { icon: "people", name: "Plan with a travel partner", eg: "It suggests days, compares options and adds them to the trip." },
  { icon: "live", name: "Follow the trip live", eg: "Share where you are with the group while the trip runs." },
  { icon: "packing", name: "A packing list that learns", eg: "It starts from what you packed on your last trips." },
  { icon: "offline", name: "Use it offline", eg: "Open your trip on the plane." },
  { icon: "local", name: "Find places nearby", eg: "Picks near each night’s stay, for the group and the weather." },
];
export const PLANS = [
  { key: "month", label: "Month", price: "£3.99", per: "a month", note: "Cancel any time" },
  { key: "quarter", label: "3 months", price: "£8.99", per: "every 3 months", note: "Save £2.98 on 3 months" },
  { key: "year", label: "Year", price: "£29.99", per: "a year", note: "Save £17.89 on the year", best: true },
];

export const FAQ = [
  { icon: "check", tone: "yellow", q: "Is Floc free?", a: "Yes. The vote, the dates, the route, the money and the packing are free for everyone in the trip. Pro adds a few extras on top." },
  { icon: "people", tone: "blue", q: "Does everyone need an account?", a: "No. Anyone with the invite link can vote on ideas and mark their dates with just a name. To add a cost, claim gear or see who is coming, make a free account." },
  { icon: "files", tone: "red", q: "Can I book through Floc?", a: "No. Floc links out to flight and stay searches; you book where you like, then keep the booking on the trip so the group can see it." },
  { icon: "money", tone: "green", q: "Does money go through Floc?", a: "No. Floc works out who owes who. You pay each other however you usually do, then record it and the balances clear." },
  { icon: "sun", tone: "grey", q: "What does Pro add?", a: "Today, Pro adds your own cost estimate and budget for each trip, each stop’s forecast on your dates, a packing list built from the forecast and your plan, Floc reading the bookings you forward, and more room for tickets. The trip stays free for everyone." },
];

export const REGION_TONE = { Europe: "blue", Asia: "red", Africa: "yellow", Oceania: "green" };
export const shortPlace = (country) => {
  const [first, ...rest] = country.split(", ");
  return rest.length ? `${first} +${rest.length}` : first;
};
