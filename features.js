export const projects = [
  {
    repo: "SQLide",
    name: "SQLide",
    desc: "Run SQL in your browser. This report joins customers to their orders, including people who haven’t bought anything yet.",
    slides: [
      {
        src: "assets/SQLide0.png",
        label: "Query results",
        caption:
          "A customer spend report that includes customers with no orders.",
        demo: false,
      },
      {
        src: "assets/SQLide1.png",
        label: "Schema",
        caption: "The foreign key connecting customer orders to users.",
        demo: false,
      },
    ],
  },
  {
    repo: "ForwardClash",
    name: "ForwardClash",
    desc: "Move files between a phone and a computer over local Wi-Fi, with transfers that can resume after a disconnect.",
    slides: [
      {
        src: "assets/ForwardClash0.png",
        label: "Device hub",
        caption: "Phone status, playback and clipboard controls.",
        demo: true,
      },
      {
        src: "assets/ForwardClash1.png",
        label: "Command menu",
        caption: "Quick actions for the paired device.",
        demo: true,
      },
      {
        src: "assets/ForwardClash2.png",
        label: "Notifications",
        caption: "Review build updates from the desktop.",
        demo: true,
      },
    ],
  },
  {
    repo: "Kompose",
    name: "Kompose",
    desc: "Compare trains, buses and cars for an overnight trip from Mumbai to Pune. See how much of a ₹5,000 budget is left after meals and a hotel.",
    slides: [
      {
        src: "assets/Kompose0.png",
        label: "Travel options",
        caption:
          "An overnight trip from Mumbai to Pune with three transport options.",
        demo: true,
      },
    ],
  },
  {
    repo: "skyline-index",
    name: "Skyline Index",
    desc: "Explore 4,079 airports and compare forecasts of how their importance could change over five or ten years.",
    slides: [
      {
        src: "assets/skyline-index0.png",
        label: "Network",
        caption: "Network structure in 2025, 2030 and 2035.",
        demo: false,
      },
      {
        src: "assets/skyline-index1.png",
        label: "Movers",
        caption: "Compare projected gains and declines in airport importance.",
        demo: false,
      },
      {
        src: "assets/skyline-index2.png",
        label: "Regions",
        caption: "Regional and country forecasts from the bundled dataset.",
        demo: false,
      },
    ],
  },
];
